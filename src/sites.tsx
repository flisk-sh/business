// A person's saved sites, shared by all screens, the menu and search.
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { BuildingStorefrontIcon, TrashIcon } from '@heroicons/react/24/outline';
import type { Live } from '../kit/config.ts';
import { useRoute } from '../kit/router.ts';
import { useSession, wordsOf } from '../kit/session.tsx';
import { changeSite, deleteMyData, listSites, removeSite, type Site } from './api.ts';
import { useAbout } from '../kit/ThingScreen.tsx';
import { customersSignal, foundSignal, siteAlert } from './menu.ts';
import { siteScreens } from './site-screens.ts';
import { useChecked } from './useCheck.ts';

interface Shared {
  /** null: not read yet. */
  sites: Site[] | null;
  error: string;
  load: () => Promise<void>;
  /** By site: why its last change was not saved. Here, so that it is seen on whichever screen is open by then. */
  problems: Record<string, string>;
  /** Shows the change at once, and takes it back when it cannot be saved. The reason is then in `problems`. */
  change: (id: string, to: { plan?: string; done?: string[] }) => Promise<void>;
  remove: (id: string) => Promise<void>;
  askDelete: () => void;
}
const Sites = createContext<Shared | null>(null);

export function SitesProvider({ children }: { children: ReactNode }) {
  const { who } = useSession();
  const [sites, setSites] = useState<Site[] | null>(null);
  const [error, setError] = useState('');
  const [problems, setProblems] = useState<Record<string, string>>({});
  const [isSure, setIsSure] = useState(false);
  const [problem, setProblem] = useState('');
  const load = useCallback(async () => {
    try { setSites(await listSites()); setError(''); } catch (e) { setSites((old) => old ?? []); setError(wordsOf(e)); }
  }, []);
  useEffect(() => { if (who) void load(); }, [who, load]);
  const change = useCallback(async (id: string, to: { plan?: string; done?: string[] }) => {
    setSites((all) => all?.map((s) => (s.id === id ? { ...s, ...to, done: to.done ?? (to.plan ? [] : s.done) } : s)) ?? null);
    let problem = '';
    try { await changeSite(id, to); } catch (e) { problem = `Not saved. ${wordsOf(e)}`; await load(); }
    setProblems((all) => ({ ...all, [id]: problem }));
  }, [load]);
  const remove = useCallback(async (id: string) => { await removeSite(id); await load(); }, [load]);
  const askDelete = useCallback(() => { setProblem(''); setIsSure(true); }, []);
  const value = useMemo(() => ({ sites, error, problems, load, change, remove, askDelete }), [sites, error, problems, load, change, remove, askDelete]);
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
  const { path } = useRoute();
  const about = useAbout(siteScreens, sites, path, 'business');
  const one = sites?.find((s) => s.id === siteScreens.read(about)?.id);
  const { results, busy } = useChecked(one?.site ?? '');
  return useMemo(() => {
    // One site is chosen, and the menu is about it. Choosing another one keeps the screen (docs/adr/0002).
    const live = siteScreens.live(sites?.map((s) => ({ id: s.id, name: s.site, about: s.plan ? undefined : 'No plan yet' })) ?? null, about, { label: 'Your site', placeholder: 'Choose a site' });
    const said = one ? { [siteScreens.path(one.id, 'customers')]: customersSignal(one), [siteScreens.path(one.id, 'found')]: foundSignal(one.site, { results, busy }) } : {};
    return {
      ...live,
      scope: live.scope && { ...live.scope, all: { label: 'All sites', to: '/' } },
      first: live.first?.map((section) => ({ ...section, items: section.items.map((item) => ({ ...item, signal: item.to ? said[item.to] : undefined })) })),
      alert: one && siteAlert(one, { results, busy }),
      find: (sites ?? []).map((s) => ({ id: s.id, label: s.site, group: 'Your sites', to: siteScreens.path(s.id), icon: BuildingStorefrontIcon })),
      account: [{ label: 'Delete my data…', icon: TrashIcon, variant: 'destructive', onClick: askDelete }],
    };
  }, [sites, about, one, results, busy, askDelete]);
}
