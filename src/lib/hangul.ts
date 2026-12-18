/**
 * Hangul engine: composes letters (jamo) into syllable blocks and splits
 * syllable blocks back into letters, using the Unicode Hangul algorithm.
 *
 *   ㅎ + ㅏ + ㄴ  ->  한
 *   ㄱ + ㅡ + ㄹ  ->  글
 *
 * All letters here are "compatibility jamo" (U+3131–U+318E), the same
 * characters a Korean keyboard types, so they display nicely on tiles.
 */

const SYLLABLE_BASE = 0xac00;
const SYLLABLE_LAST = 0xd7a3;
const VOWEL_COUNT = 21;
const FINAL_COUNT = 28; // includes "no final"

/** Initial consonants, in Unicode order (19). */
export const INITIALS = [
  'ㄱ',
  'ㄲ',
  'ㄴ',
  'ㄷ',
  'ㄸ',
  'ㄹ',
  'ㅁ',
  'ㅂ',
  'ㅃ',
  'ㅅ',
  'ㅆ',
  'ㅇ',
  'ㅈ',
  'ㅉ',
  'ㅊ',
  'ㅋ',
  'ㅌ',
  'ㅍ',
  'ㅎ',
] as const;

/** Vowels, in Unicode order (21). */
export const VOWELS = [
  'ㅏ',
  'ㅐ',
  'ㅑ',
  'ㅒ',
  'ㅓ',
  'ㅔ',
  'ㅕ',
  'ㅖ',
  'ㅗ',
  'ㅘ',
  'ㅙ',
  'ㅚ',
  'ㅛ',
  'ㅜ',
  'ㅝ',
  'ㅞ',
  'ㅟ',
  'ㅠ',
  'ㅡ',
  'ㅢ',
  'ㅣ',
] as const;

/** Final consonants (batchim), in Unicode order (28, index 0 = none). */
export const FINALS = [
  '',
  'ㄱ',
  'ㄲ',
  'ㄳ',
  'ㄴ',
  'ㄵ',
  'ㄶ',
  'ㄷ',
  'ㄹ',
  'ㄺ',
  'ㄻ',
  'ㄼ',
  'ㄽ',
  'ㄾ',
  'ㄿ',
  'ㅀ',
  'ㅁ',
  'ㅂ',
  'ㅄ',
  'ㅅ',
  'ㅆ',
  'ㅇ',
  'ㅈ',
  'ㅊ',
  'ㅋ',
  'ㅌ',
  'ㅍ',
  'ㅎ',
] as const;

export type JamoKind = 'consonant' | 'vowel';

export function isVowel(jamo: string): boolean {
  return (VOWELS as readonly string[]).includes(jamo);
}

export function isConsonant(jamo: string): boolean {
  return (INITIALS as readonly string[]).includes(jamo) || ((FINALS as readonly string[]).includes(jamo) && jamo !== '');
}

export function jamoKind(jamo: string): JamoKind {
  return isVowel(jamo) ? 'vowel' : 'consonant';
}

export function isSyllable(ch: string): boolean {
  const code = ch.codePointAt(0) ?? 0;
  return ch.length === 1 && code >= SYLLABLE_BASE && code <= SYLLABLE_LAST;
}

/**
 * Builds one syllable block from an initial consonant, a vowel and an
 * optional final consonant. Returns null when the letters can't form a block.
 */
export function composeSyllable(initial: string, vowel: string, final = ''): string | null {
  const l = (INITIALS as readonly string[]).indexOf(initial);
  const v = (VOWELS as readonly string[]).indexOf(vowel);
  const t = (FINALS as readonly string[]).indexOf(final);
  if (l < 0 || v < 0 || t < 0) return null;
  return String.fromCharCode(SYLLABLE_BASE + (l * VOWEL_COUNT + v) * FINAL_COUNT + t);
}

export interface SyllableParts {
  initial: string;
  vowel: string;
  final: string; // '' when there is no final consonant
}

/** Splits a syllable block into its letters. 한 -> { ㅎ, ㅏ, ㄴ } */
export function decomposeSyllable(syllable: string): SyllableParts | null {
  if (!isSyllable(syllable)) return null;
  const offset = syllable.charCodeAt(0) - SYLLABLE_BASE;
  const t = offset % FINAL_COUNT;
  const v = Math.floor(offset / FINAL_COUNT) % VOWEL_COUNT;
  const l = Math.floor(offset / (FINAL_COUNT * VOWEL_COUNT));
  return { initial: INITIALS[l], vowel: VOWELS[v], final: FINALS[t] };
}

/** The letters of a syllable as a flat list: 한 -> [ㅎ, ㅏ, ㄴ]; 하 -> [ㅎ, ㅏ] */
export function syllableToJamo(syllable: string): string[] {
  const parts = decomposeSyllable(syllable);
  if (!parts) return [];
  return parts.final ? [parts.initial, parts.vowel, parts.final] : [parts.initial, parts.vowel];
}

/** Splits a word into syllables, each as letters: 한글 -> [[ㅎ,ㅏ,ㄴ],[ㄱ,ㅡ,ㄹ]] */
export function wordToJamo(word: string): string[][] {
  return Array.from(word).filter(isSyllable).map(syllableToJamo);
}

/**
 * Live preview of letters the player has picked so far for one syllable.
 *   []           -> ''
 *   [ㅎ]         -> 'ㅎ'
 *   [ㅎ, ㅏ]     -> '하'
 *   [ㅎ, ㅏ, ㄴ] -> '한'
 * Anything that can't form a block falls back to the raw letters.
 */
export function previewSyllable(picked: string[]): string {
  if (picked.length === 0) return '';
  if (picked.length === 1) return picked[0];
  const [initial, vowel, final = ''] = picked;
  return composeSyllable(initial, vowel, final) ?? picked.join('');
}

/** Rough English sound hint for each letter, shown under tiles. */
export const JAMO_SOUNDS: Record<string, string> = {
  ㄱ: 'g/k',
  ㄲ: 'kk',
  ㄴ: 'n',
  ㄷ: 'd/t',
  ㄸ: 'tt',
  ㄹ: 'r/l',
  ㅁ: 'm',
  ㅂ: 'b/p',
  ㅃ: 'pp',
  ㅅ: 's',
  ㅆ: 'ss',
  ㅇ: 'ng',
  ㅈ: 'j',
  ㅉ: 'jj',
  ㅊ: 'ch',
  ㅋ: 'k',
  ㅌ: 't',
  ㅍ: 'p',
  ㅎ: 'h',
  ㅏ: 'a',
  ㅐ: 'ae',
  ㅑ: 'ya',
  ㅒ: 'yae',
  ㅓ: 'eo',
  ㅔ: 'e',
  ㅕ: 'yeo',
  ㅖ: 'ye',
  ㅗ: 'o',
  ㅘ: 'wa',
  ㅙ: 'wae',
  ㅚ: 'oe',
  ㅛ: 'yo',
  ㅜ: 'u',
  ㅝ: 'wo',
  ㅞ: 'we',
  ㅟ: 'wi',
  ㅠ: 'yu',
  ㅡ: 'eu',
  ㅢ: 'ui',
  ㅣ: 'i',
  ㄳ: 'k',
  ㄵ: 'n',
  ㄶ: 'n',
  ㄺ: 'k',
  ㄻ: 'm',
  ㄼ: 'l',
  ㄽ: 'l',
  ㄾ: 'l',
  ㄿ: 'p',
  ㅀ: 'l',
  ㅄ: 'p',
};

/** Sound hint for a letter. As the first letter, ㅇ is silent. */
export function jamoSound(jamo: string, position: 'initial' | 'final' | 'any' = 'any'): string {
  if (jamo === 'ㅇ' && position === 'initial') return 'silent';
  return JAMO_SOUNDS[jamo] ?? '';
}

const RR_INITIAL: Record<string, string> = {
  ㄱ: 'g',
  ㄲ: 'kk',
  ㄴ: 'n',
  ㄷ: 'd',
  ㄸ: 'tt',
  ㄹ: 'r',
  ㅁ: 'm',
  ㅂ: 'b',
  ㅃ: 'pp',
  ㅅ: 's',
  ㅆ: 'ss',
  ㅇ: '',
  ㅈ: 'j',
  ㅉ: 'jj',
  ㅊ: 'ch',
  ㅋ: 'k',
  ㅌ: 't',
  ㅍ: 'p',
  ㅎ: 'h',
};
const RR_FINAL: Record<string, string> = {
  ㄱ: 'k',
  ㄲ: 'k',
  ㅋ: 'k',
  ㄳ: 'k',
  ㄺ: 'k',
  ㄴ: 'n',
  ㄵ: 'n',
  ㄶ: 'n',
  ㄷ: 't',
  ㅅ: 't',
  ㅆ: 't',
  ㅈ: 't',
  ㅊ: 't',
  ㅌ: 't',
  ㅎ: 't',
  ㄹ: 'l',
  ㄼ: 'l',
  ㄽ: 'l',
  ㄾ: 'l',
  ㅀ: 'l',
  ㅁ: 'm',
  ㄻ: 'm',
  ㅂ: 'p',
  ㅍ: 'p',
  ㅄ: 'p',
  ㄿ: 'p',
  ㅇ: 'ng',
};

/** How one block sounds on its own, in Revised Romanization: 한 -> han, 글 -> geul. */
export function romanizeSyllable(syllable: string): string {
  const p = decomposeSyllable(syllable);
  if (!p) return '';
  return RR_INITIAL[p.initial] + (JAMO_SOUNDS[p.vowel] ?? '') + (p.final ? RR_FINAL[p.final] : '');
}
