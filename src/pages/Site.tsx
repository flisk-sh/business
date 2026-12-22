// A saved site: the same view, and it remembers the plan and what is done.
import { useCallback, useState } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { MoreMenu } from '@astryxdesign/core/MoreMenu';
import { ArrowTopRightOnSquareIcon, TrashIcon } from '@heroicons/react/24/outline';
import type { Params } from '../../kit/config.ts';
import { Page } from '../../kit/Page.tsx';
import { go } from '../../kit/router.ts';
import { wordsOf } from '../../kit/session.tsx';
import { Failed, LoadingRows, Missing } from '../../kit/states.tsx';
import type { Site } from '../api.ts';
import { useSites } from '../sites.tsx';
import { SiteView } from '../SiteView.tsx';

const TRAIL = [{ label: 'Your sites', to: '/' }];

function One({ s }: { s: Site }) {
  const { change, remove } = useSites();
  const [problem, setProblem] = useState('');
  const [isSure, setIsSure] = useState(false);
  const save = useCallback(async (to: { plan?: string; done?: string[] }) => {
    try { await change(s.id, to); setProblem(''); } catch (e) { setProblem(`Not saved. ${wordsOf(e)}`); }
  }, [change, s.id]);
  const onPlan = useCallback((plan: string) => (plan ? save({ plan }) : undefined), [save]);
  return (
    <>
      <SiteView site={s.site} plan={s.plan} done={s.done} trail={TRAIL} problem={problem} onPlan={onPlan} onDone={(done) => { void save({ done }); }}
        actions={(
          <MoreMenu label={`More for ${s.site}`} items={[
            { label: 'Open the site', icon: ArrowTopRightOnSquareIcon, onClick: () => { window.open(`https://${s.site}`, '_blank', 'noopener'); } },
            { type: 'divider' as const },
            { label: 'Remove from my list', icon: TrashIcon, variant: 'destructive' as const, onClick: () => setIsSure(true) },
          ]} />
        )} />
      <AlertDialog isOpen={isSure} onOpenChange={setIsSure} title={`Remove ${s.site}?`} description="It goes from your list here, with what you ticked off. The website stays as it is." cancelLabel="Keep" actionLabel="Remove"
        onAction={async () => { try { await remove(s.id); go('/'); } catch (e) { setProblem(wordsOf(e)); setIsSure(false); } }} />
    </>
  );
}

export default function SitePage({ params }: { params: Params }) {
  const { sites, error, load } = useSites();
  if (!sites) return <Page title="Your site" trail={TRAIL} width="mixed"><LoadingRows label="Loading your site" /></Page>;
  const s = sites.find((x) => x.id === params.id);
  if (s) return <One key={s.id} s={s} />;
  return error ? <Page title="Your site" trail={TRAIL}><Failed message={error} onRetry={() => { void load(); }} /></Page> : <Missing />;
}
