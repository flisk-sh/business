// What Flisk Business adds to the kit: the questions it passes on, a person's sites, and the words an owner reads.
import { expect, test } from 'bun:test';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { findScreen } from '../kit/config.ts';
import { fliskSession } from '../kit/server/flisk-session.js';
import { SignIn } from '../kit/states.tsx';
import portal from '../portal.config.tsx';
import { SITES } from '../scripts/dev-env.ts';
import { isPlanId, readSite } from '../src/address.ts';
import { answers, summary } from '../src/answers.ts';
import type { Plan, Results } from '../src/api.ts';
import { siteScreens } from '../src/site-screens.ts';
import { nextEmail, toggle } from '../src/steps.ts';
import { startCheck } from '../src/useCheck.ts';
import { makeFor } from '../src/usePlan.ts';
import { handle, type Env } from '../worker/index.ts';
import { MAX_SITES } from '../worker/sites.ts';

const ORIGIN = 'https://business.flisk.si';
const PLAN = '0123456789ab';
const seen: Request[] = [];
const service = (body: unknown, status = 200) => ({ async fetch(req: Request) { seen.push(req); return Response.json(body, { status }); } });
const env = { PUBLIC_ORIGIN: ORIGIN, LOGIN_ORIGIN: 'https://login.flisk.si', LOGIN_PUBLIC_KEY: '', SESSION_SECRET: 'test-only', SITES, PLATFORM: service({ check: 'site' }), GROW: service({ id: PLAN }) } as Env;
const ask = (path: string, init: RequestInit = {}, over: Partial<Env> = {}) => handle(new Request(ORIGIN + path, init), { ...env, ...over });
const auth = fliskSession({ slug: 'business' });
const as = async (id: number) => ({ cookie: (await auth.cookie(env, { login: 'ana', id })).split(';')[0] ?? '', origin: ORIGIN, 'x-flisk-account': String(id) });
const send = async (id: number, method: string, path: string, body?: unknown) => ask(path, { method, headers: await as(id), body: body === undefined ? undefined : JSON.stringify(body) });
const sitesOf = async (id: number) => (await (await ask('/api/sites', { headers: await as(id) })).json() as { sites: { id: string; site: string; plan: string; done: string[] }[] }).sites;

test('a website is read the way people type it', () => {
  expect(readSite(' https://Example.com/shop/ ')).toBe('example.com/shop');
  for (const bad of ['', 'bakery', 'localhost', '127.0.0.1', 'http://a.com:8080', 'https://me@a.com', 'ftp://a.com', null]) expect(readSite(bad)).toBeNull();
  expect(isPlanId(PLAN)).toBe(true);
  expect(isPlanId('../example')).toBe(false);
});

test('the check goes to Platform with the visitor address and without a cookie', async () => {
  const res = await ask('/api/check?site=a.com', { headers: { 'cf-connecting-ip': '9.9.9.9', cookie: 'x=1' } });
  expect(await res.json()).toEqual({ check: 'site' });
  const req = seen.at(-1)!;
  expect(req.url).toBe('https://platform.flisk.si/api/check?site=a.com');
  expect(req.headers.get('cf-connecting-ip')).toBe('9.9.9.9');
  expect(req.headers.get('cookie')).toBeNull();
  expect((await ask('/api/check?site=bakery')).status).toBe(400);
});

test('a plan is made by Grow, only from our own page', async () => {
  const make = (origin: string) => ask('/api/plan', { method: 'POST', headers: { origin }, body: JSON.stringify({ site: 'a.com' }) });
  expect((await make('https://evil.example')).status).toBe(403);
  expect(await (await make(ORIGIN)).json()).toEqual({ id: PLAN });
  expect(await seen.at(-1)!.json()).toEqual({ url: 'https://a.com' });
  await ask(`/api/plan/${PLAN}`);
  expect(seen.at(-1)!.url).toBe(`https://grow.flisk.si/api/plan/${PLAN}`);
  expect((await ask('/api/plan/nope')).status).toBe(401);
});

test('Grow saying "enough for today" reaches the person, and a service that is down does too', async () => {
  const words = { error: 'Come back tomorrow.' };
  const busy = await ask(`/api/plan/${PLAN}`, {}, { GROW: service(words, 429) });
  expect([busy.status, await busy.json()]).toEqual([429, words]);
  const down = { fetch: () => Promise.reject(new Error('down')) };
  expect((await ask('/api/check?site=a.com', {}, { PLATFORM: down })).status).toBe(502);
});

test('sites: save, plan, tick, remove; another person sees none of it', async () => {
  expect((await ask('/api/sites')).status).toBe(401);
  const made = await (await send(1, 'POST', '/api/sites', { site: 'A.com/', plan: PLAN })).json() as { site: { id: string } };
  expect((await send(1, 'POST', '/api/sites', { site: 'a.com' })).status).toBe(200);
  await send(1, 'PATCH', `/api/sites/${made.site.id}`, { done: ['email:0'] });
  expect(await sitesOf(1)).toMatchObject([{ site: 'a.com', plan: PLAN, done: ['email:0'] }]);
  expect(await sitesOf(2)).toEqual([]);
  expect((await send(2, 'PATCH', `/api/sites/${made.site.id}`, { done: [] })).status).toBe(404);
  // A new plan starts with nothing ticked.
  await send(1, 'PATCH', `/api/sites/${made.site.id}`, { plan: 'ffffffffffff' });
  expect(await sitesOf(1)).toMatchObject([{ plan: 'ffffffffffff', done: [] }]);
  for (const bad of [{ plan: 'x' }, { done: ['<b>'] }, { done: 'email:0' }]) expect((await send(1, 'PATCH', `/api/sites/${made.site.id}`, bad)).status).toBe(400);
  await send(1, 'DELETE', `/api/sites/${made.site.id}`);
  expect(await sitesOf(1)).toEqual([]);
});

test('there is a limit, and "Delete my data" removes everything and signs out', async () => {
  for (let i = 0; i < MAX_SITES; i++) await send(3, 'POST', '/api/sites', { site: `s${i}.com` });
  expect((await send(3, 'POST', '/api/sites', { site: 'more.com' })).status).toBe(409);
  expect((await send(3, 'POST', '/api/sites', { site: 'x'.repeat(5000) })).status).toBe(400);
  const gone = await send(3, 'DELETE', '/api/me');
  expect(gone.headers.get('set-cookie')).toContain('Max-Age=0');
  expect(await sitesOf(3)).toEqual([]);
});

const by = (results: Results, busy = false) => Object.fromEntries(answers({ site: 'a.com', results, busy }).map((a) => [a.id, a]));
test('an answer comes only from a check that ran', () => {
  for (const a of Object.values(by({}))) expect(a.state).toBe('unknown');
  for (const a of Object.values(by({}, true))) expect(a.state).toBe('wait');
  const seenNow = by({ site: { check: 'site', state: 'ok', analytics: { found: false } }, citable: { check: 'citable', state: 'ok', score: 40, fixes: ['Add a title'] }, preview: { check: 'preview', state: 'ok', score: 95, fixes: [] }, mail: { check: 'mail', state: 'ok', none: true } });
  expect(seenNow.visitors).toMatchObject({ state: 'none', word: 'Not counted' });
  expect(seenNow.citable).toMatchObject({ state: 'fix', word: '40 of 100' });
  expect(seenNow.citable?.text).toContain('First: Add a title.');
  expect(seenNow.preview?.state).toBe('good');
  expect(seenNow.mail?.link).toBeUndefined();
  expect(by({ site: { check: 'site', state: 'bad' } }).visitors?.state).toBe('unknown');
});
test('the line under the name does not promise what it did not see', () => {
  const ok = { check: 'x', state: 'ok', score: 90 };
  expect(summary({ site: 'a.com', results: {}, busy: true })).toBe('Looking at your site…');
  expect(summary({ site: 'a.com', results: {}, busy: false })).toContain('could not check');
  expect(summary({ site: 'a.com', results: { site: { check: 'site', state: 'ok' }, citable: { ...ok, score: 10 }, preview: ok, mail: ok }, busy: false })).toBe('1 thing to fix.');
});

test('today is the first person not written to', () => {
  const plan = { emails: [{ to: 'a' }, { to: 'b' }] } as Plan;
  expect(nextEmail(plan, [])?.email.to).toBe('a');
  expect(nextEmail(plan, toggle([], 'email:0'))?.email.to).toBe('b');
  expect(nextEmail(plan, ['email:0', 'email:1'])).toBeNull();
  expect(toggle(['email:0'], 'email:0')).toEqual([]);
});

test('every screen of a site opens at its address for signed-in people, and each has an address to choose a site', () => {
  for (const item of siteScreens.menu('ab12')) {
    const found = findScreen(portal.screens, item.to ?? '');
    expect([found?.params, found?.screen.needsSignIn]).toEqual([{ id: 'ab12' }, true]);
  }
  const paths = siteScreens.screens.map((s) => findScreen(portal.screens, siteScreens.path('x', s.part))?.screen.path);
  expect(new Set(paths).size).toBe(siteScreens.screens.length);
  for (const { part } of siteScreens.screens) if (part) expect(findScreen(portal.screens, `/${part}`)?.screen.needsSignIn).toBe(true);
});

test('a visitor sees the screens in the menu before choosing a site', () => {
  const words = { label: 'Your site', placeholder: 'Choose a site' };
  for (const none of [null, []]) expect(siteScreens.live(none, '/', words).first?.[0]?.items.map((i) => i.to)).toEqual(['/customers', '/found']);
});

test('a check or a plan that runs is joined by the next screen, not started again', async () => {
  const asked: string[] = [];
  const real = globalThis.fetch;
  globalThis.fetch = (async (url: string | URL | Request) => {
    asked.push(String(url));
    await Bun.sleep(5);
    return String(url).startsWith('/api/check') ? new Response('{"check":"site"}\n') : Response.json({ id: PLAN, plan: { customers: [], emails: [], places: [] } });
  }) as typeof fetch;
  try {
    await Promise.all([startCheck('a.com'), startCheck('a.com')]);
    await startCheck('a.com');
    const made: string[] = [];
    const onMade = (id: string) => { made.push(id); };
    await Promise.all([makeFor('a.com', onMade), makeFor('a.com', onMade)]);
    expect(asked).toEqual(['/api/check?site=a.com', '/api/plan']);
    expect(made).toEqual([PLAN]);
    await startCheck('a.com', true);
    expect(asked).toHaveLength(3);
  } finally { globalThis.fetch = real; }
});

test('a signed-out person who opens a screen of a site reads which screen it is', () => {
  const screen = findScreen(portal.screens, '/customers')?.screen;
  Object.assign(globalThis, { location: new URL('https://business.flisk.si/') }); // the button comes back to the open address
  const html = renderToStaticMarkup(createElement(SignIn, { name: portal.name, title: screen?.title ?? '', icon: portal.icon }));
  Reflect.deleteProperty(globalThis, 'location');
  expect(html).toMatch(/<h1[^>]*>Customers<\/h1>.*Sign in to Flisk Business to open this page/);
});
