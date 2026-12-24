// A Flisk service that does not answer Business is reported to Flisk Traces (flisk-sh/connectors ADR 0149).
import { expect, spyOn, test } from 'bun:test';
import worker from '../worker/index.ts';
import type { Env } from '../worker/index.ts';

test('the row has the real error and no site', async () => {
  const rows: Record<string, unknown>[] = [], work: Promise<unknown>[] = [];
  const env = { PUBLIC_ORIGIN: 'https://business.flisk.si', PLATFORM: { fetch: async () => { throw new TypeError('no answer for https://jane.example/'); } }, TRACES: { report: async (r: Record<string, unknown>) => { rows.push(r); return { ok: true }; } } } as unknown as Env;
  const quiet = spyOn(console, 'error').mockImplementation(() => {});
  const res = await worker.fetch(new Request('https://business.flisk.si/api/check?site=jane.example'), env, { waitUntil: (p) => { work.push(p); } });
  await Promise.all(work);
  quiet.mockRestore();
  expect(res.status).toBe(502);
  expect(rows).toHaveLength(1);
  expect(rows[0]).toMatchObject({ route: '/api/check', kind: 'error', why: 'TypeError: no answer for [address]', status: 502 });
});
