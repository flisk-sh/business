import { Page } from '../../kit/Page.tsx';
import { go } from '../../kit/router.ts';
import { addSite } from '../api.ts';
import { SiteInput } from '../SiteInput.tsx';
import { siteScreens } from '../site-screens.ts';
import { useSites } from '../sites.tsx';

export default function NewSite() {
  const { load } = useSites();
  return (
    <Page title="Add a site" about="Your shop, your studio, your app: any public website." trail={[{ label: 'Your sites', to: '/' }]} width="text">
      <SiteInput button="Add" hasAutoFocus onSite={async (site) => { const s = await addSite(site); await load(); go(siteScreens.path(s.id)); }} />
    </Page>
  );
}
