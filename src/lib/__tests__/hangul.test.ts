import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composeSyllable, decomposeSyllable, previewSyllable, wordToJamo, syllableToJamo, isVowel, jamoSound } from '../hangul.ts';

test('composes the example from the brief: ㅎ+ㅏ+ㄴ = 한, ㄱ+ㅡ+ㄹ = 글', () => {
  assert.equal(composeSyllable('ㅎ', 'ㅏ', 'ㄴ'), '한');
  assert.equal(composeSyllable('ㄱ', 'ㅡ', 'ㄹ'), '글');
  assert.equal((composeSyllable('ㅎ', 'ㅏ', 'ㄴ') ?? '') + (composeSyllable('ㄱ', 'ㅡ', 'ㄹ') ?? ''), '한글');
});

test('composes open syllables and edge blocks', () => {
  assert.equal(composeSyllable('ㅎ', 'ㅏ'), '하');
  assert.equal(composeSyllable('ㄱ', 'ㅏ'), '가'); // first block
  assert.equal(composeSyllable('ㅎ', 'ㅣ', 'ㅎ'), '힣'); // last block
  assert.equal(composeSyllable('ㅇ', 'ㅘ', 'ㄴ'), '완');
  assert.equal(composeSyllable('ㄲ', 'ㅗ', 'ㅊ'), '꽃');
});

test('rejects invalid letter combos', () => {
  assert.equal(composeSyllable('ㅏ', 'ㅎ'), null);
  assert.equal(composeSyllable('ㄳ', 'ㅏ'), null); // ㄳ cannot start a block
  assert.equal(composeSyllable('ㄱ', 'ㅏ', 'ㄸ'), null); // ㄸ cannot end a block
});

test('decomposes blocks', () => {
  assert.deepEqual(decomposeSyllable('한'), { initial: 'ㅎ', vowel: 'ㅏ', final: 'ㄴ' });
  assert.deepEqual(syllableToJamo('요'), ['ㅇ', 'ㅛ']);
  assert.equal(decomposeSyllable('A'), null);
});

test('round-trips every one of the 11,172 syllables', () => {
  for (let c = 0xac00; c <= 0xd7a3; c++) {
    const s = String.fromCharCode(c);
    const p = decomposeSyllable(s)!;
    assert.equal(composeSyllable(p.initial, p.vowel, p.final), s);
  }
});

test('splits words, ignoring spaces and punctuation', () => {
  assert.deepEqual(wordToJamo('한글'), [
    ['ㅎ', 'ㅏ', 'ㄴ'],
    ['ㄱ', 'ㅡ', 'ㄹ'],
  ]);
  assert.deepEqual(wordToJamo('안녕하세요!'), [
    ['ㅇ', 'ㅏ', 'ㄴ'],
    ['ㄴ', 'ㅕ', 'ㅇ'],
    ['ㅎ', 'ㅏ'],
    ['ㅅ', 'ㅔ'],
    ['ㅇ', 'ㅛ'],
  ]);
});

test('live preview while picking letters', () => {
  assert.equal(previewSyllable([]), '');
  assert.equal(previewSyllable(['ㅎ']), 'ㅎ');
  assert.equal(previewSyllable(['ㅎ', 'ㅏ']), '하');
  assert.equal(previewSyllable(['ㅎ', 'ㅏ', 'ㄴ']), '한');
  assert.equal(previewSyllable(['ㅏ', 'ㅎ']), 'ㅏㅎ');
});

test('letter helpers', () => {
  assert.equal(isVowel('ㅏ'), true);
  assert.equal(isVowel('ㄱ'), false);
  assert.equal(jamoSound('ㅇ', 'initial'), 'silent');
  assert.equal(jamoSound('ㅇ', 'final'), 'ng');
});
