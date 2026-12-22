// Everything an Astryx sidebar can do, one thing at a time. The portal's own sidebar is these together (docs/adr/0003).
import { useState, type ReactNode } from 'react';
import { Avatar } from '@astryxdesign/core/Avatar';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Icon } from '@astryxdesign/core/Icon';
import { IconButton } from '@astryxdesign/core/IconButton';
import { MoreMenu } from '@astryxdesign/core/MoreMenu';
import { NavIcon } from '@astryxdesign/core/NavIcon';
import { NavHeadingMenu, NavHeadingMenuItem } from '@astryxdesign/core/NavMenu';
import { SideNav, SideNavHeading, SideNavItem, SideNavSection } from '@astryxdesign/core/SideNav';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextInput } from '@astryxdesign/core/TextInput';
import { Token } from '@astryxdesign/core/Token';
import { TreeList } from '@astryxdesign/core/TreeList';
import { BellIcon, ChartBarIcon, Cog6ToothIcon, CubeIcon, DocumentIcon, FolderIcon, HomeIcon, MagnifyingGlassIcon, PlusIcon, QuestionMarkCircleIcon, UsersIcon } from '@heroicons/react/24/outline';
import { HomeIcon as HomeSolid } from '@heroicons/react/24/solid';
import { Page } from '../../kit/Page.tsx';

const heading = <SideNavHeading heading="Corner Bakery" icon={<NavIcon icon={<Icon icon={CubeIcon} size="sm" />} />} />;
const basics = (
  <SideNavSection title="Menu" isHeaderHidden>
    <SideNavItem label="Home" icon={HomeIcon} selectedIcon={HomeSolid} isSelected />
    <SideNavItem label="Projects" icon={FolderIcon} />
    <SideNavItem label="Numbers" icon={ChartBarIcon} />
    <SideNavItem label="People" icon={UsersIcon} />
  </SideNavSection>
);

function Search() {
  const [text, setText] = useState('');
  const items = [['Home', HomeIcon], ['Projects', FolderIcon], ['Numbers', ChartBarIcon], ['People', UsersIcon]] as const;
  return (
    <SideNav header={heading} topContent={<TextInput label="Filter the menu" isLabelHidden placeholder="Filter…" size="sm" startIcon={MagnifyingGlassIcon} value={text} onChange={setText} hasClear />}>
      <SideNavSection title="Menu" isHeaderHidden>{items.filter(([l]) => l.toLowerCase().includes(text.toLowerCase())).map(([l, icon]) => <SideNavItem key={l} label={l} icon={icon} />)}</SideNavSection>
    </SideNav>
  );
}

const OPTIONS: { name: string; about: string; isOurs: boolean; nav: ReactNode }[] = [
  { name: 'Icons and names', about: 'The open page gets a filled icon.', isOurs: true, nav: <SideNav header={heading}>{basics}</SideNav> },
  { name: 'Sections with titles', about: 'For more than six items.', isOurs: true, nav: <SideNav header={heading}><SideNavSection title="Work"><SideNavItem label="Projects" icon={FolderIcon} isSelected /><SideNavItem label="Numbers" icon={ChartBarIcon} /></SideNavSection><SideNavSection title="Team" endContent={<IconButton label="Add a person" size="sm" variant="ghost" icon={<Icon icon={PlusIcon} size="xsm" />} />}><SideNavItem label="People" icon={UsersIcon} /></SideNavSection></SideNav> },
  { name: 'Items inside items', about: 'Opens by itself on the page you are on.', isOurs: true, nav: <SideNav header={heading}><SideNavSection title="Menu" isHeaderHidden><SideNavItem label="Home" icon={HomeIcon} /><SideNavItem label="Settings" icon={Cog6ToothIcon} collapsible={{ defaultIsCollapsed: false }}><SideNavItem label="Appearance" isSelected /><SideNavItem label="Notifications" /><SideNavItem label="Your data" /></SideNavItem></SideNavSection></SideNav> },
  { name: 'Folds to icons', about: 'Names show on hover. Try the arrow.', isOurs: true, nav: <SideNav collapsible={{ defaultIsCollapsed: true }} header={heading}>{basics}</SideNav> },
  { name: 'Drag to resize', about: 'The width is remembered.', isOurs: true, nav: <SideNav resizable={{ defaultWidth: 220, minWidth: 180, maxWidth: 280 }} header={heading}>{basics}</SideNav> },
  { name: 'Counts and states', about: 'A number means "this needs you".', isOurs: true, nav: <SideNav header={heading}><SideNavSection title="Menu" isHeaderHidden><SideNavItem label="Inbox" icon={BellIcon} endContent={<Badge label={3} />} isSelected /><SideNavItem label="Corner Bakery" icon={FolderIcon} endContent={<StatusDot variant="success" label="Live" />} /><SideNavItem label="Night Garden" icon={FolderIcon} endContent={<StatusDot variant="error" label="Failed" />} /></SideNavSection></SideNav> },
  { name: 'Switch in the name', about: 'From one portal to the next.', isOurs: true, nav: <SideNav header={<SideNavHeading heading="Corner Bakery" subheading="Free plan" icon={<NavIcon icon={<Icon icon={CubeIcon} size="sm" />} />} menu={<NavHeadingMenu><NavHeadingMenuItem label="Night Garden" /><NavHeadingMenuItem label="Paper Boats" /></NavHeadingMenu>} />}>{basics}</SideNav> },
  { name: 'Main button on top', about: 'The one thing people come to make.', isOurs: true, nav: <SideNav header={heading} topContent={<Button label="New project" variant="primary" width="100%" icon={<Icon icon={PlusIcon} size="sm" />} />}>{basics}</SideNav> },
  { name: 'Person and small icons below', about: 'Account, help and source.', isOurs: true, nav: <SideNav header={heading} footer={<SideNavItem label="ana" icon={<Avatar name="Ana" size="xsm" tooltip={false} />} />} footerIcons={<><IconButton label="Help" size="sm" variant="ghost" icon={<Icon icon={QuestionMarkCircleIcon} size="sm" />} /><IconButton label="Settings" size="sm" variant="ghost" icon={<Icon icon={Cog6ToothIcon} size="sm" />} /></>}>{basics}</SideNav> },
  { name: 'A menu on each row', about: 'Rename or delete without opening.', isOurs: false, nav: <SideNav header={heading}><SideNavSection title="Projects">{['Corner Bakery', 'Night Garden', 'Paper Boats'].map((n, i) => <SideNavItem key={n} label={n} icon={FolderIcon} isSelected={i === 0} actions={<MoreMenu size="sm" label={`Actions for ${n}`} items={[{ label: 'Rename', onClick: () => {} }, { label: 'Delete', onClick: () => {} }]} />} />)}</SideNavSection></SideNav> },
  { name: 'Filter the menu', about: 'For very long menus. We search everything with Command K.', isOurs: false, nav: <Search /> },
  { name: 'A tree of files', about: 'For code and documents.', isOurs: false, nav: <SideNav header={heading}><TreeList density="compact" items={[{ id: 'site', label: 'site', startContent: <Icon icon={FolderIcon} size="xsm" />, isExpanded: true, children: [{ id: 'menu', label: 'menu.md', startContent: <Icon icon={DocumentIcon} size="xsm" />, isSelected: true }, { id: 'hours', label: 'hours.md', startContent: <Icon icon={DocumentIcon} size="xsm" /> }] }, { id: 'read', label: 'README.md', startContent: <Icon icon={DocumentIcon} size="xsm" /> }]} /></SideNav> },
];

export default function Sidebars() {
  return (
    <Page title="Sidebar options" about="Everything the Astryx sidebar can do. The ones marked “Used here” are in every Flisk portal.">
      <Grid columns={{ minWidth: 300, max: 4 }} gap={6}>
        {OPTIONS.map((o) => (
          <VStack key={o.name} gap={3}>
            <VStack gap={1}>
              <HStack gap={2} vAlign="center"><StackItem size="fill"><Heading level={2}>{o.name}</Heading></StackItem>{o.isOurs && <Token size="sm" color="green" label="Used here" />}</HStack>
              <Text type="supporting" color="secondary">{o.about}</Text>
            </VStack>
            <Card padding={0} height={360}>{o.nav}</Card>
          </VStack>
        ))}
      </Grid>
    </Page>
  );
}
