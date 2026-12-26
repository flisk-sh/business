// The Flisk products for people who sell something. Each one also works alone.
import { Text } from '@astryxdesign/core/Text';
import { Page } from '../../kit/Page.tsx';
import { Cover, Covers } from '../../kit/Show.tsx';

const TOOLS = [
  { name: 'Grow', text: 'Paste a link, get a plan to find the first customers', href: 'https://grow.flisk.si/', picture: 'grow' },
  { name: 'Founder', text: 'Runs a small app business: a private place for its owner', href: 'https://founder.flisk.si/', picture: 'founder' },
  { name: 'Citable', text: 'Can AI answers read and name your site', href: 'https://citable.flisk.si/', picture: 'citable' },
  { name: 'Link Preview', text: 'How your link looks in chats and posts', href: 'https://link-preview.flisk.si/', picture: 'checks' },
  { name: 'Email Domain Score', text: 'Does your email arrive, or go to spam', href: 'https://mail-score.flisk.si/', picture: 'checks' },
  { name: 'Flisk Analytics', text: 'Who visits your site, without cookies. By invitation for now', href: 'https://analytics.flisk.si/', picture: 'flisk-analytics' },
];

export default function Tools() {
  return (
    <Page title="Tools" about="Each one also works alone." width="wide">
      <Covers>{TOOLS.map((t) => <Cover key={t.name} title={t.name} href={t.href} isExternal picture={t.picture}><Text color="secondary">{t.text}</Text></Cover>)}</Covers>
    </Page>
  );
}
