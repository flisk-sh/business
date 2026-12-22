import { useCallback, useEffect, useState } from 'react';
import { CallError, wordsOf } from '../kit/session.tsx';
import { makePlan, readPlan, type Plan } from './api.ts';

/** The plan with this id, and a way to make one. `onMade` gets the id of a new plan. */
export function usePlan(site: string, id: string, onMade: (id: string) => void | Promise<void>) {
  const [plan, setPlan] = useState<{ id: string; plan: Plan } | null>(null);
  const [state, setState] = useState<{ busy: '' | 'reading' | 'making'; error: string; isGone: boolean }>({ busy: '', error: '', isGone: false });
  const have = plan?.id === id && plan ? plan.plan : null;
  const read = useCallback(async () => {
    setState({ busy: 'reading', error: '', isGone: false });
    try { setPlan({ id, plan: (await readPlan(id)).plan }); setState({ busy: '', error: '', isGone: false }); }
    catch (e) { setState({ busy: '', error: wordsOf(e), isGone: e instanceof CallError && e.status === 404 }); }
  }, [id]);
  useEffect(() => { if (id && plan?.id !== id) void read(); }, [id, plan?.id, read]);
  const make = useCallback(async () => {
    setState({ busy: 'making', error: '', isGone: false });
    try {
      const made = await makePlan(site);
      const newId = made.id ?? '';
      setPlan({ id: newId, plan: made.plan });
      setState({ busy: '', error: '', isGone: false });
      await onMade(newId);
    } catch (e) { setState({ busy: '', error: wordsOf(e), isGone: false }); }
  }, [site, onMade]);
  return { plan: have, ...state, read, make };
}
