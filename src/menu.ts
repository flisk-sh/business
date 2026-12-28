// The answers in the menu, next to the screens of the chosen site. Only what a service did answer: before a check has run there are none.
import type { Live, Signal } from '../kit/config.ts';
import { answers } from './answers.ts';
import type { Results, Site } from './api.ts';

export interface Checked { results: Results; busy: boolean }

/** Next to "Can people find you". */
export function foundSignal(site: string, { results, busy }: Checked): Signal | undefined {
  if (!Object.keys(results).length) return busy ? { text: 'Looking…', tone: 'quiet' } : undefined;
  const all = answers({ site, results, busy });
  const fix = all.filter((a) => a.state === 'fix').length;
  if (fix) return { text: `${fix} to fix`, tone: 'warn' };
  if (busy) return { text: 'Looking…', tone: 'quiet' };
  return all.some((a) => a.state === 'unknown') ? undefined : { text: 'Good', tone: 'good' };
}
/** Next to "Customers": what the person ticked off, or that there is no plan yet. */
export const customersSignal = ({ plan, done }: Pick<Site, 'plan' | 'done'>): Signal | undefined => (!plan ? { text: 'No plan yet', tone: 'quiet' } : done.length ? { text: `${done.length} done`, tone: 'good' } : undefined);

/** The one thing that needs the person: the site does not open. */
export function siteAlert({ id, site }: Pick<Site, 'id' | 'site'>, { results }: Checked): Live['alert'] {
  const r = results.site;
  return r?.state === 'bad' ? { title: `${site} does not open`, detail: r.message, action: 'See what we found', to: `/site/${encodeURIComponent(id)}/found` } : undefined;
}
