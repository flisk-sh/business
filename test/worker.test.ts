// Sign-in and the checks around the API. login.flisk.si is played by a key made here.
import { beforeAll, expect, test } from 'bun:test';
import { fliskSession, safeNext } from '../kit/server/flisk-session.js';
import { createWorker, json, type PortalEnv } from '../kit/server/portal.ts';

const ORIGIN = 'https://try.flisk.si';
const auth = fliskSession({ slug: 'try' });
const SESSION = '__Host-flisk_try';
const b64u = (b: ArrayBuffer | string) => Buffer.from(b as string).toString('base64url');
const worker = createWorker({ slug: 'try', open: ({ url, now }) => (url.pathname === '/api/time' ? json({ now }) : null), api: ({ url, user }) => (url.pathname === '/api/hello' ? json({ hello: user.login }) : null) });
let env: PortalEnv & { SESSION_SECRET: string };
let keys: CryptoKeyPair;
beforeAll(async () => {
  keys = await crypto.subtle.generateKey('Ed25519', true, ['sign', 'verify']) as CryptoKeyPair;
  env = { PUBLIC_ORIGIN: ORIGIN, LOGIN_ORIGIN: 'https://login.flisk.si', LOGIN_PUBLIC_KEY: b64u(await crypto.subtle.exportKey('raw', keys.publicKey) as ArrayBuffer), SESSION_SECRET: 'test-only' };
});
const token = async (over = {}) => {
  const payload = b64u(JSON.stringify({ aud: ORIGIN, login: 'ana', id: 7, exp: Date.now() / 1000 + 60, ...over }));
  return `${payload}.${b64u(await crypto.subtle.sign('Ed25519', keys.privateKey, Buffer.from(payload)))}`;
};
const ask = (path: string, init: RequestInit = {}) => worker.handle(new Request(ORIGIN + path, init), env);
const signedIn = async (id = 7) => (await auth.cookie(env, { login: 'ana', id })).split(';')[0] ?? '';

async function comeBack(tok: string, next = '/projects') {
  const start = await ask(`/auth/start?next=${encodeURIComponent(next)}`);
  const cookie = start.headers.getSetCookie()[0]?.split(';')[0] ?? '';
  const back = new URL(new URL(start.headers.get('location') ?? '').searchParams.get('return') ?? '');
  back.searchParams.set('flisk_token', tok);
  return { cookie, path: back.pathname + back.search };
}

test('sign in, and land on the page you came from', async () => {
  const { cookie, path } = await comeBack(await token());
  const done = await ask(path, { headers: { cookie } });
  expect(done.headers.get('location')).toBe('/projects');
  const session = done.headers.getSetCookie().find((c) => c.startsWith(`${SESSION}=`))?.split(';')[0] ?? '';
  expect(await (await ask('/api/me', { headers: { cookie: session } })).json()).toEqual({ login: 'ana', id: 7 });
});

test('a token for another site, an old one, or one from another browser does not sign in', async () => {
  for (const over of [{ aud: 'https://other.flisk.si' }, { exp: 1 }]) {
    const { cookie, path } = await comeBack(await token(over));
    expect((await ask(path, { headers: { cookie } })).headers.get('location')).toBe('/?signin=failed');
  }
  const { path } = await comeBack(await token());
  expect((await ask(path)).headers.get('location')).toBe('/?signin=failed');
});

test('a forged cookie is nobody', async () => {
  const forged = (await auth.cookie({ ...env, SESSION_SECRET: 'other secret' }, { login: 'ana', id: 7 })).split(';')[0] ?? '';
  expect(await (await ask('/api/me', { headers: { cookie: forged } })).json()).toEqual({ login: null, id: null });
});

test('the API needs a signed-in person, our own page, and the account the page was opened with', async () => {
  const cookie = await signedIn();
  expect((await ask('/api/hello')).status).toBe(401);
  expect(await (await ask('/api/hello', { headers: { cookie } })).json()).toEqual({ hello: 'ana' });
  expect((await ask('/api/hello', { method: 'POST', headers: { cookie, origin: 'https://evil.example', 'x-flisk-account': '7' } })).status).toBe(403);
  expect((await ask('/api/hello', { method: 'POST', headers: { cookie, origin: ORIGIN } })).status).toBe(409);
  expect((await ask('/api/hello', { method: 'POST', headers: { cookie, origin: ORIGIN, 'x-flisk-account': '8' } })).status).toBe(409);
  expect((await ask('/api/hello', { method: 'POST', headers: { cookie, origin: ORIGIN, 'x-flisk-account': '7' } })).status).toBe(200);
  expect((await ask('/api/other', { headers: { cookie } })).status).toBe(404);
});

test('after sign-in you never land on another site', () => {
  for (const bad of ['//evil.com', '/\\evil.com', 'https://evil.com', 'javascript:alert(1)', '', null]) expect(safeNext(bad)).toBe('/');
  expect(safeNext('/projects?x=1')).toBe('/projects?x=1');
});

test('an open path answers everyone, and still refuses a change from another site', async () => {
  const at = (init: RequestInit = {}) => worker.handle(new Request(`${ORIGIN}/api/time`, init), env, undefined, { now: 5 });
  expect(await (await at()).json()).toEqual({ now: 5 });
  expect((await at({ method: 'POST', headers: { origin: 'https://evil.example' } })).status).toBe(403);
});
