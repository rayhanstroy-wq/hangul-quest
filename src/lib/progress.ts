/**
 * Player progress: pure functions only (no React, no storage), so the rules
 * for XP, streaks and daily quests are easy to test.
 */

export type GoalId = 'daily-life' | 'university' | 'work' | 'friends';

export interface LevelResult {
  stars: number; // 1..3
  bestCorrect: number;
  total: number;
  completedAt: string; // YYYY-MM-DD
}

export interface DailyState {
  date: string; // YYYY-MM-DD
  wordsBuilt: number;
  xpEarned: number;
  questClaimed: boolean;
}

export interface Settings {
  sound: boolean;
  haptics: boolean;
  showRomanization: boolean;
  preferredMode: 'wheel' | 'blocks' | 'keyboard';
}

export interface ProgressState {
  version: 1;
  onboarded: boolean;
  name: string;
  goal: GoalId;
  dailyTarget: number; // words to build per day for the daily quest
  xp: number;
  streak: number;
  bestStreak: number;
  lastActiveDate: string | null;
  activeDays: string[]; // recent days with activity, newest last
  completedLevels: Record<string, LevelResult>;
  savedWords: string[]; // word ids in the order they were discovered
  daily: DailyState;
  achievements: Record<string, string>; // achievement id -> date unlocked
  questsClaimed: number;
  perfectWords: number; // words built with no mistakes
  settings: Settings;
}

export const XP_PER_WORD = 10;
export const XP_PER_MISTAKE_FREE_WORD = 5; // bonus
export const XP_LEVEL_BONUS = 20;
export const XP_DAILY_QUEST = 50;

/** Local calendar date as YYYY-MM-DD. */
export function dateKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function addDays(key: string, days: number): string {
  const [y, m, d] = key.split('-').map(Number);
  return dateKey(new Date(y, m - 1, d + days));
}

export function initialProgress(today = dateKey()): ProgressState {
  return {
    version: 1,
    onboarded: false,
    name: '',
    goal: 'daily-life',
    dailyTarget: 5,
    xp: 0,
    streak: 0,
    bestStreak: 0,
    lastActiveDate: null,
    activeDays: [],
    completedLevels: {},
    savedWords: [],
    daily: { date: today, wordsBuilt: 0, xpEarned: 0, questClaimed: false },
    achievements: {},
    questsClaimed: 0,
    perfectWords: 0,
    settings: { sound: true, haptics: true, showRomanization: true, preferredMode: 'wheel' },
  };
}

/** Starts a fresh daily-quest record when the day has changed. */
export function rollDay(state: ProgressState, today = dateKey()): ProgressState {
  if (state.daily.date === today) return state;
  return { ...state, daily: { date: today, wordsBuilt: 0, xpEarned: 0, questClaimed: false } };
}

/** The streak to show today: it is broken if the player missed yesterday. */
export function currentStreak(state: ProgressState, today = dateKey()): number {
  if (!state.lastActiveDate) return 0;
  if (state.lastActiveDate === today || state.lastActiveDate === addDays(today, -1)) return state.streak;
  return 0;
}

/** Marks today as an active day and updates the streak. */
export function touchStreak(state: ProgressState, today = dateKey()): ProgressState {
  if (state.lastActiveDate === today) return state;
  const continued = state.lastActiveDate === addDays(today, -1);
  const streak = continued ? state.streak + 1 : 1;
  const activeDays = [...state.activeDays.filter((d) => d !== today), today].slice(-60);
  return { ...state, streak, bestStreak: Math.max(state.bestStreak, streak), lastActiveDate: today, activeDays };
}

function addXp(state: ProgressState, amount: number): ProgressState {
  return { ...state, xp: state.xp + amount, daily: { ...state.daily, xpEarned: state.daily.xpEarned + amount } };
}

/** Called each time the player finishes building a word in a puzzle. */
export function recordWordBuilt(
  state: ProgressState,
  wordId: string,
  mistakes: number,
  today = dateKey(),
): { state: ProgressState; xpGained: number } {
  let next = touchStreak(rollDay(state, today), today);
  const xpGained = XP_PER_WORD + (mistakes === 0 ? XP_PER_MISTAKE_FREE_WORD : 0);
  next = addXp(next, xpGained);
  next = {
    ...next,
    daily: { ...next.daily, wordsBuilt: next.daily.wordsBuilt + 1 },
    savedWords: next.savedWords.includes(wordId) ? next.savedWords : [...next.savedWords, wordId],
    perfectWords: next.perfectWords + (mistakes === 0 ? 1 : 0),
  };
  return { state: next, xpGained };
}

export function starsFor(correct: number, total: number): number {
  if (total <= 0) return 1;
  const ratio = correct / total;
  if (ratio >= 1) return 3;
  if (ratio >= 0.6) return 2;
  return 1;
}

/** Called when a level's last word is built. */
export function recordLevelComplete(
  state: ProgressState,
  levelId: string,
  correct: number,
  total: number,
  today = dateKey(),
): { state: ProgressState; xpGained: number; stars: number; firstClear: boolean } {
  const prev = state.completedLevels[levelId];
  const stars = starsFor(correct, total);
  const firstClear = !prev;
  const xpGained = firstClear ? XP_LEVEL_BONUS : 0;
  let next = addXp(rollDay(state, today), xpGained);
  next = {
    ...next,
    completedLevels: {
      ...next.completedLevels,
      [levelId]: {
        stars: Math.max(stars, prev?.stars ?? 0),
        bestCorrect: Math.max(correct, prev?.bestCorrect ?? 0),
        total,
        completedAt: prev?.completedAt ?? today,
      },
    },
  };
  return { state: next, xpGained, stars, firstClear };
}

export function dailyQuestReady(state: ProgressState, today = dateKey()): boolean {
  const d = rollDay(state, today).daily;
  return d.wordsBuilt >= state.dailyTarget && !d.questClaimed;
}

export function claimDailyQuest(state: ProgressState, today = dateKey()): { state: ProgressState; xpGained: number } {
  if (!dailyQuestReady(state, today)) return { state, xpGained: 0 };
  const next = addXp(rollDay(state, today), XP_DAILY_QUEST);
  return {
    state: { ...next, questsClaimed: next.questsClaimed + 1, daily: { ...next.daily, questClaimed: true } },
    xpGained: XP_DAILY_QUEST,
  };
}

/** Player rank from total XP: every 100 XP is a new rank. */
export function rankFor(xp: number): { rank: number; into: number; needed: number } {
  const per = 100;
  return { rank: Math.floor(xp / per) + 1, into: xp % per, needed: per };
}

/** Restores saved data, filling any fields added in later app versions. */
export function hydrate(raw: unknown, today = dateKey()): ProgressState {
  const base = initialProgress(today);
  if (!raw || typeof raw !== 'object') return base;
  const r = raw as Partial<ProgressState>;
  return rollDay(
    {
      ...base,
      ...r,
      daily: { ...base.daily, ...(r.daily ?? {}) },
      settings: { ...base.settings, ...(r.settings ?? {}) },
      // Levels from before the per-mode paths (ids like 'food-1') no longer exist.
      completedLevels: Object.fromEntries(Object.entries(r.completedLevels ?? {}).filter(([id]) => /^(wheel|blocks|keyboard)-/.test(id))),
      savedWords: Array.isArray(r.savedWords) ? r.savedWords : [],
      activeDays: Array.isArray(r.activeDays) ? r.activeDays : [],
      achievements: r.achievements ?? {},
      questsClaimed: typeof r.questsClaimed === 'number' ? r.questsClaimed : 0,
      perfectWords: typeof r.perfectWords === 'number' ? r.perfectWords : 0,
      version: 1,
    },
    today,
  );
}
