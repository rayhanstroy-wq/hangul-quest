import { test } from 'node:test';
import assert from 'node:assert/strict';
import { composeKeys, keysForWord } from '../ime.ts';
import { WORDS } from '../../data/content.ts';

const k = (s: string) => Array.from(s);

test('types like a Korean keyboard', () => {
  assert.equal(composeKeys(k('ㅎㅏㄴㄱㅡㄹ')), '한글');
  assert.equal(composeKeys(k('ㄱㅗㅏㅈㅔ')), '과제');
  assert.equal(composeKeys(k('ㄱㅏㅁㅅㅏ')), '감사');
  assert.equal(composeKeys(k('ㄱㅜㅔㄴㅊㅏㄴㅎㅇㅏㅇㅛ')), '궨찮아요');
  assert.equal(composeKeys(k('ㄱㅗㅐㄴㅊㅏㄴㅎㅇㅏㅇㅛ')), '괜찮아요');
  assert.equal(composeKeys(k('ㄷㅏㄹㄱ')), '닭');
  assert.equal(composeKeys(k('ㄷㅏㄹㄱㅇㅣ')), '닭이');
  assert.equal(composeKeys(k('ㄷㅏㄹㄱㅣ')), '달기', 'split compound final before a vowel');
});

test('partial input shows lone letters', () => {
  assert.equal(composeKeys([]), '');
  assert.equal(composeKeys(k('ㅎ')), 'ㅎ');
  assert.equal(composeKeys(k('ㅎㅏ')), '하');
  assert.equal(composeKeys(k('ㅎㄱ')), 'ㅎㄱ');
  assert.equal(composeKeys(k('ㅏ')), 'ㅏ');
  assert.equal(composeKeys(k('ㅏㅏ')), 'ㅏㅏ');
  assert.equal(composeKeys(k('ㄸㄸ')), 'ㄸㄸ');
  assert.equal(composeKeys(k('ㅏㄸ')), 'ㅏㄸ');
});

test('ㄸ cannot be a bottom letter', () => {
  assert.equal(composeKeys(k('ㄱㅏㄸㅏ')), '가따');
});

test('every vocabulary word can be typed key by key', () => {
  for (const w of WORDS) {
    assert.equal(composeKeys(keysForWord(w.korean)), w.korean, w.korean);
  }
});
