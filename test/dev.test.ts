// `bun run dev` with the real Worker code and the sign-in that stands in for login.flisk.si.
import { afterAll, beforeAll, expect, test } from 'bun:test';
import { createServer, type RequestListener } from 'node:http';
import type { AddressInfo } from 'node:net';
import type { Plugin } from 'vite';
import { createWorker } from '../kit/server/portal.ts';
import { portalVite } from '../kit/vite.ts';

const PAGE = 'a page of the portal';
const server = createServer();
let origin = '';
beforeAll(async () => {
  const { handle } = createWorker({ slug: 'try' });
  const plugin = (portalVite({ handle }).plugins as Plugin[]).flat().find((p) => p.name === 'portal-worker');
  let answer: ((...a: [...Parameters<RequestListener>, () => void]) => void) | undefined;
  await (plugin?.configureServer as unknown as (s: unknown) => Promise<void>)({ middlewares: { use: (f: typeof answer) => { answer = f; } } });
  // What the stand-in does not answer is a page, as in Vite.
  server.on('request', (req, res) => answer?.(req, res, () => res.end(PAGE)));
  await new Promise<void>((done) => { server.listen(0, 'localhost', done); });
  origin = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => { server.close(); });

/** Follows the redirects as a browser does, with its cookies. */
async function open(path: string) {
  const jar = new Map<string, string>();
  const get = async (url: string) => {
    const res = await fetch(url, { redirect: 'manual', headers: { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join('; ') } });
    for (const c of res.headers.getSetCookie()) { const [, k = '', v = ''] = /^([^=]+)=([^;]*)/.exec(c) ?? []; jar.set(k, v); }
    return res;
  };
  let url = origin + path;
  let res = await get(url);
  for (let i = 0; i < 5 && res.status === 302; i++) { url = new URL(res.headers.get('location') ?? '', url).href; res = await get(url); }
  return { url, text: await res.text(), me: await (await get(`${origin}/api/me`)).json() };
}

test('a local sign-in works, and ends on the page where it began', async () => {
  const { url, text, me } = await open('/auth/start?next=%2Fdeploy');
  expect([url, text]).toEqual([`${origin}/deploy`, PAGE]);
  expect(me).toEqual({ login: 'dev', id: 1 });
});

test('switching the account signs in the second person', async () => {
  expect((await open('/auth/start?switch=1&next=%2F')).me).toEqual({ login: 'dev-two', id: 2 });
});

test('/start stays a page that a portal can have', async () => {
  expect((await open('/start')).text).toBe(PAGE);
});

test('the stand-in sends nobody to another site', async () => {
  expect((await fetch(`${origin}/dev-login/start?return=https%3A%2F%2Fevil.example%2F`, { redirect: 'manual' })).status).toBe(400);
});
