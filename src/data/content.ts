/**
 * Hangul Quest learning content: units (topics), words and level paths.
 *
 * The words themselves live in words.ts. Each game mode has its own path
 * through the units:
 *   - Swipe Wheel plays every word,
 *   - Letter Blocks plays short and medium words (up to 3 blocks),
 *   - Hangul Keyboard plays the long words (3 blocks or more).
 */
import type { TileColor } from '@/theme';
import { WORD_LISTS } from './words.ts';

export type GameMode = 'wheel' | 'blocks' | 'keyboard';
export const GAME_MODES: GameMode[] = ['wheel', 'blocks', 'keyboard'];

export interface Word {
  id: string;
  unitId: string;
  korean: string;
  /** How the word sounds, one part per syllable block: 한국어 -> han-gu-geo */
  romanization: string;
  english: string;
  example: { ko: string; en: string };
  soundNote?: string;
  tip?: string;
}

export interface Level {
  id: string;
  mode: GameMode;
  unitId: string;
  /** Position inside the unit, from 1. */
  number: number;
  /** Position on the whole path of this mode, from 1. */
  index: number;
  title: string;
  wordIds: string[];
}

export interface UnitInfo {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  emoji: string;
  color: TileColor;
}

export interface Unit extends UnitInfo {
  levels: Level[];
}

export const UNIT_INFO: UnitInfo[] = [
  { id: 'hangul', number: 1, title: 'Hangul Basics', subtitle: 'Build your first blocks', emoji: '🔤', color: 'violet' },
  { id: 'greetings', number: 2, title: 'Greetings', subtitle: 'Say hello and introduce yourself', emoji: '👋', color: 'coral' },
  { id: 'numbers', number: 3, title: 'Numbers & Time', subtitle: 'Counting, prices, days and times', emoji: '🔢', color: 'sky' },
  { id: 'food', number: 4, title: 'Ordering Food', subtitle: 'Restaurants and cafes', emoji: '🍜', color: 'peach' },
  { id: 'shopping', number: 5, title: 'Shopping', subtitle: 'Convenience stores and markets', emoji: '🛒', color: 'mint' },
  { id: 'transport', number: 6, title: 'Getting Around', subtitle: 'Buses, subways and taxis', emoji: '🚌', color: 'sky' },
  { id: 'places', number: 7, title: 'Home & Town', subtitle: 'Housing, banks and services', emoji: '🏠', color: 'sun' },
  { id: 'university', number: 8, title: 'Campus Life', subtitle: 'Classes, exams and dorms', emoji: '🎓', color: 'violet' },
  { id: 'work', number: 9, title: 'Part-time Jobs', subtitle: 'Talk with your boss and customers', emoji: '☕', color: 'peach' },
  { id: 'health', number: 10, title: 'Health & Help', subtitle: 'Clinics, pharmacies, emergencies', emoji: '🏥', color: 'coral' },
  { id: 'everyday', number: 11, title: 'Everyday Talk', subtitle: 'Small talk that keeps you going', emoji: '💬', color: 'mint' },
  { id: 'actions', number: 12, title: 'Action Words', subtitle: 'Verbs and describing words', emoji: '⚡', color: 'sun' },
];

/* ------------------------------------------------------------------ */
/* Words                                                                */
/* ------------------------------------------------------------------ */

function parseWords(): Word[] {
  const out: Word[] = [];
  const ids = new Set<string>();
  for (const info of UNIT_INFO) {
    const lines = (WORD_LISTS[info.id] ?? '').split('\n').map((l) => l.trim());
    for (const line of lines) {
      if (!line) continue;
      const [head, romanization, english, exKo, exEn, notes] = line.split('|').map((p) => p.trim());
      const [korean, fixedId] = head.split('#');
      let id = fixedId || romanization.replace(/-/g, '');
      if (ids.has(id)) id = `${id}-${info.id}`;
      ids.add(id);
      const word: Word = { id, unitId: info.id, korean, romanization, english, example: { ko: exKo, en: exEn } };
      for (const note of (notes ?? '').split(';;').map((n) => n.trim())) {
        if (note.startsWith('tip:')) word.tip = note.slice(4).trim();
        else if (note.startsWith('sound:')) word.soundNote = note.slice(6).trim();
      }
      out.push(word);
    }
  }
  return out;
}

export const WORDS: Word[] = parseWords();

/* ------------------------------------------------------------------ */
/* Level paths, one per game mode                                       */
/* ------------------------------------------------------------------ */

const syllables = (w: Word) => Array.from(w.korean).length;

/** Which words each mode plays. */
export function wordFitsMode(w: Word, mode: GameMode): boolean {
  if (mode === 'blocks') return syllables(w) <= 3;
  if (mode === 'keyboard') return syllables(w) >= 3;
  return true;
}

/** Words per level. Keyboard words are long, so its levels are shorter. */
export const WORDS_PER_LEVEL: Record<GameMode, number> = { wheel: 5, blocks: 5, keyboard: 4 };

const LEVEL_NAMES = [
  'Warm-up',
  'First steps',
  'Getting there',
  'Picking up speed',
  'On a roll',
  'Nearly there',
  'Pro round',
  'Master round',
];

function buildPath(mode: GameMode): Unit[] {
  const size = WORDS_PER_LEVEL[mode];
  let index = 0;
  const units: Unit[] = [];
  for (const info of UNIT_INFO) {
    const ids = WORDS.filter((w) => w.unitId === info.id && wordFitsMode(w, mode)).map((w) => w.id);
    if (ids.length === 0) continue;
    const chunks: string[][] = [];
    for (let i = 0; i < ids.length; i += size) chunks.push(ids.slice(i, i + size));
    // fold a tiny leftover into the level before it
    if (chunks.length > 1 && chunks[chunks.length - 1].length < Math.ceil(size / 2)) {
      const tail = chunks.pop()!;
      chunks[chunks.length - 1].push(...tail);
    }
    const levels = chunks.map(
      (wordIds, i): Level => ({
        id: `${mode}-${info.id}-${i + 1}`,
        mode,
        unitId: info.id,
        number: i + 1,
        index: ++index,
        title: i === chunks.length - 1 && chunks.length > 2 ? 'Boss round' : LEVEL_NAMES[Math.min(i, LEVEL_NAMES.length - 1)],
        wordIds,
      }),
    );
    units.push({ ...info, levels });
  }
  return units;
}

export const PATHS: Record<GameMode, Unit[]> = { wheel: buildPath('wheel'), blocks: buildPath('blocks'), keyboard: buildPath('keyboard') };
export const PATH_LEVELS: Record<GameMode, Level[]> = {
  wheel: PATHS.wheel.flatMap((u) => u.levels),
  blocks: PATHS.blocks.flatMap((u) => u.levels),
  keyboard: PATHS.keyboard.flatMap((u) => u.levels),
};
export const ALL_LEVELS: Level[] = GAME_MODES.flatMap((m) => PATH_LEVELS[m]);
/** The topic units, with the Swipe Wheel levels (every word appears there). */
export const UNITS: Unit[] = PATHS.wheel;

/* ------------------------------------------------------------------ */
/* Lookups                                                              */
/* ------------------------------------------------------------------ */

const WORD_MAP = new Map(WORDS.map((x) => [x.id, x]));
const LEVEL_MAP = new Map(ALL_LEVELS.map((l) => [l.id, l]));

export function getWord(id: string): Word | undefined {
  return WORD_MAP.get(id);
}

export function getLevel(id: string): Level | undefined {
  return LEVEL_MAP.get(id);
}

export function getUnit(id: string): UnitInfo | undefined {
  return UNIT_INFO.find((u) => u.id === id);
}

/** The unit with its levels on one mode's path. */
export function getPathUnit(mode: GameMode, unitId: string): Unit | undefined {
  return PATHS[mode].find((u) => u.id === unitId);
}

export function unitOfWord(wordId: string): UnitInfo | undefined {
  const w = WORD_MAP.get(wordId);
  return w ? getUnit(w.unitId) : undefined;
}

/** A level is playable when it's the first of its path or the one before it is done. */
export function isLevelUnlocked(levelId: string, completed: Record<string, unknown>): boolean {
  const level = LEVEL_MAP.get(levelId);
  if (!level) return false;
  const path = PATH_LEVELS[level.mode];
  const i = level.index - 1;
  return i === 0 || Boolean(completed[path[i - 1].id]);
}

/** The first level of a mode's path the player hasn't finished yet (or its last level). */
export function nextLevel(completed: Record<string, unknown>, mode: GameMode = 'wheel'): Level {
  const path = PATH_LEVELS[mode];
  return path.find((l) => !completed[l.id]) ?? path[path.length - 1];
}

/** The level after this one on the same path. */
export function levelAfter(levelId: string): Level | undefined {
  const level = LEVEL_MAP.get(levelId);
  return level ? PATH_LEVELS[level.mode][level.index] : undefined;
}

/** How many levels of a path are done. */
export function completedOnPath(completed: Record<string, unknown>, mode: GameMode): number {
  return PATH_LEVELS[mode].filter((l) => completed[l.id]).length;
}
