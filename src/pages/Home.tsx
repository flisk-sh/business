// Signed out: type your site. Signed in: your sites, and what each one needs.
import { useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Text } from '@astryxdesign/core/Text';
import { BuildingStorefrontIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';
import { go, useRoute } from '../../kit/router.ts';
import { signInUrl, useSession } from '../../kit/session.tsx';
import { Cover, Covers, OpeningPage, Part } from '../../kit/Show.tsx';
import { Empty, Failed, LoadingRows } from '../../kit/states.tsx';
import { lookUrl, type Site } from '../api.ts';
import { summary } from '../answers.ts';
import shop from '../opening.svg';
import { siteScreens } from '../site-screens.ts';
import { SiteInput } from '../SiteInput.tsx';
import { useSites } from '../sites.tsx';
import { useCheck } from '../useCheck.ts';

const GET = [
  { picture: 'grow', color: 'green', title: 'Who to contact today', text: 'One kind of person, where to find them, and the email to send' },
  { picture: 'citable', color: 'purple', title: 'Can ChatGPT and other AI find you', text: 'A score, and the first thing to fix' },
  { picture: 'checks', color: 'yellow', title: 'Do your links and emails look right', text: 'In chats, posts and inboxes' },
  { picture: 'flisk-analytics', color: 'blue', title: 'Do you see your visitors', text: 'If they are counted, and where the numbers are' },
] as const;

// Shown on the front page and on the first screen of a new account.
function whatYouGet() {
  return (
    <Part title="What you get">
      <Covers columns={4}>{GET.map((g) => <Cover key={g.title} title={g.title} picture={g.picture} color={g.color}><Text color="secondary">{g.text}</Text></Cover>)}</Covers>
    </Part>
  );
}

function Start() {
  const { query } = useRoute();
  const [isFailed] = useState(() => query.get('signin') === 'failed');
  return (
    <OpeningPage title="Get more customers from your website" lead="Type your website. See if people can find you, and who to contact today. Free, no sign-in." picture={shop}
      notice={isFailed && <Banner status="error" title="Sign-in did not finish" description="The sign-in link works for one minute, in the browser that started it. Try again." endContent={<Button size="sm" label="Sign in" href={signInUrl('/')} />} />}
      action={<SiteInput button="Look at my site" hasAutoFocus onSite={(site) => go(lookUrl(site))} />}>
      {whatYouGet()}
      <Part title="See a finished plan" about="Who to write to, the emails, and where to post. Made for one of our own sites.">
        <HStack><Button size="lg" label="Open the example" href="/example" /></HStack>
      </Part>
    </OpeningPage>
  );
}

function SiteCard({ s }: { s: Site }) {
  const { results, busy } = useCheck(s.site);
  const sent = s.done.filter((d) => d.startsWith('email:')).length;
  const people = s.plan ? `${sent} ${sent === 1 ? 'email' : 'emails'} sent.` : 'No plan yet.';
  return <Cover title={s.site} href={siteScreens.path(s.id)}><Text color="secondary">{`${summary({ site: s.site, results, busy })} ${people}`}</Text></Cover>;
}

function Overview() {
  const { sites, error, load } = useSites();
  const body = () => {
    if (!sites) return <LoadingRows label="Loading your sites" />;
    if (error && !sites.length) return <Failed message={error} onRetry={() => { void load(); }} />;
    if (!sites.length) return <VStack gap={8}><Empty icon={BuildingStorefrontIcon} title="No sites yet" message="Add your website. You then see who to contact today and what to fix." action={<Button variant="primary" label="Add a site" href="/new" />} />{whatYouGet()}</VStack>;
    return <Covers>{sites.map((s) => <SiteCard key={s.id} s={s} />)}</Covers>;
  };
  return <Page title="Your sites" about="Open one to see who to contact today." width="wide">{body()}</Page>;
}

export default function Home() {
  const { who } = useSession();
  if (who === undefined) return <Page title="Flisk Business" width="mixed"><LoadingRows label="Opening Flisk Business" /></Page>;
  return who ? <Overview /> : <Start />;
}
