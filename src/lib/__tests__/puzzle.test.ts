import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPuzzle, currentPreview, expectedJamo, hintTile, isPerfect, pickTile, seededRng, type PuzzleState } from '../puzzle.ts';

/** Plays the puzzle by always tapping the hinted (correct) tile. */
function solve(state: PuzzleState, rng = seededRng(7)) {
  const results: string[] = [];
  let s = state;
  while (!s.done) {
    const t = hintTile(s)!;
    const r = pickTile(s, t.id, rng);
    s = r.state;
    results.push(r.result);
  }
  return { state: s, results };
}

test('builds 한글 from ㅎ+ㅏ+ㄴ and ㄱ+ㅡ+ㄹ', () => {
  const rng = seededRng(42);
  let s = createPuzzle('한글', rng);
  assert.deepEqual(s.blocks, [
    ['ㅎ', 'ㅏ', 'ㄴ'],
    ['ㄱ', 'ㅡ', 'ㄹ'],
  ]);
  assert.equal(expectedJamo(s), 'ㅎ');
  const tap = (jamo: string) => {
    const t = s.tiles.find((x) => x.jamo === jamo && !s.picked.includes(x.id))!;
    const r = pickTile(s, t.id, rng);
    s = r.state;
    return r.result;
  };
  assert.equal(tap('ㅎ'), 'correct');
  assert.equal(currentPreview(s), 'ㅎ');
  assert.equal(tap('ㅏ'), 'correct');
  assert.equal(currentPreview(s), '하');
  assert.equal(tap('ㄴ'), 'block-complete');
  assert.deepEqual(s.built, ['한']);
  assert.equal(tap('ㄱ'), 'correct');
  assert.equal(tap('ㅡ'), 'correct');
  assert.equal(tap('ㄹ'), 'word-complete');
  assert.equal(s.built.join(''), '한글');
  assert.equal(s.done, true);
  assert.equal(isPerfect(s), true);
});

test('wrong letters count as mistakes and do not advance', () => {
  const rng = seededRng(1);
  const s = createPuzzle('물', rng);
  const wrong = s.tiles.find((t) => t.jamo !== 'ㅁ')!;
  const r = pickTile(s, wrong.id, rng);
  assert.equal(r.result, 'wrong');
  assert.equal(r.state.mistakes, 1);
  assert.equal(r.state.picked.length, 0);
  assert.equal(isPerfect(r.state), false);
});

test('each wheel holds the block letters plus decoys, never decoys equal to block letters', () => {
  for (const word of ['아이', '안녕하세요', '괜찮아요', '교통카드', '응급실', '역']) {
    const s = createPuzzle(word, seededRng(3));
    const letters = s.blocks[0];
    const wheel = s.tiles.map((t) => t.jamo);
    for (const l of letters) assert.ok(wheel.includes(l), `${word}: wheel missing ${l}`);
    assert.ok(wheel.length >= letters.length + 1, `${word}: expected decoys`);
    const decoys = wheel.filter((j) => !letters.includes(j));
    assert.equal(decoys.length, wheel.length - letters.length);
  }
});

test('solving produces the exact word for multi-block words', () => {
  for (const word of ['안녕하세요', '감사합니다', '괜찮아요', '아르바이트']) {
    const { state } = solve(createPuzzle(word, seededRng(9)));
    assert.equal(state.built.join(''), word);
  }
});

test('tapping an already used tile is ignored', () => {
  const rng = seededRng(5);
  let s = createPuzzle('한글', rng);
  const t = hintTile(s)!;
  s = pickTile(s, t.id, rng).state;
  assert.equal(pickTile(s, t.id, rng).result, 'ignored');
});
