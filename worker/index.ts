// business.flisk.si. The kit does sign-in and the checks around the API. This adds a person's sites, and passes two questions on:
// "how is this site" to Flisk Platform and "who could buy this" to Grow (docs/adr/0001).
import { createWorker, fail, json, type ApiCall, type OpenCall, type PortalEnv } from '../kit/server/portal.ts';
import { failed } from '../kit/server/trace.js';
import { mcp } from './mcp.ts';
import { isPlanId, readSite } from '../src/address.ts';

export { Sites } from './sites.ts';

interface Service { fetch(req: Request): Promise<Response> }
export interface Env extends PortalEnv {
  SITES: { idFromName(name: string): unknown; get(id: unknown): { fetch(url: string, init?: RequestInit): Promise<Response> } };
  PLATFORM: Service; GROW: Service;
}

const MAX_BODY = 4096;
async function readBody(req: Request): Promise<Record<string, unknown> | null> {
  if (Number(req.headers.get('content-length') || 0) > MAX_BODY) return null;
  const text = await req.text();
  if (text.length > MAX_BODY) return null;
  try {
    const body: unknown = JSON.parse(text);
    return body && typeof body === 'object' ? body as Record<string, unknown> : null;
  } catch { return null; }
}

/** Asks another Flisk service. It gets the visitor's address for its own limits, and no cookie. */
async function ask(service: Service, name: string, url: string, req: Request, body?: unknown) {
  const ip = req.headers.get('cf-connecting-ip');
  try {
    const res = await service.fetch(new Request(url, {
      method: body ? 'POST' : 'GET', body: body ? JSON.stringify(body) : undefined,
      headers: { 'user-agent': 'flisk-business', ...(body ? { 'content-type': 'application/json' } : {}), ...(ip && { 'cf-connecting-ip': ip }) },
    }));
    return new Response(res.body, { status: res.status, headers: { 'content-type': res.headers.get('content-type') ?? 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' } });
  } catch (e) {
    console.error('service failed', name, e instanceof Error ? e.name : 'unknown');
    failed(req, e);
    return fail(502, `${name} did not answer. Try again in a minute.`);
  }
}

async function open({ req, env, url }: OpenCall<Env>) {
  const { pathname } = url;
  const reading = req.method === 'GET';
  if (pathname === '/api/check' && reading) {
    const site = readSite(url.searchParams.get('site'));
    return site ? ask(env.PLATFORM, 'The check', `https://platform.flisk.si/api/check?${new URLSearchParams({ site })}`, req) : fail(400, 'That does not look like a website address.');
  }
  if (pathname === '/api/plan' && req.method === 'POST') {
    const site = readSite((await readBody(req))?.site as string | undefined);
    return site ? ask(env.GROW, 'Grow', 'https://grow.flisk.si/api/plan', req, { url: `https://${site}` }) : fail(400, 'That does not look like a website address.');
  }
  const id = pathname.startsWith('/api/plan/') ? pathname.slice('/api/plan/'.length) : '';
  if (reading && (isPlanId(id) || id === 'example')) return ask(env.GROW, 'Grow', `https://grow.flisk.si/api/plan/${id}`, req);
  return null;
}

const listOf = (env: Env, user: { id: number }) => env.SITES.get(env.SITES.idFromName(`github:${user.id}`));
const isTicks = (v: unknown): v is string[] => Array.isArray(v) && v.length <= 60 && v.every((t) => typeof t === 'string' && /^[a-z]+:\d{1,2}$/.test(t));

async function sites({ req, env, user, now, url }: ApiCall<Env>) {
  const id = url.pathname.slice('/api/sites/'.length);
  const list = listOf(env, user);
  const pass = async (path: string, init?: RequestInit) => { const res = await list.fetch(`https://sites/${path}`, init); return json(await res.json(), res.status); };
  if (req.method === 'GET' && !id) return pass('');
  if (id && !/^[a-f0-9-]{36}$/.test(id)) return fail(404, 'Not found.');
  if (req.method === 'DELETE' && id) return pass(id, { method: 'DELETE' });
  if (!(req.method === 'PATCH' && id) && !(req.method === 'POST' && !id)) return fail(405, 'Method not allowed.');
  const body = await readBody(req);
  if (!body) return fail(400, 'Send JSON.');
  if (body.plan !== undefined && !isPlanId(body.plan)) return fail(400, 'That is not a plan.');
  if (id) {
    if (body.done !== undefined && !isTicks(body.done)) return fail(400, 'That is not a list of ticks.');
    return pass(id, { method: 'PATCH', body: JSON.stringify({ plan: body.plan, done: body.done }) });
  }
  const site = readSite(body.site as string | undefined);
  if (!site) return fail(400, 'That does not look like a website address.');
  return pass('', { method: 'POST', body: JSON.stringify({ id: crypto.randomUUID(), site, created: now, plan: body.plan ?? '' }) });
}

const worker = createWorker<Env>({
  slug: 'business',
  routes: ['/api/check', '/api/plan', '/api/sites'],
  open,
  async api(call): Promise<Response | null> {
    const { pathname } = call.url;
    if (pathname === '/api/me') {
      if (call.req.method !== 'DELETE') return fail(405, 'Method not allowed.');
      await listOf(call.env, call.user).fetch('https://sites/', { method: 'DELETE' });
      return worker.signedOut(call.env);
    }
    return pathname === '/api/sites' || pathname.startsWith('/api/sites/') ? sites(call) : null;
  },
});
export const { handle } = worker;
// /mcp is for programs, so it sits before the kit, which answers only our own pages.
export default {
  fetch: (req: Request, env: Env, ctx?: Parameters<typeof worker.fetch>[2]) => (new URL(req.url).pathname === '/mcp' ? mcp(req, env) : worker.fetch(req, env, ctx)),
};
