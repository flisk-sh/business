import { lazy, Suspense, useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { Grid } from '@astryxdesign/core/Grid';
import { Icon } from '@astryxdesign/core/Icon';
import { Link } from '@astryxdesign/core/Link';
import { List, ListItem } from '@astryxdesign/core/List';
import { ProgressBar } from '@astryxdesign/core/ProgressBar';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { Skeleton } from '@astryxdesign/core/Skeleton';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { StatusDot } from '@astryxdesign/core/StatusDot';
import { Heading, Text } from '@astryxdesign/core/Text';
import { Timestamp } from '@astryxdesign/core/Timestamp';
import { ArrowTrendingDownIcon, ArrowTrendingUpIcon, CheckCircleIcon } from '@heroicons/react/24/outline';
import { CheckCircleIcon as CheckCircleSolid } from '@heroicons/react/24/solid';
import { Page } from '../../kit/Page.tsx';
import { projects, STATUS, visits } from '../sample.ts';

const Chart = lazy(() => import('../../kit/Chart.tsx'));

const NUMBERS = [
  { label: 'Visitors', value: '18,204', change: '12%', isUp: true },
  { label: 'Projects live', value: '15', change: '2', isUp: true },
  { label: 'Found by AI', value: '64%', change: '3%', isUp: false },
  { label: 'Average load', value: '0.8 s', change: '0.1 s', isUp: true },
];
const STEPS = [
  { label: 'Add your first project', to: '/projects/new', isDone: true },
  { label: 'Connect your domain', to: '/projects/corner-bakery', isDone: true },
  { label: 'Choose what we tell you about', to: '/settings/notifications', isDone: false },
];

export default function Home() {
  const [days, setDays] = useState('30');
  const done = STEPS.filter((s) => s.isDone).length;
  return (
    <Page title="Home" about="How your projects did, and what needs you today."
      actions={<SegmentedControl label="Period" value={days} onChange={setDays}><SegmentedControlItem value="7" label="7 days" /><SegmentedControlItem value="30" label="30 days" /></SegmentedControl>}>
      <VStack gap={6}>
        <Grid columns={{ minWidth: 200, max: 4 }} gap={4}>
          {NUMBERS.map((n) => (
            <Card key={n.label}>
              <VStack gap={1}>
                <Text type="supporting" color="secondary">{n.label}</Text>
                <HStack gap={3} vAlign="center">
                  <Text size="2xl" weight="semibold" hasTabularNumbers>{n.value}</Text>
                  <HStack gap={1} vAlign="center">
                    <Icon icon={n.isUp ? ArrowTrendingUpIcon : ArrowTrendingDownIcon} size="xsm" color={n.isUp ? 'success' : 'error'} label={n.isUp ? 'Better by' : 'Worse by'} />
                    <Text type="supporting" color="secondary">{n.change}</Text>
                  </HStack>
                </HStack>
              </VStack>
            </Card>
          ))}
        </Grid>
        <Card padding={5}>
          <VStack gap={4}>
            <Heading level={2}>Visitors</Heading>
            <Suspense fallback={<Skeleton width="100%" height={300} />}>
              <Chart label="People and page views for each day" rows={visits.slice(-Number(days))} series={[{ key: 'people', label: 'People' }, { key: 'views', label: 'Page views' }]} />
            </Suspense>
          </VStack>
        </Card>
        <Grid columns={{ minWidth: 320, max: 2 }} gap={6}>
          <VStack gap={3}>
            <HStack vAlign="center"><StackItem size="fill"><Heading level={2}>Changed lately</Heading></StackItem><Link href="/projects">All projects</Link></HStack>
            <List hasDividers>
              {projects.slice(0, 5).map((p) => (
                <ListItem key={p.id} label={p.name} description={p.site} href={`/projects/${p.id}`}
                  startContent={<StatusDot variant={STATUS[p.status].variant} label={STATUS[p.status].label} />}
                  endContent={<Timestamp value={p.updated} format="date" color="secondary" />} />
              ))}
            </List>
          </VStack>
          <VStack gap={3}>
            <HStack gap={2} vAlign="center"><Heading level={2}>Finish setting up</Heading><Badge label={`${done} of ${STEPS.length}`} /></HStack>
            <ProgressBar label="Setup" isLabelHidden value={done} max={STEPS.length} />
            <List hasDividers>
              {STEPS.map((s) => (
                <ListItem key={s.label} label={s.label} startContent={<Icon icon={s.isDone ? CheckCircleSolid : CheckCircleIcon} color={s.isDone ? 'success' : 'tertiary'} label={s.isDone ? 'Done' : 'To do'} />}
                  endContent={s.isDone ? undefined : <Button size="sm" label="Do it" href={s.to} />} />
              ))}
            </List>
          </VStack>
        </Grid>
      </VStack>
    </Page>
  );
}
