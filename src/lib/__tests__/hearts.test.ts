import assert from 'node:assert/strict';
import { test } from 'node:test';
import { loseHeart, MAX_HEARTS } from '../hearts.ts';

test('a level allows MAX_HEARTS mistakes and hearts never go below zero', () => {
  let hearts = MAX_HEARTS;
  for (let i = 0; i < MAX_HEARTS; i++) {
    assert.ok(hearts > 0);
    hearts = loseHeart(hearts);
  }
  assert.equal(hearts, 0);
  assert.equal(loseHeart(hearts), 0);
});
