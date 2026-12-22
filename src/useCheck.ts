import { useCallback, useEffect, useState } from 'react';
import { wordsOf } from '../kit/session.tsx';
import { runCheck, type Results } from './api.ts';

// A result is good for 5 minutes, as long as the server keeps it, so moving between pages asks nothing again.
const KEEP_MS = 5 * 60_000;
const kept = new Map<string, { at: number; results: Results }>();

/** The live check of a site. `results` fills in as each answer arrives. */
export function useCheck(site: string) {
  const [round, setRound] = useState(0);
  const [state, setState] = useState<{ site: string; results: Results; busy: boolean; error: string }>({ site: '', results: {}, busy: false, error: '' });
  useEffect(() => {
    if (!site) return undefined;
    const old = kept.get(site);
    if (old && Date.now() - old.at < KEEP_MS) { setState({ site, results: old.results, busy: false, error: '' }); return undefined; }
    const stop = new AbortController();
    let results: Results = {};
    setState({ site, results, busy: true, error: '' });
    runCheck(site, (r) => { results = { ...results, [r.check]: r }; setState({ site, results, busy: true, error: '' }); }, stop.signal)
      .then(() => { kept.set(site, { at: Date.now(), results }); setState({ site, results, busy: false, error: '' }); })
      .catch((e: unknown) => { if (!stop.signal.aborted) setState({ site, results, busy: false, error: wordsOf(e) }); });
    return () => stop.abort();
  }, [site, round]);
  const again = useCallback(() => { kept.delete(site); setRound((n) => n + 1); }, [site]);
  // The first render for a new address must not show the results of the one before.
  const now = state.site === site ? state : { results: {} as Results, busy: Boolean(site), error: '' };
  return { results: now.results, busy: now.busy, error: now.error, again };
}
