import { useCallback, useEffect } from 'react';
import { CallError, wordsOf } from '../kit/session.tsx';
import { makePlan, readPlan, type Plan } from './api.ts';
import { keep } from './keep.ts';

// A plan does not change, so moving between the screens of a site asks for it once. A plan that Grow gave no id is kept by its site.
const plans = keep<Plan | null>(null);
interface Work { busy: '' | 'reading' | 'making'; error: string; isGone: boolean }
const IDLE: Work = { busy: '', error: '', isGone: false };
const works = keep<Work>(IDLE);

/** Runs one piece of work for a site at a time: a second screen shows the one that runs, and does not start its own. */
async function work(site: string, busy: 'reading' | 'making', run: () => Promise<void>) {
  if (works.get(site).busy) return;
  works.set(site, { ...IDLE, busy });
  try { await run(); works.set(site, IDLE); }
  catch (e) { works.set(site, { busy: '', error: wordsOf(e), isGone: busy === 'reading' && e instanceof CallError && e.status === 404 }); }
}

export const makeFor = (site: string, onMade: (id: string) => void | Promise<void>) => work(site, 'making', async () => {
  const { id = '', plan } = await makePlan(site);
  plans.set(id || site, plan);
  await onMade(id);
});

/** The plan with this id, and a way to make one. `onMade` gets the id of a new plan. */
export function usePlan(site: string, id: string, onMade: (id: string) => void | Promise<void>) {
  const plan = plans.use(id || site);
  const state = works.use(site);
  const read = useCallback(() => work(site, 'reading', async () => { plans.set(id, (await readPlan(id)).plan); }), [site, id]);
  useEffect(() => { if (id && !plans.get(id)) void read(); }, [id, read]);
  const make = useCallback(() => makeFor(site, onMade), [site, onMade]);
  return { plan, ...state, read, make };
}
