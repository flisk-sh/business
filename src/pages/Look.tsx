// A first look at any site, without signing in. The plan's number is in the address, so a reload keeps it.
import { useCallback, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { BuildingStorefrontIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';
import { go, useRoute } from '../../kit/router.ts';
import { signInUrl, useSession, wordsOf } from '../../kit/session.tsx';
import { Empty } from '../../kit/states.tsx';
import { isPlanId, readSite } from '../address.ts';
import { addSite, lookUrl } from '../api.ts';
import { siteScreens } from '../site-screens.ts';
import { useSites } from '../sites.tsx';
import { SiteView } from '../SiteView.tsx';

function First({ site, plan }: { site: string; plan: string }) {
  const { who } = useSession();
  const { load, change } = useSites();
  const [done, setDone] = useState<string[]>([]);
  const [problem, setProblem] = useState('');
  const onPlan = useCallback((id: string) => { if (id) go(lookUrl(site, id), { replace: true }); }, [site]);
  const save = async () => {
    setProblem('');
    try {
      const made = await addSite(site, plan || undefined);
      if (done.length) await change(made.id, { done });
      await load();
      go(siteScreens.path(made.id));
    } catch (e) { setProblem(wordsOf(e)); }
  };
  return (
    <SiteView site={site} plan={plan} done={done} problem={problem} onPlan={onPlan} onDone={setDone}
      actions={who ? <Button variant="primary" label="Save this site" clickAction={save} /> : <Button variant="primary" label="Sign in to save" href={signInUrl()} />} />
  );
}

export default function Look() {
  const { query } = useRoute();
  const site = readSite(query.get('site'));
  const plan = query.get('plan');
  if (!site) return <Page title="Your site"><Empty icon={BuildingStorefrontIcon} title="Which site?" message="Type your website on the first page." action={<Button variant="primary" label="Go to the first page" href="/" />} /></Page>;
  return <First key={site} site={site} plan={isPlanId(plan) ? plan : ''} />;
}
