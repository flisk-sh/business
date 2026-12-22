// The detail screen: one thing, its facts, and tabs for the rest.
import { lazy, Suspense, useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CodeBlock } from '@astryxdesign/core/CodeBlock';
import { Grid } from '@astryxdesign/core/Grid';
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { VStack } from '@astryxdesign/core/Stack';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Timestamp } from '@astryxdesign/core/Timestamp';
import { ArrowTopRightOnSquareIcon, BoltIcon, PencilSquareIcon, RocketLaunchIcon } from '@heroicons/react/24/outline';
import type { Params } from '../../kit/config.ts';
import { Page } from '../../kit/Page.tsx';
import { Missing } from '../../kit/states.tsx';
import { projects, visits } from '../sample.ts';
import { StatusCell } from './Projects.tsx';

const Chart = lazy(() => import('../../kit/Chart.tsx'));
const EVENTS = [
  { icon: RocketLaunchIcon, label: 'New version is live', when: '2026-12-22T09:00:00Z' },
  { icon: PencilSquareIcon, label: 'ana changed the opening hours', when: '2026-12-21T15:20:00Z' },
  { icon: BoltIcon, label: 'Loading got 0.3 s faster', when: '2026-12-19T11:05:00Z' },
];

export default function ProjectPage({ params }: { params: Params }) {
  const [tab, setTab] = useState('overview');
  const project = projects.find((p) => p.id === params.id);
  if (!project) return <Missing />;
  return (
    <Page title={project.name} trail={[{ label: 'Projects', to: '/projects' }]} mark={<StatusCell status={project.status} />} width="mixed"
      actions={<Button label="Open the site" icon={<Icon icon={ArrowTopRightOnSquareIcon} size="sm" />} href={`https://${project.site}`} target="_blank" rel="noopener" />}
      bar={<TabList value={tab} onChange={setTab}><Tab value="overview" label="Overview" /><Tab value="activity" label="Activity" /><Tab value="connect" label="Connect" /></TabList>}>
      {tab === 'overview' && (
        <Grid columns={{ minWidth: 320, max: 2 }} gap={6}>
          <Card padding={5}><VStack gap={4}><Heading level={2}>Visitors</Heading><Suspense fallback={<Skeleton width="100%" height={220} />}><Chart kind="bar" height={220} label={`Visitors of ${project.name} for each day`} rows={visits.slice(-14)} series={[{ key: 'people', label: 'People' }]} /></Suspense></VStack></Card>
          <VStack gap={4}>
            <Heading level={2}>Facts</Heading>
            <MetadataList>
              <MetadataListItem label="Address">{project.site}</MetadataListItem>
              <MetadataListItem label="Owner">{project.owner}</MetadataListItem>
              <MetadataListItem label="Changed"><Timestamp value={project.updated} format="date_time" /></MetadataListItem>
            </MetadataList>
          </VStack>
        </Grid>
      )}
      {tab === 'activity' && <List hasDividers>{EVENTS.map((e) => <ListItem key={e.label} label={e.label} startContent={<Icon icon={e.icon} color="secondary" />} endContent={<Timestamp value={e.when} format="date" color="secondary" />} />)}</List>}
      {tab === 'connect' && <VStack gap={3}><Heading level={2}>Count visitors</Heading><Text color="secondary">Copy this line into the head of your site.</Text><CodeBlock language="html" code={`<script defer data-domain="${project.site}" src="https://analytics.flisk.si/a.js"></script>`} /></VStack>}
    </Page>
  );
}
