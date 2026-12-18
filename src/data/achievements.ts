import type { ProgressState } from '@/lib/progress';
import { GAME_MODES, PATHS, WORDS } from './content';

export interface Achievement {
  id: string;
  emoji: string;
  title: string;
  description: string;
  /** Returns progress toward the goal: [current, target]. */
  progress: (s: ProgressState) => [number, number];
}

const clearedUnits = (s: ProgressState) =>
  GAME_MODES.reduce((n, m) => n + PATHS[m].filter((u) => u.levels.every((l) => s.completedLevels[l.id])).length, 0);
const perfectLevels = (s: ProgressState) => Object.values(s.completedLevels).filter((r) => r.stars === 3).length;

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first-word',
    emoji: '🌱',
    title: 'First Word',
    description: 'Build your very first Korean word',
    progress: (s) => [s.savedWords.length, 1],
  },
  {
    id: 'first-level',
    emoji: '🚩',
    title: 'Quest Begun',
    description: 'Clear your first level',
    progress: (s) => [Object.keys(s.completedLevels).length, 1],
  },
  { id: 'words-10', emoji: '📗', title: 'Word Collector', description: 'Unlock 10 words', progress: (s) => [s.savedWords.length, 10] },
  { id: 'words-25', emoji: '📚', title: 'Bookworm', description: 'Unlock 25 words', progress: (s) => [s.savedWords.length, 25] },
  { id: 'words-100', emoji: '🧠', title: 'Word Wizard', description: 'Unlock 100 words', progress: (s) => [s.savedWords.length, 100] },
  {
    id: 'words-all',
    emoji: '👑',
    title: 'Hangul Hero',
    description: `Unlock all ${WORDS.length} words`,
    progress: (s) => [s.savedWords.length, WORDS.length],
  },
  {
    id: 'perfect-10',
    emoji: '🎯',
    title: 'Sharp Eye',
    description: 'Build 10 words with no mistakes',
    progress: (s) => [s.perfectWords, 10],
  },
  { id: 'three-stars', emoji: '⭐', title: 'Flawless', description: 'Get 3 stars on a level', progress: (s) => [perfectLevels(s), 1] },
  {
    id: 'unit-clear',
    emoji: '🗺️',
    title: 'Explorer',
    description: 'Clear every level of a topic in any mode',
    progress: (s) => [clearedUnits(s), 1],
  },
  { id: 'streak-3', emoji: '🔥', title: 'On Fire', description: 'Reach a 3-day streak', progress: (s) => [s.bestStreak, 3] },
  { id: 'streak-7', emoji: '☄️', title: 'Unstoppable', description: 'Reach a 7-day streak', progress: (s) => [s.bestStreak, 7] },
  { id: 'quest-1', emoji: '🎁', title: 'Daily Hero', description: 'Complete a daily quest', progress: (s) => [s.questsClaimed, 1] },
  { id: 'xp-500', emoji: '💎', title: 'XP Master', description: 'Earn 500 XP', progress: (s) => [s.xp, 500] },
];

export function isUnlocked(a: Achievement, s: ProgressState): boolean {
  const [cur, target] = a.progress(s);
  return cur >= target;
}

/** Achievements that are unlocked in `after` but were not in `before`. */
export function newlyUnlocked(before: ProgressState, after: ProgressState): Achievement[] {
  return ACHIEVEMENTS.filter((a) => !isUnlocked(a, before) && isUnlocked(a, after));
}
