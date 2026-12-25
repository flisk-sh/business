// A saved site: each part of the view is a screen in the menu, and it remembers the plan and what is done.
import { useCallback, useState } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Button } from '@astryxdesign/core/Button';
import { MoreMenu } from '@astryxdesign/core/MoreMenu';
import { ArrowTopRightOnSquareIcon, BuildingStorefrontIcon, TrashIcon } from '@heroicons/react/24/outline';
import { go } from '../../kit/router.ts';
import { wordsOf } from '../../kit/session.tsx';
import { Empty } from '../../kit/states.tsx';
import { thingPages } from '../../kit/ThingScreen.tsx';
import type { Site } from '../api.ts';
import { useSites } from '../sites.tsx';
import { siteScreens } from '../site-screens.ts';
import { SiteView, type Part } from '../SiteView.tsx';

const { screen, Choose, trailOf } = thingPages<Site>({
  things: siteScreens, nameOf: (s) => s.site,
  useAll: () => { const { sites, error, load } = useSites(); return { all: sites, error, load }; },
  list: { label: 'Your sites', to: '/' },
  words: { loading: 'Loading your site', loadingAll: 'Loading your sites', choose: 'Choose a site' },
  empty: <Empty icon={BuildingStorefrontIcon} title="No sites yet" message="Add your website. You then see who to contact today and what to fix." action={<Button variant="primary" label="Add a site" href="/new" />} />,
});

function One({ s, part }: { s: Site; part: Part }) {
  const { change, remove, problems } = useSites();
  const [problem, setProblem] = useState('');
  const [isSure, setIsSure] = useState(false);
  const onPlan = useCallback((plan: string) => (plan ? change(s.id, { plan }) : undefined), [change, s.id]);
  return (
    <>
      <SiteView site={s.site} plan={s.plan} done={s.done} part={part} trail={part === 'today' ? trailOf(s).slice(0, 1) : trailOf(s)} problem={problem || problems[s.id]} onPlan={onPlan} onDone={(done) => { void change(s.id, { done }); }}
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

const Today = ({ one }: { one: Site }) => <One s={one} part="today" />;
const Customers = ({ one }: { one: Site }) => <One s={one} part="customers" />;
const Found = ({ one }: { one: Site }) => <One s={one} part="found" />;

/** One function for each screen of a saved site, and the page to choose one. */
export const SiteToday = screen('Today', Today);
export const SiteCustomers = screen('Customers', Customers);
export const SiteFound = screen('Can people find you', Found);
export { Choose };
