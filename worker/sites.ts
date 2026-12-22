// One Durable Object per person, found by their GitHub id. It holds the sites they saved and what they ticked off, and nothing else
// (docs/adr/0001). Only this Worker can reach it, and only after it has checked the session.
export const MAX_SITES = 20;

export interface Site { id: string; site: string; created: number; plan: string; done: string[] }
type Row = Omit<Site, 'done'> & { done: string };
interface Storage { sql: { exec(query: string, ...args: (string | number)[]): { toArray(): unknown[] } }; deleteAll(): Promise<void> }

const read = (r: Row): Site => ({ ...r, done: JSON.parse(r.done) as string[] });

export class Sites {
  private readonly storage: Storage;
  constructor(state: { storage: Storage }) { this.storage = state.storage; }

  private rows(query: string, ...args: (string | number)[]) { return this.storage.sql.exec(query, ...args).toArray() as Row[]; }

  async fetch(req: Request): Promise<Response> {
    // Not in the constructor: deleting everything also drops the table, and the same object may be used again.
    this.rows("CREATE TABLE IF NOT EXISTS sites (id TEXT PRIMARY KEY, site TEXT NOT NULL UNIQUE, created INTEGER NOT NULL, plan TEXT NOT NULL DEFAULT '', done TEXT NOT NULL DEFAULT '[]')");
    const id = new URL(req.url).pathname.slice(1);
    if (req.method === 'GET') return Response.json({ sites: this.rows('SELECT * FROM sites ORDER BY created DESC, id').map(read) });
    if (req.method === 'DELETE') {
      if (id) this.rows('DELETE FROM sites WHERE id = ?', id);
      else await this.storage.deleteAll();
      return Response.json({ ok: true });
    }
    if (req.method === 'PATCH') {
      const old = this.rows('SELECT * FROM sites WHERE id = ?', id)[0];
      if (!old) return Response.json({ error: 'This site is not in your list.' }, { status: 404 });
      const change = await req.json() as { plan?: string; done?: string[] };
      const plan = change.plan ?? old.plan;
      // The ticks belong to one plan. A new plan starts with none.
      const done = JSON.stringify(change.done ?? (plan === old.plan ? JSON.parse(old.done) : []));
      this.rows('UPDATE sites SET plan = ?, done = ? WHERE id = ?', plan, done, id);
      return Response.json({ site: read({ ...old, plan, done }) });
    }
    const s = await req.json() as Site;
    const same = this.rows('SELECT * FROM sites WHERE site = ?', s.site)[0];
    if (same) return Response.json({ site: read(same) });
    if (this.rows('SELECT id FROM sites').length >= MAX_SITES) return Response.json({ error: `You can keep ${MAX_SITES} sites. Remove one first.` }, { status: 409 });
    this.rows('INSERT INTO sites (id, site, created, plan) VALUES (?, ?, ?, ?)', s.id, s.site, s.created, s.plan);
    return Response.json({ site: { ...s, done: [] } }, { status: 201 });
  }
}
