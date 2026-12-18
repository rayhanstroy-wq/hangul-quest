import { test } from 'node:test';
import assert from 'node:assert/strict';
import { keyStates, scoreGuess } from '../guess.ts';

const s = (w: string) => Array.from(w);

test('scores right, present and absent blocks', () => {
  assert.deepEqual(scoreGuess(s('도서관'), s('도서관')), ['right', 'right', 'right']);
  assert.deepEqual(scoreGuess(s('관도서'), s('도서관')), ['present', 'present', 'present']);
  assert.deepEqual(scoreGuess(s('도시락'), s('도서관')), ['right', 'absent', 'absent']);
});

test('repeated blocks are only counted as often as the answer has them', () => {
  // 천천히 has 천 twice; 히천천 should find both
  assert.deepEqual(scoreGuess(s('히천천'), s('천천히')), ['present', 'right', 'present']);
  // one 사 in the answer: only one guess block may light up
  assert.deepEqual(scoreGuess(s('사사사'), s('기숙사')), ['absent', 'absent', 'right']);
});

test('keyboard letters are marked hit or miss', () => {
  const k = keyStates([s('바나나')], s('바다'));
  assert.equal(k['ㅂ'], 'hit');
  assert.equal(k['ㅏ'], 'hit');
  assert.equal(k['ㄴ'], 'miss');
});
