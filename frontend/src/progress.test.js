import { test } from 'node:test';
import assert from 'node:assert/strict';
import { progress } from './progress.js';

test('empty list is 0%', () => {
  assert.deepEqual(progress([]), { done: 0, pct: 0 });
});

test('counts done missions and rounds the percentage', () => {
  assert.deepEqual(progress([{ done: true }, { done: false }, { done: false }]), { done: 1, pct: 33 });
});
