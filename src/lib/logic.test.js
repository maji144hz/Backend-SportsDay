import test from 'node:test';
import assert from 'node:assert/strict';
import { winnerOf } from './logic.js';

test('winnerOf sums quarters', () => {
  assert.equal(winnerOf({ home: [10, 5, 0, 0], away: [8, 6, 0, 0] }), 'home');
  assert.equal(winnerOf({ home: [1, 0, 0, 0], away: [0, 0, 3, 0] }), 'away');
  assert.equal(winnerOf({ home: [2, 2, 0, 0], away: [4, 0, 0, 0] }), 'draw');
});
