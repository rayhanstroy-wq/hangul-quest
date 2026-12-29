/**
 * Scoring for the Hangul Keyboard mode, a guess-the-word game played one
 * syllable block at a time:
 *   right   - this block is in the word, in this spot
 *   present - this block is in the word, but in another spot
 *   absent  - this block is not in the word
 * Repeated blocks are counted fairly: a block is only marked once for each
 * time it appears in the answer.
 */
import { keysForWord } from './ime.ts';

export type BlockScore = 'right' | 'present' | 'absent';

export function scoreGuess(guess: string[], target: string[]): BlockScore[] {
  const out: BlockScore[] = guess.map(() => 'absent');
  const left = new Map<string, number>();
  target.forEach((t, i) => {
    if (guess[i] === t) out[i] = 'right';
    else left.set(t, (left.get(t) ?? 0) + 1);
  });
  guess.forEach((g, i) => {
    if (out[i] === 'right') return;
    const n = left.get(g) ?? 0;
    if (n > 0) {
      out[i] = 'present';
      left.set(g, n - 1);
    }
  });
  return out;
}

export type KeyState = 'hit' | 'miss';

/** Which keyboard letters were tried: 'hit' if the answer uses the letter, 'miss' if it does not. */
export function keyStates(guesses: string[][], target: string[]): Record<string, KeyState> {
  const inAnswer = new Set(keysForWord(target.join('')));
  const out: Record<string, KeyState> = {};
  for (const g of guesses) {
    for (const k of keysForWord(g.join(''))) out[k] = inAnswer.has(k) ? 'hit' : 'miss';
  }
  return out;
}

export const MAX_GUESSES = 6;
/** Tries added when the player continues after running out. */
export const EXTRA_GUESSES = 3;
