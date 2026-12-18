import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connectHint, correctPrefix, createConnect, isSolved } from '../connect.ts';
import { seededRng } from '../puzzle.ts';
import { WORDS } from '../../data/content.ts';

const pool = WORDS.flatMap((w) => Array.from(w.korean));

test('multi-syllable words use syllable blocks plus decoys', () => {
  const p = createConnect('한국어', pool, seededRng(3));
  assert.equal(p.unit, 'syllables');
  assert.deepEqual(p.target, ['한', '국', '어']);
  assert.equal(p.items.length, 5);
  for (const s of p.target) assert.ok(p.items.some((i) => i.label === s));
});

test('one-syllable words use letters', () => {
  const p = createConnect('물', pool, seededRng(3));
  assert.equal(p.unit, 'letters');
  assert.deepEqual(p.target, ['ㅁ', 'ㅜ', 'ㄹ']);
});

test('repeated syllables get their own tiles (천천히)', () => {
  const p = createConnect('천천히', pool, seededRng(1));
  assert.equal(p.items.filter((i) => i.label === '천').length, 2);
});

test('following hints always solves every word', () => {
  for (const w of WORDS) {
    const p = createConnect(w.korean, pool, seededRng(7));
    const picked: string[] = [];
    while (picked.length < p.target.length) {
      const h = connectHint(p, picked);
      assert.ok(h, `${w.korean}: no hint`);
      picked.push(h.id);
    }
    const labels = picked.map((id) => p.items.find((i) => i.id === id)!.label);
    assert.ok(isSolved(labels, p.target), w.korean);
  }
});

test('a wrong path is not solved and gives no hint until cleared', () => {
  const p = createConnect('사랑', pool, seededRng(2));
  const wrong = p.items.find((i) => i.label === '랑')!;
  assert.equal(connectHint(p, [wrong.id]), null);
  assert.equal(correctPrefix(['랑', '사'], p.target), 0);
  assert.equal(isSolved(['랑', '사'], p.target), false);
});

test('syllable blocks show how they sound', async () => {
  const { romanizeSyllable } = await import('../hangul.ts');
  assert.equal(romanizeSyllable('한'), 'han');
  assert.equal(romanizeSyllable('글'), 'geul');
  assert.equal(romanizeSyllable('국'), 'guk');
  assert.equal(romanizeSyllable('어'), 'eo');
  assert.equal(romanizeSyllable('맛'), 'mat');
  const p = createConnect('맛있어요', pool, seededRng(4), 'ma-si-sseo-yo');
  assert.equal(p.items.find((i) => i.label === '맛')!.sound, 'ma', 'sound in this word');
  for (const i of p.items) assert.ok(i.sound, `${i.label} has a sound`);
});
