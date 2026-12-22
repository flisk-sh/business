// Astryx has 58 ready pages. This is where a portal screen starts, instead of an empty file.
import { Code } from '@astryxdesign/core/Code';
import { Link } from '@astryxdesign/core/Link';
import { VStack } from '@astryxdesign/core/Stack';
import { proportional, Table } from '@astryxdesign/core/Table';
import { Text } from '@astryxdesign/core/Text';
import { Page } from '../../kit/Page.tsx';

const HERE = [
  { need: 'How is it going?', screen: 'Home', to: '/', from: 'dashboard' },
  { need: 'Find one of many', screen: 'Projects', to: '/projects', from: 'table-filter' },
  { need: 'Look at one', screen: 'A project', to: '/projects/corner-bakery', from: 'detail-page' },
  { need: 'Make a new one', screen: 'New project', to: '/projects/new', from: 'form-wizard' },
  { need: 'Change how it works', screen: 'Settings', to: '/settings', from: 'settings' },
];
const MORE = [
  { need: 'Work through a queue', from: 'table-inbox' }, { need: 'Something is broken', from: 'incident-console' },
  { need: 'Compare choices', from: 'table-comparison' }, { need: 'Where do visitors stop?', from: 'dashboard-cohort-funnel' },
  { need: 'Goals and progress', from: 'dashboard-progress' }, { need: 'Move work along', from: 'kanban-board' },
  { need: 'Talk to an assistant', from: 'ai-chat' }, { need: 'Explain step by step', from: 'documentation-technical' },
];
const code = (r: { from: string }) => <Code>{r.from}</Code>;

export default function PageKinds() {
  return (
    <Page title="Page kinds" width="mixed" about="Start a screen from the Astryx page that answers the same question.">
      <VStack gap={8}>
        <Table data={HERE} idKey="from" columns={[
          { key: 'need', header: 'The person asks', width: proportional(1) },
          { key: 'screen', header: 'In this template', width: proportional(1), renderCell: (r) => <Link href={r.to}>{r.screen}</Link> },
          { key: 'from', header: 'Astryx page', width: proportional(1), renderCell: code }]} />
        <Table data={MORE} idKey="from" columns={[{ key: 'need', header: 'Also ready', width: proportional(2) }, { key: 'from', header: 'Astryx page', width: proportional(1), renderCell: code }]} />
        <Text color="secondary">See one with <Code>bunx astryx template table-inbox</Code>. Replace any HTML in it with Astryx components: the lint refuses the rest.</Text>
      </VStack>
    </Page>
  );
}
