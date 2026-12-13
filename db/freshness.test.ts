import test from 'node:test';
import assert from 'node:assert/strict';
import { isStale, parseLastSync } from './freshness.ts';

test('null lastSync is stale', () => {
  const now = new Date('2026-12-13T12:00:00.000Z');
  assert.equal(isStale(null, now), true);
});

test('sync from less than 24h ago is fresh', () => {
  const last = new Date('2026-12-13T00:00:01.000Z');
  const now = new Date('2026-12-14T00:00:00.000Z');
  assert.equal(isStale(last, now), false);
});

test('sync from exactly 24h ago is stale', () => {
  const last = new Date('2026-12-12T12:00:00.000Z');
  const now = new Date('2026-12-13T12:00:00.000Z');
  assert.equal(isStale(last, now), true);
});

test('sync older than 24h is stale', () => {
  const last = new Date('2026-12-10T12:00:00.000Z');
  const now = new Date('2026-12-13T12:00:00.000Z');
  assert.equal(isStale(last, now), true);
});

test('lastSync in the future (clock moved backwards) is stale', () => {
  const last = new Date('2026-12-14T12:00:00.000Z');
  const now = new Date('2026-12-13T12:00:00.000Z');
  assert.equal(isStale(last, now), true);
});

test('parseLastSync handles valid ISO, null and garbage', () => {
  assert.equal(parseLastSync(null), null);
  assert.equal(parseLastSync('not-a-date'), null);
  assert.equal(
    parseLastSync('2026-12-13T12:00:00.000Z')?.toISOString(),
    '2026-12-13T12:00:00.000Z'
  );
});