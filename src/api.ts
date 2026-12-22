// Calls to this site's own API. The kit's call() adds which account the page was opened with, and fails with readable words.
import { call } from '../kit/session.tsx';
import type { Site } from '../worker/sites.ts';

export type { Site };
export interface Result { check: string; state?: string; message?: string; ms?: number; host?: string | null; analytics?: { found: boolean; domain?: string | null }; score?: number; fixes?: string[]; none?: boolean; at?: number }
export type Results = Record<string, Result>;

export interface Email { to: string; find?: string; subject: string; body: string; followup?: string }
export interface Post { where: string; title: string; body: string }
export interface Place { name: string; why: string; url: string }
/** What Grow answers (flisk-sh/grow). `generic` means its model was out of budget or failed, so the plan has blanks to fill in. */
export interface Plan { product: string; buyers: string; pitch: string; today: string; places: Place[]; emails: Email[]; posts: Post[]; listings: Place[]; generic?: boolean }
export interface PlanAnswer { id?: string; created?: number; plan: Plan }

export const listSites = () => call<{ sites: Site[] }>('/api/sites').then((b) => b.sites);
export const addSite = (site: string, plan?: string) => call<{ site: Site }>('/api/sites', { method: 'POST', body: { site, plan } }).then((b) => b.site);
export const changeSite = (id: string, change: { plan?: string; done?: string[] }) => call<{ site: Site }>(`/api/sites/${id}`, { method: 'PATCH', body: change }).then((b) => b.site);
export const removeSite = (id: string) => call(`/api/sites/${id}`, { method: 'DELETE' });
export const deleteMyData = () => call('/api/me', { method: 'DELETE' });
// The model starts some of these with a small letter, and they are used as titles.
const titled = (a: PlanAnswer): PlanAnswer => ({ ...a, plan: { ...a.plan, emails: a.plan.emails.map((e) => ({ ...e, to: e.to.charAt(0).toUpperCase() + e.to.slice(1) })) } });
export const readPlan = (id: string) => call<PlanAnswer>(`/api/plan/${id}`).then(titled);
export const makePlan = (site: string) => call<PlanAnswer>('/api/plan', { method: 'POST', body: { site } }).then(titled);

export const lookUrl = (site: string, plan?: string) => `/look?${new URLSearchParams({ site, ...(plan && { plan }) })}`;

/** The live check. onResult gets each answer as it arrives: one JSON object on each line. */
export async function runCheck(site: string, onResult: (r: Result) => void, signal: AbortSignal) {
  const res = await fetch(`/api/check?${new URLSearchParams({ site })}`, { signal });
  if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({})) as { error?: string }).error || `The check answered ${res.status}.`);
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = '';
  for (;;) {
    const { done, value } = await reader.read();
    const lines = (rest + (value ?? '')).split('\n');
    rest = done ? '' : lines.pop() ?? '';
    for (const line of lines) if (line) onResult(JSON.parse(line) as Result);
    if (done) return;
  }
}
