// What `bun run dev` gives the Worker instead of the live bindings. The check is the real public one. Grow is a stand-in that
// answers with its real example, so trying things here uses none of its plans for the day. Sites are kept in memory.
import { Sites } from '../worker/sites.ts';

const objects = new Map<unknown, Promise<Sites>>();
async function list() {
  const { Database } = await import('bun:sqlite');
  let db = new Database(':memory:');
  const exec = (q: string, ...a: (string | number)[]) => { const rows = db.query(q).all(...a); return { toArray: () => rows }; };
  return new Sites({ storage: { sql: { exec }, deleteAll: async () => { db = new Database(':memory:'); } } });
}
export const SITES = {
  idFromName: (n: string) => n,
  get(name: unknown) {
    if (!objects.has(name)) objects.set(name, list());
    return { fetch: async (u: string, init?: RequestInit) => (await objects.get(name)!).fetch(new Request(u, init)) };
  },
};
const PLATFORM = { fetch: (req: Request) => fetch(req.url, { headers: { 'user-agent': 'flisk-business' } }) };
const GROW = {
  async fetch(req: Request) {
    const res = await fetch('https://grow.flisk.si/api/plan/example');
    const answer = await res.json() as object;
    if (req.method === 'POST') await new Promise((r) => { setTimeout(r, 1500); });
    return Response.json({ ...answer, id: '0123456789ab' });
  },
};
export const devEnv = () => ({ SITES, PLATFORM, GROW });
