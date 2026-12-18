/**
 * "Swipe to connect" mode: the word's syllable blocks (plus a decoy or two)
 * sit in a circle, and the player swipes through them in order to spell the
 * whole word in one stroke.  한 → 국 → 어  =  한국어
 *
 * One-syllable words (물, 역 ...) use their letters instead: ㅁ → ㅜ → ㄹ.
 */
import { isSyllable, romanizeSyllable, wordToJamo } from './hangul.ts';
import { shuffle, tilesForBlock, type Rng } from './puzzle.ts';

export interface ConnectItem {
  id: string;
  label: string;
  /** How the block sounds, shown under it (syllable mode only). */
  sound?: string;
}

export interface ConnectPuzzle {
  target: string[]; // labels in the right order
  items: ConnectItem[];
  /** 'syllables' normally; 'letters' for one-syllable words. */
  unit: 'syllables' | 'letters';
}

/**
 * @param romanization the word's sound guide split by syllable ("han-geul"),
 *   so blocks show how they sound in this word (맛 in 맛있어요 is "ma").
 */
export function createConnect(word: string, decoyPool: string[], rng: Rng = Math.random, romanization = ''): ConnectPuzzle {
  const syllables = Array.from(word).filter(isSyllable);
  if (syllables.length <= 1) {
    const letters = wordToJamo(word)[0] ?? [];
    const tiles = tilesForBlock(letters, 0, rng);
    return { target: letters, items: tiles.map((t) => ({ id: t.id, label: t.jamo })), unit: 'letters' };
  }
  const decoyCount = syllables.length >= 4 ? 1 : 2;
  const decoys = shuffle(Array.from(new Set(decoyPool.filter((s) => !syllables.includes(s)))), rng).slice(0, decoyCount);
  const parts = romanization.split('-');
  const sounds = parts.length === syllables.length ? parts : syllables.map(romanizeSyllable);
  const items = shuffle(
    [...syllables, ...decoys].map((label, i) => ({
      id: `s${i}`,
      label,
      sound: i < syllables.length ? sounds[i] : romanizeSyllable(label),
    })),
    rng,
  );
  return { target: syllables, items, unit: 'syllables' };
}

/** How many of the picked labels match the start of the word. */
export function correctPrefix(picked: string[], target: string[]): number {
  let n = 0;
  while (n < picked.length && n < target.length && picked[n] === target[n]) n++;
  return n;
}

export function isSolved(picked: string[], target: string[]): boolean {
  return picked.length === target.length && correctPrefix(picked, target) === target.length;
}

/** The tile to light up for a hint, or null if the current path must be cleared first. */
export function connectHint(puzzle: ConnectPuzzle, pickedIds: string[]): ConnectItem | null {
  const labels = pickedIds.map((id) => puzzle.items.find((i) => i.id === id)?.label ?? '');
  const ok = correctPrefix(labels, puzzle.target);
  if (ok < labels.length || ok >= puzzle.target.length) return null;
  const want = puzzle.target[ok];
  return puzzle.items.find((i) => i.label === want && !pickedIds.includes(i.id)) ?? null;
}
