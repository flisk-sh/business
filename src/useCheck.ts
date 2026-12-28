import { useCallback, useEffect } from 'react';
import { wordsOf } from '../kit/session.tsx';
import { runCheck, type Results } from './api.ts';
import { keep } from './keep.ts';

// A result is good for 5 minutes, as long as the server keeps it, so moving between pages asks nothing again.
const KEEP_MS = 5 * 60_000;
interface Check { at: number; results: Results; busy: boolean; error: string }
const checks = keep<Check>({ at: 0, results: {}, busy: false, error: '' });

/** Starts the check of a site, unless it is running already or its results are still good. */
export async function startCheck(site: string, isForced = false) {
  const old = checks.get(site);
  if (old.busy || (!isForced && !old.error && Date.now() - old.at < KEEP_MS)) return;
  let results: Results = {};
  const show = (to: Partial<Check>) => checks.set(site, { at: 0, results, busy: false, error: '', ...to });
  show({ busy: true });
  try {
    await runCheck(site, (r) => { results = { ...results, [r.check]: r }; show({ busy: true }); });
    show({ at: Date.now() });
  } catch (e) { show({ error: wordsOf(e) }); }
}

/** What a check already said, for the menu. It starts none. */
export const useChecked = (site: string) => checks.use(site);

/** The live check of a site. `results` fills in as each answer arrives. */
export function useCheck(site: string) {
  const { at, results, busy, error } = checks.use(site);
  useEffect(() => { if (site) void startCheck(site); }, [site]);
  const again = useCallback(() => { void startCheck(site, true); }, [site]);
  // Before the first answer it is about to start, so it already counts as busy.
  return { results, busy: busy || Boolean(site && !at && !error), error, again };
}
