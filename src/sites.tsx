// A person's saved sites, shared by all screens, the menu and search.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { BuildingStorefrontIcon, TrashIcon } from '@heroicons/react/24/outline';
import { BuildingStorefrontIcon as StoreSolid } from '@heroicons/react/24/solid';
import type { Live } from '../kit/config.ts';
import { useSession, wordsOf } from '../kit/session.tsx';
import { changeSite, deleteMyData, listSites, removeSite, type Site } from './api.ts';

interface Shared {
  /** null: not read yet. */
  sites: Site[] | null;
  error: string;
  load: () => Promise<void>;
  /** Shows the change at once, and takes it back when it cannot be saved. */
  change: (id: string, to: { plan?: string; done?: string[] }) => Promise<void>;
  remove: (id: string) => Promise<void>;
  askDelete: () => void;
}
const Sites = createContext<Shared | null>(null);

export function SitesProvider({ children }: { children: ReactNode }) {
  const { who } = useSession();
  const [sites, setSites] = useState<Site[] | null>(null);
  const [error, setError] = useState('');
  const [isSure, setIsSure] = useState(false);
  const [problem, setProblem] = useState('');
  const load = useCallback(async () => {
    try { setSites(await listSites()); setError(''); } catch (e) { setSites((old) => old ?? []); setError(wordsOf(e)); }
  }, []);
  useEffect(() => { if (who) void load(); }, [who, load]);
  const change = useCallback(async (id: string, to: { plan?: string; done?: string[] }) => {
    setSites((all) => all?.map((s) => (s.id === id ? { ...s, ...to, done: to.done ?? (to.plan ? [] : s.done) } : s)) ?? null);
    try { await changeSite(id, to); } catch (e) { await load(); throw e; }
  }, [load]);
  const remove = useCallback(async (id: string) => { await removeSite(id); await load(); }, [load]);
  const askDelete = useCallback(() => { setProblem(''); setIsSure(true); }, []);
  const value = useMemo(() => ({ sites, error, load, change, remove, askDelete }), [sites, error, load, change, remove, askDelete]);
  return (
    <Sites value={value}>
      {children}
      <AlertDialog isOpen={isSure} onOpenChange={setIsSure} title="Delete your data here?" cancelLabel="Keep it" actionLabel="Delete all"
        description={problem || 'This removes all your sites from Flisk Business and signs you out. It cannot be undone. Your websites stay as they are.'}
        onAction={async () => { try { await deleteMyData(); location.assign('/'); } catch (e) { setProblem(wordsOf(e)); } }} />
    </Sites>
  );
}

export function useSites() {
  const shared = useContext(Sites);
  if (!shared) throw new Error('useSites needs SitesProvider around it.');
  return shared;
}

export function useLive(): Live {
  const { sites, askDelete } = useSites();
  return useMemo(() => ({
    menu: sites?.length ? [{ title: 'Your sites', items: sites.map((s) => ({ label: s.site, to: `/site/${s.id}`, icon: BuildingStorefrontIcon, selectedIcon: StoreSolid })) }] : [],
    find: (sites ?? []).map((s) => ({ id: s.id, label: s.site, group: 'Your sites', to: `/site/${s.id}`, icon: BuildingStorefrontIcon })),
    account: [{ label: 'Delete my data…', icon: TrashIcon, variant: 'destructive', onClick: askDelete }],
  }), [sites, askDelete]);
}
