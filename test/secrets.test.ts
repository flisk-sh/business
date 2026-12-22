import { expect, test } from 'bun:test';
import { plan } from '../kit/server/worker-secrets.ts';

test('a deploy makes the session secret once and never replaces it, because that would sign everyone out', () => {
  expect(plan([], () => 'random')).toEqual([['SESSION_SECRET', 'random']]);
  expect(plan(['OTHER', 'SESSION_SECRET'])).toEqual([]);
  expect(plan([])[0]?.[1]).toHaveLength(64);
});
