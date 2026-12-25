// Signed out: type your site. Signed in: your sites, and what each one needs.
import { useState } from 'react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { BuildingStorefrontIcon, ChatBubbleLeftRightIcon, EnvelopeIcon, UserGroupIcon, UsersIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';
import { go, useRoute } from '../../kit/router.ts';
import { signInUrl, useSession } from '../../kit/session.tsx';
import { Empty, Failed, LoadingRows } from '../../kit/states.tsx';
import { lookUrl, type Site } from '../api.ts';
import { summary } from '../answers.ts';
import { siteScreens } from '../site-screens.ts';
import { SiteInput } from '../SiteInput.tsx';
import { useSites } from '../sites.tsx';
import { useCheck } from '../useCheck.ts';

const GET = [
  { icon: UserGroupIcon, title: 'Who to contact today', text: 'One kind of person, where to find them, and the email to send' },
  { icon: ChatBubbleLeftRightIcon, title: 'Can ChatGPT and other AI find you', text: 'A score, and the first thing to fix' },
  { icon: EnvelopeIcon, title: 'Do your links and emails look right', text: 'In chats, posts and inboxes' },
  { icon: UsersIcon, title: 'Do you see your visitors', text: 'If they are counted, and where the numbers are' },
];

function Start() {
  const { query } = useRoute();
  const [isFailed] = useState(() => query.get('signin') === 'failed');
  return (
    <Page title="Get more customers from your website" about="Type your website. See if people can find you, and who to contact today. Free, no sign-in." width="mixed">
      <VStack gap={8}>
        {isFailed && <Banner status="error" title="Sign-in did not finish" description="The sign-in link works for one minute, in the browser that started it. Try again." endContent={<Button size="sm" label="Sign in" href={signInUrl('/')} />} />}
        <SiteInput button="Look at my site" onSite={(site) => go(lookUrl(site))} />
        <List hasDividers edge="flush" header={<Heading level={2}>What you get</Heading>}>
          {GET.map((g) => <ListItem key={g.title} startContent={<Icon icon={g.icon} />} label={<Text weight="semibold">{g.title}</Text>} description={g.text} />)}
        </List>
      </VStack>
    </Page>
  );
}

function SiteRow({ s }: { s: Site }) {
  const { results, busy } = useCheck(s.site);
  const sent = s.done.filter((d) => d.startsWith('email:')).length;
  const people = s.plan ? `${sent} ${sent === 1 ? 'email' : 'emails'} sent.` : 'No plan yet.';
  return <ListItem href={siteScreens.path(s.id)} startContent={<Avatar name={s.site} shape="rounded" size="md" tooltip={false} />} label={<Text weight="semibold">{s.site}</Text>} description={`${summary({ site: s.site, results, busy })} ${people}`} />;
}

function Overview() {
  const { sites, error, load } = useSites();
  const body = () => {
    if (!sites) return <LoadingRows label="Loading your sites" />;
    if (error && !sites.length) return <Failed message={error} onRetry={() => { void load(); }} />;
    if (!sites.length) return <Empty icon={BuildingStorefrontIcon} title="No sites yet" message="Add your website. You then see who to contact today and what to fix." action={<Button variant="primary" label="Add a site" href="/new" />} />;
    return <List hasDividers edge="flush">{sites.map((s) => <SiteRow key={s.id} s={s} />)}</List>;
  };
  return <Page title="Your sites" about="Open one to see who to contact today." width="mixed">{body()}</Page>;
}

export default function Home() {
  const { who } = useSession();
  if (who === undefined) return <Page title="Flisk Business" width="mixed"><LoadingRows label="Opening Flisk Business" /></Page>;
  return who ? <Overview /> : <Start />;
}
