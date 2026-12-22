// The Flisk products for people who sell something. Each one also works alone.
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { Text } from '@astryxdesign/core/Text';
import { BriefcaseIcon, ChatBubbleLeftRightIcon, EnvelopeIcon, ShareIcon, UserGroupIcon, UsersIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';

const TOOLS = [
  { name: 'Grow', text: 'Paste a link, get a plan to find the first customers', href: 'https://grow.flisk.si/', icon: UserGroupIcon },
  { name: 'Founder', text: 'Runs a small app business: a private place for its owner', href: 'https://founder.flisk.si/', icon: BriefcaseIcon },
  { name: 'Citable', text: 'Can AI answers read and name your site', href: 'https://citable.flisk.si/', icon: ChatBubbleLeftRightIcon },
  { name: 'Link Preview', text: 'How your link looks in chats and posts', href: 'https://link-preview.flisk.si/', icon: ShareIcon },
  { name: 'Email Domain Score', text: 'Does your email arrive, or go to spam', href: 'https://mail-score.flisk.si/', icon: EnvelopeIcon },
  { name: 'Flisk Analytics', text: 'Who visits your site, without cookies. By invitation for now', href: 'https://analytics.flisk.si/', icon: UsersIcon },
];

export default function Tools() {
  return (
    <Page title="Tools" about="Each one also works alone." width="mixed">
      <List hasDividers edge="flush">{TOOLS.map((t) => <ListItem key={t.name} href={t.href} target="_blank" startContent={<Icon icon={t.icon} />} label={<Text weight="semibold">{t.name}</Text>} description={t.text} />)}</List>
    </Page>
  );
}
