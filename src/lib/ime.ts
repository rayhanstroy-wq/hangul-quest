/**
 * A tiny Korean keyboard engine (like the 2-set "dubeolsik" keyboard on
 * phones). Keys are single letters; this turns the letters typed so far into
 * syllable blocks, the way a real Korean keyboard does:
 *
 *   ㅎ ㅏ ㄴ ㄱ ㅡ ㄹ  ->  한글
 *   ㄱ ㅗ ㅏ ㅈ ㅔ      ->  과제   (ㅗ + ㅏ join into ㅘ)
 *   ㅇ ㅏ ㄴ ㄴ ㅕ ㅇ  ->  안녕
 *   ㄱ ㅏ ㅁ ㅅ ㅏ     ->  감사   (ㅅ moves on to start the next block)
 */
import { composeSyllable, decomposeSyllable, isSyllable, isVowel } from './hangul.ts';

const VOWEL_PAIRS: Record<string, string> = {
  ㅗㅏ: 'ㅘ',
  ㅗㅐ: 'ㅙ',
  ㅗㅣ: 'ㅚ',
  ㅜㅓ: 'ㅝ',
  ㅜㅔ: 'ㅞ',
  ㅜㅣ: 'ㅟ',
  ㅡㅣ: 'ㅢ',
};

const FINAL_PAIRS: Record<string, string> = {
  ㄱㅅ: 'ㄳ',
  ㄴㅈ: 'ㄵ',
  ㄴㅎ: 'ㄶ',
  ㄹㄱ: 'ㄺ',
  ㄹㅁ: 'ㄻ',
  ㄹㅂ: 'ㄼ',
  ㄹㅅ: 'ㄽ',
  ㄹㅌ: 'ㄾ',
  ㄹㅍ: 'ㄿ',
  ㄹㅎ: 'ㅀ',
  ㅂㅅ: 'ㅄ',
};

const SPLIT: Record<string, [string, string]> = Object.fromEntries(
  [...Object.entries(VOWEL_PAIRS), ...Object.entries(FINAL_PAIRS)].map(([pair, joined]) => [joined, [pair[0], pair[1]]]),
);

/** Consonants that may sit at the bottom of a block. ㄸ ㅃ ㅉ never do. */
const CAN_BE_FINAL = new Set(['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']);

/** Keyboard layout: [normal, shifted]. Shift gives the double consonants and ㅒ ㅖ. */
export const KEY_ROWS: [string, string][][] = [
  [
    ['ㅂ', 'ㅃ'],
    ['ㅈ', 'ㅉ'],
    ['ㄷ', 'ㄸ'],
    ['ㄱ', 'ㄲ'],
    ['ㅅ', 'ㅆ'],
    ['ㅛ', 'ㅛ'],
    ['ㅕ', 'ㅕ'],
    ['ㅑ', 'ㅑ'],
    ['ㅐ', 'ㅒ'],
    ['ㅔ', 'ㅖ'],
  ],
  [
    ['ㅁ', 'ㅁ'],
    ['ㄴ', 'ㄴ'],
    ['ㅇ', 'ㅇ'],
    ['ㄹ', 'ㄹ'],
    ['ㅎ', 'ㅎ'],
    ['ㅗ', 'ㅗ'],
    ['ㅓ', 'ㅓ'],
    ['ㅏ', 'ㅏ'],
    ['ㅣ', 'ㅣ'],
  ],
  [
    ['ㅋ', 'ㅋ'],
    ['ㅌ', 'ㅌ'],
    ['ㅊ', 'ㅊ'],
    ['ㅍ', 'ㅍ'],
    ['ㅠ', 'ㅠ'],
    ['ㅜ', 'ㅜ'],
    ['ㅡ', 'ㅡ'],
  ],
];

/** Letters that need the shift key. */
export const SHIFTED = new Set(['ㅃ', 'ㅉ', 'ㄸ', 'ㄲ', 'ㅆ', 'ㅒ', 'ㅖ']);

interface Block {
  cho: string;
  jung: string;
  jong: string;
}

const empty = (): Block => ({ cho: '', jung: '', jong: '' });

function render(b: Block): string {
  if (b.cho && b.jung) return composeSyllable(b.cho, b.jung, b.jong) ?? b.cho + b.jung + b.jong;
  return b.cho + b.jung + b.jong;
}

/** Turns typed letters into text, exactly like a Korean phone keyboard. */
export function composeKeys(keys: string[]): string {
  let out = '';
  let cur = empty();
  const flush = () => {
    out += render(cur);
    cur = empty();
  };

  for (const k of keys) {
    if (isVowel(k)) {
      if (cur.jong) {
        // The bottom consonant moves down to start the new block: 감 + ㅏ -> 가마
        const split = SPLIT[cur.jong];
        const moving = split ? split[1] : cur.jong;
        cur.jong = split ? split[0] : '';
        flush();
        cur = { cho: moving, jung: k, jong: '' };
      } else if (cur.jung) {
        const joined = VOWEL_PAIRS[cur.jung + k];
        if (joined) cur.jung = joined;
        else {
          flush();
          cur.jung = k;
        }
      } else {
        cur.jung = k; // after a consonant, or a lone vowel
      }
    } else {
      if (!cur.cho && !cur.jung) {
        cur.cho = k;
      } else if (cur.cho && cur.jung && !cur.jong && CAN_BE_FINAL.has(k)) {
        cur.jong = k;
      } else if (cur.jong && FINAL_PAIRS[cur.jong + k]) {
        cur.jong = FINAL_PAIRS[cur.jong + k];
      } else {
        flush();
        cur.cho = k;
      }
    }
  }
  flush();
  return out;
}

/** The keys to press to type a word: 과제 -> ㄱ ㅗ ㅏ ㅈ ㅔ */
export function keysForWord(word: string): string[] {
  const keys: string[] = [];
  for (const ch of Array.from(word)) {
    if (!isSyllable(ch)) continue;
    const p = decomposeSyllable(ch)!;
    for (const part of [p.initial, p.vowel, p.final]) {
      if (!part) continue;
      keys.push(...(SPLIT[part] ?? [part]));
    }
  }
  return keys;
}
