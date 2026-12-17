/**
 * Puzzle engine for the "connect the letters" game.
 *
 * A word is played one syllable block at a time. For each block the player
 * sees its letters plus a couple of look-alike decoys, arranged in a wheel,
 * and must connect them in writing order: first consonant, vowel, then the
 * bottom consonant if there is one.  ㅎ → ㅏ → ㄴ  makes 한.
 *
 * Everything here is pure so it can be unit-tested without a phone.
 */
import { composeSyllable, isVowel, previewSyllable, wordToJamo } from './hangul.ts';

export interface PuzzleTile {
  id: string;
  jamo: string;
}

export interface PuzzleState {
  word: string;
  blocks: string[][]; // target letters for each syllable
  blockIndex: number; // block being built
  tiles: PuzzleTile[]; // letter wheel for the current block
  picked: string[]; // tile ids picked so far in this block
  built: string[]; // finished syllables
  mistakes: number;
  hintsUsed: number;
  done: boolean;
}

export type PickResult = 'correct' | 'block-complete' | 'word-complete' | 'wrong' | 'ignored';

/** Look-alike letters make the best decoys: ㅓ/ㅏ, ㄱ/ㅋ, ㅂ/ㅍ ... */
const CONSONANT_DECOYS: Record<string, string[]> = {
  ㄱ: ['ㅋ', 'ㄲ', 'ㄴ'],
  ㄲ: ['ㄱ', 'ㅋ'],
  ㄴ: ['ㄷ', 'ㄹ', 'ㅁ'],
  ㄷ: ['ㅌ', 'ㄸ', 'ㄴ'],
  ㄸ: ['ㄷ', 'ㅌ'],
  ㄹ: ['ㄴ', 'ㄷ'],
  ㅁ: ['ㅂ', 'ㅇ', 'ㄴ'],
  ㅂ: ['ㅍ', 'ㅃ', 'ㅁ'],
  ㅃ: ['ㅂ', 'ㅍ'],
  ㅅ: ['ㅈ', 'ㅆ', 'ㅊ'],
  ㅆ: ['ㅅ', 'ㅈ'],
  ㅇ: ['ㅎ', 'ㅁ'],
  ㅈ: ['ㅊ', 'ㅅ', 'ㅉ'],
  ㅉ: ['ㅈ', 'ㅊ'],
  ㅊ: ['ㅈ', 'ㅅ'],
  ㅋ: ['ㄱ', 'ㄲ'],
  ㅌ: ['ㄷ', 'ㄸ'],
  ㅍ: ['ㅂ', 'ㅃ'],
  ㅎ: ['ㅇ', 'ㅅ'],
  ㄶ: ['ㄴ', 'ㅎ'],
  ㄺ: ['ㄹ', 'ㄱ'],
  ㄳ: ['ㄱ', 'ㅅ'],
  ㄵ: ['ㄴ', 'ㅈ'],
  ㄻ: ['ㄹ', 'ㅁ'],
  ㄼ: ['ㄹ', 'ㅂ'],
  ㄽ: ['ㄹ', 'ㅅ'],
  ㄾ: ['ㄹ', 'ㅌ'],
  ㄿ: ['ㄹ', 'ㅍ'],
  ㅀ: ['ㄹ', 'ㅎ'],
  ㅄ: ['ㅂ', 'ㅅ'],
};

const VOWEL_DECOYS: Record<string, string[]> = {
  ㅏ: ['ㅓ', 'ㅑ'],
  ㅐ: ['ㅔ', 'ㅏ'],
  ㅑ: ['ㅏ', 'ㅕ'],
  ㅒ: ['ㅖ', 'ㅐ'],
  ㅓ: ['ㅏ', 'ㅕ'],
  ㅔ: ['ㅐ', 'ㅓ'],
  ㅕ: ['ㅓ', 'ㅑ'],
  ㅖ: ['ㅔ', 'ㅕ'],
  ㅗ: ['ㅜ', 'ㅛ'],
  ㅘ: ['ㅝ', 'ㅗ'],
  ㅙ: ['ㅞ', 'ㅚ'],
  ㅚ: ['ㅟ', 'ㅙ'],
  ㅛ: ['ㅗ', 'ㅠ'],
  ㅜ: ['ㅗ', 'ㅠ'],
  ㅝ: ['ㅘ', 'ㅜ'],
  ㅞ: ['ㅙ', 'ㅟ'],
  ㅟ: ['ㅚ', 'ㅢ'],
  ㅠ: ['ㅜ', 'ㅛ'],
  ㅡ: ['ㅜ', 'ㅣ'],
  ㅢ: ['ㅡ', 'ㅟ'],
  ㅣ: ['ㅡ', 'ㅟ'],
};

export type Rng = () => number;

export function shuffle<T>(items: T[], rng: Rng = Math.random): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Small seeded random generator (for tests and repeatable puzzles). */
export function seededRng(seed: number): Rng {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) % 100000) / 100000;
  };
}

/** Letters for one block's wheel: its own letters plus one consonant and one vowel decoy. */
export function tilesForBlock(letters: string[], blockIndex: number, rng: Rng = Math.random): PuzzleTile[] {
  const consonant = letters[0];
  const vowel = letters.find(isVowel) ?? letters[1];
  const pickDecoy = (options: string[] | undefined) => shuffle(options ?? [], rng).find((d) => !letters.includes(d));
  const decoys = [
    pickDecoy(CONSONANT_DECOYS[letters[2] ?? consonant] ?? CONSONANT_DECOYS[consonant]),
    pickDecoy(VOWEL_DECOYS[vowel]),
  ].filter((d): d is string => !!d);
  const tiles = [...letters, ...decoys].map((jamo, i) => ({ id: `b${blockIndex}-t${i}`, jamo }));
  return shuffle(tiles, rng);
}

export function createPuzzle(word: string, rng: Rng = Math.random): PuzzleState {
  const blocks = wordToJamo(word);
  return {
    word,
    blocks,
    blockIndex: 0,
    tiles: blocks.length ? tilesForBlock(blocks[0], 0, rng) : [],
    picked: [],
    built: [],
    mistakes: 0,
    hintsUsed: 0,
    done: blocks.length === 0,
  };
}

/** The letter the player must connect next. */
export function expectedJamo(state: PuzzleState): string | null {
  if (state.done) return null;
  return state.blocks[state.blockIndex][state.picked.length] ?? null;
}

/** Letters picked so far in the current block. */
export function pickedJamo(state: PuzzleState): string[] {
  return state.picked.map((id) => state.tiles.find((t) => t.id === id)?.jamo ?? '');
}

/** What the current block looks like right now (ㅎ → 하 → 한). */
export function currentPreview(state: PuzzleState): string {
  return previewSyllable(pickedJamo(state));
}

/** A tile that would be correct next, for the hint button. */
export function hintTile(state: PuzzleState): PuzzleTile | null {
  const want = expectedJamo(state);
  if (!want) return null;
  return state.tiles.find((t) => t.jamo === want && !state.picked.includes(t.id)) ?? null;
}

export function applyHint(state: PuzzleState): PuzzleState {
  return { ...state, hintsUsed: state.hintsUsed + 1 };
}

/** Player connects a tile. Returns the new state and what happened. */
export function pickTile(state: PuzzleState, tileId: string, rng: Rng = Math.random): { state: PuzzleState; result: PickResult } {
  if (state.done || state.picked.includes(tileId)) return { state, result: 'ignored' };
  const tile = state.tiles.find((t) => t.id === tileId);
  if (!tile) return { state, result: 'ignored' };

  if (tile.jamo !== expectedJamo(state)) {
    return { state: { ...state, mistakes: state.mistakes + 1 }, result: 'wrong' };
  }

  const picked = [...state.picked, tileId];
  const target = state.blocks[state.blockIndex];
  if (picked.length < target.length) return { state: { ...state, picked }, result: 'correct' };

  // Block finished.
  const syllable = composeSyllable(target[0], target[1], target[2] ?? '') ?? target.join('');
  const built = [...state.built, syllable];
  const nextIndex = state.blockIndex + 1;
  if (nextIndex >= state.blocks.length) {
    return { state: { ...state, picked, built, done: true }, result: 'word-complete' };
  }
  return {
    state: {
      ...state,
      built,
      blockIndex: nextIndex,
      tiles: tilesForBlock(state.blocks[nextIndex], nextIndex, rng),
      picked: [],
    },
    result: 'block-complete',
  };
}

/** True when the word was built with no wrong taps and no hints. */
export function isPerfect(state: PuzzleState): boolean {
  return state.mistakes === 0 && state.hintsUsed === 0;
}
