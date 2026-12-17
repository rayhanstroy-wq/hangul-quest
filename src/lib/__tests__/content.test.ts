import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ALL_LEVELS, UNITS, WORDS, isLevelUnlocked, nextLevel } from '../../data/content.ts';
import { isSyllable, wordToJamo } from '../hangul.ts';
import { createPuzzle, hintTile, pickTile, seededRng } from '../puzzle.ts';

test('there are 9 units covering the planned categories', () => {
  assert.equal(UNITS.length, 9);
});

test('every level word exists and every word is used exactly once', () => {
  const ids = new Set(WORDS.map((w) => w.id));
  assert.equal(ids.size, WORDS.length, 'duplicate word ids');
  const used = ALL_LEVELS.flatMap((l) => l.wordIds);
  for (const id of used) assert.ok(ids.has(id), `unknown word ${id}`);
  assert.equal(new Set(used).size, used.length, 'a word appears in two levels');
  assert.equal(used.length, WORDS.length, 'some words are not in any level');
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

test('every word can be solved in the puzzle', () => {
  for (const w of WORDS) {
    const rng = seededRng(11);
    let s = createPuzzle(w.korean, rng);
    while (!s.done) s = pickTile(s, hintTile(s)!.id, rng).state;
    assert.equal(s.built.join(''), w.korean);
    assert.equal(wordToJamo(w.korean).length, s.blocks.length);
  }
});

test('levels unlock in order', () => {
  assert.equal(isLevelUnlocked(ALL_LEVELS[0].id, {}), true);
  assert.equal(isLevelUnlocked(ALL_LEVELS[1].id, {}), false);
  assert.equal(isLevelUnlocked(ALL_LEVELS[1].id, { [ALL_LEVELS[0].id]: {} }), true);
  assert.equal(nextLevel({}).id, ALL_LEVELS[0].id);
});
