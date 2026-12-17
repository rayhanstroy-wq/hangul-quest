import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  claimDailyQuest,
  currentStreak,
  dailyQuestReady,
  hydrate,
  initialProgress,
  rankFor,
  recordLevelComplete,
  recordWordBuilt,
  starsFor,
  touchStreak,
} from '../progress.ts';

test('building a word gives XP, saves the word and counts toward the daily quest', () => {
  const s0 = initialProgress('2026-12-17');
  const { state, xpGained } = recordWordBuilt(s0, 'hangeul', 0, '2026-12-17');
  assert.equal(xpGained, 15);
  assert.equal(state.xp, 15);
  assert.deepEqual(state.savedWords, ['hangeul']);
  assert.equal(state.daily.wordsBuilt, 1);
  assert.equal(state.streak, 1);
  const again = recordWordBuilt(state, 'hangeul', 2, '2026-12-17');
  assert.equal(again.xpGained, 10);
  assert.deepEqual(again.state.savedWords, ['hangeul'], 'no duplicates');
});

test('streak grows on consecutive days and breaks after a missed day', () => {
  let s = initialProgress('2026-12-15');
  s = touchStreak(s, '2026-12-15');
  s = touchStreak(s, '2026-12-16');
  s = touchStreak(s, '2026-12-17');
  assert.equal(s.streak, 3);
  assert.equal(currentStreak(s, '2026-12-18'), 3, 'still alive the next day');
  assert.equal(currentStreak(s, '2026-12-19'), 0, 'broken after missing a day');
  s = touchStreak(s, '2026-12-19');
  assert.equal(s.streak, 1);
  assert.equal(s.bestStreak, 3);
});

test('streak survives a month boundary', () => {
  let s = touchStreak(initialProgress(), '2026-12-31');
  s = touchStreak(s, '2027-01-01');
  assert.equal(s.streak, 2);
});

test('daily quest can be claimed once when the target is met, and resets the next day', () => {
  let s = { ...initialProgress('2026-12-17'), dailyTarget: 2 };
  s = recordWordBuilt(s, 'a', 0, '2026-12-17').state;
  assert.equal(dailyQuestReady(s, '2026-12-17'), false);
  s = recordWordBuilt(s, 'b', 0, '2026-12-17').state;
  assert.equal(dailyQuestReady(s, '2026-12-17'), true);
  const c = claimDailyQuest(s, '2026-12-17');
  assert.equal(c.xpGained, 50);
  assert.equal(c.state.questsClaimed, 1);
  assert.equal(claimDailyQuest(c.state, '2026-12-17').xpGained, 0, 'no double claim');
  assert.equal(dailyQuestReady(c.state, '2026-12-18'), false);
});

test('level completion: stars, bonus only on first clear, best result kept', () => {
  const s0 = initialProgress('2026-12-17');
  const a = recordLevelComplete(s0, 'hangul-1', 2, 3, '2026-12-17');
  assert.equal(a.stars, 2);
  assert.equal(a.xpGained, 20);
  const b = recordLevelComplete(a.state, 'hangul-1', 1, 3, '2026-12-18');
  assert.equal(b.xpGained, 0);
  assert.equal(b.state.completedLevels['hangul-1'].stars, 2);
  assert.equal(starsFor(3, 3), 3);
  assert.equal(starsFor(0, 3), 1);
});

test('rank and hydrate', () => {
  assert.deepEqual(rankFor(250), { rank: 3, into: 50, needed: 100 });
  const h = hydrate({ xp: 40, settings: { sound: false } }, '2026-12-17');
  assert.equal(h.xp, 40);
  assert.equal(h.settings.sound, false);
  assert.equal(h.settings.haptics, true);
  assert.equal(hydrate('garbage').xp, 0);
});
