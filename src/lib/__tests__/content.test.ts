import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_MODES,
  getLevel,
  isLevelUnlocked,
  levelAfter,
  nextLevel,
  PATH_LEVELS,
  UNIT_INFO,
  WORDS,
  wordFitsMode,
} from '../../data/content.ts';
import { isSyllable, wordToJamo } from '../hangul.ts';
import { createPuzzle, hintTile, pickTile, seededRng } from '../puzzle.ts';

test('there are 12 topics and 300-500 words', () => {
  assert.equal(UNIT_INFO.length, 12);
  assert.ok(WORDS.length >= 300 && WORDS.length <= 500, `${WORDS.length} words`);
});

test('word ids and spellings are unique', () => {
  assert.equal(new Set(WORDS.map((w) => w.id)).size, WORDS.length, 'duplicate word ids');
  assert.equal(new Set(WORDS.map((w) => w.korean)).size, WORDS.length, 'a word is listed twice');
});

test('older saved-word ids still exist', () => {
  for (const id of ['bab', 'hangeul', 'annyeong', 'gamsa', 'pyeonuijeom', 'gyotongkadeu', 'areubaiteu', 'eunggeupsil', 'joayo']) {
    assert.ok(
      WORDS.some((w) => w.id === id),
      id,
    );
  }
});

test('words are pure Hangul and romanization has one part per syllable', () => {
  for (const w of WORDS) {
    const chars = Array.from(w.korean);
    assert.ok(chars.every(isSyllable), `${w.korean} contains non-Hangul characters`);
    assert.equal(w.romanization.split('-').length, chars.length, `${w.korean}: romanization ${w.romanization}`);
    assert.ok(w.example.ko.includes(w.korean.slice(0, 1)), `${w.korean}: example should use the word`);
    assert.ok(w.english && w.example.en, `${w.korean}: missing English`);
  }
});

test('every word can be solved in the letter puzzle', () => {
  for (const w of WORDS) {
    const rng = seededRng(11);
    let s = createPuzzle(w.korean, rng);
    while (!s.done) s = pickTile(s, hintTile(s)!.id, rng).state;
    assert.equal(s.built.join(''), w.korean);
    assert.equal(wordToJamo(w.korean).length, s.blocks.length);
  }
});

test('each mode path holds exactly the words that fit it, once each', () => {
  for (const mode of GAME_MODES) {
    const used = PATH_LEVELS[mode].flatMap((l) => l.wordIds);
    assert.equal(new Set(used).size, used.length, `${mode}: a word appears twice`);
    const expected = WORDS.filter((w) => wordFitsMode(w, mode)).map((w) => w.id);
    assert.deepEqual([...used].sort(), [...expected].sort(), `${mode}: wrong words`);
  }
  // Swipe Wheel plays every word; Blocks only short ones; Keyboard only long ones.
  assert.equal(PATH_LEVELS.wheel.flatMap((l) => l.wordIds).length, WORDS.length);
  assert.ok(PATH_LEVELS.blocks.every((l) => l.wordIds.every((id) => Array.from(WORDS.find((w) => w.id === id)!.korean).length <= 3)));
  assert.ok(PATH_LEVELS.keyboard.every((l) => l.wordIds.every((id) => Array.from(WORDS.find((w) => w.id === id)!.korean).length >= 3)));
});

test('levels unlock in order within each mode, and continue in the same mode', () => {
  for (const mode of GAME_MODES) {
    const [a, b] = PATH_LEVELS[mode];
    assert.equal(isLevelUnlocked(a.id, {}), true);
    assert.equal(isLevelUnlocked(b.id, {}), false);
    assert.equal(isLevelUnlocked(b.id, { [a.id]: {} }), true);
    assert.equal(nextLevel({}, mode).id, a.id);
    assert.equal(nextLevel({ [a.id]: {} }, mode).id, b.id);
    assert.equal(levelAfter(a.id)?.id, b.id);
    assert.equal(levelAfter(a.id)?.mode, mode);
    assert.equal(getLevel(a.id)?.mode, mode);
  }
  // Clearing a Wheel level does not unlock the Blocks path.
  assert.equal(isLevelUnlocked(PATH_LEVELS.blocks[1].id, { [PATH_LEVELS.wheel[0].id]: {} }), false);
});
