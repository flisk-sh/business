// One site: what to do today, how it looks to others, and the whole plan. A saved site has a screen for each, a first look has them all.
import { useState, type ReactNode } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { VStack } from '@astryxdesign/core/Stack';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { UserGroupIcon } from '@heroicons/react/24/outline';
import { Page } from '../kit/Page.tsx';
import { Empty, Failed, LoadingRows } from '../kit/states.tsx';
import { AnswerList } from './AnswerList.tsx';
import { summary } from './answers.ts';
import { Customers, Today } from './Customers.tsx';
import { GeneralNote } from './GeneralNote.tsx';
import { useCheck } from './useCheck.ts';
import { usePlan } from './usePlan.ts';

export type Part = 'today' | 'customers' | 'found';
const TITLES = { customers: 'Customers', found: 'Can people find you' } as const;

interface Props {
  /** The screen of a saved site, chosen in the menu. Left out on a first look, which has no menu and shows tabs. */
  part?: Part;
  site: string; plan: string; done: string[]; trail?: { label: string; to: string }[]; actions?: ReactNode; problem?: string;
  onPlan: (id: string) => void | Promise<void>; onDone: (done: string[]) => void;
}

export function SiteView({ part, site, plan: planId, done, trail, actions, problem, onPlan, onDone }: Props) {
  const check = useCheck(site);
  const { plan, busy, error, isGone, read, make } = usePlan(site, planId, onPlan);
  const [tab, setTab] = useState<'today' | 'customers'>('today');
  const known = { site, results: check.results, busy: check.busy };

  const planPart = (show: (p: NonNullable<typeof plan>) => ReactNode) => {
    if (busy) return <LoadingRows rows={4} label={busy === 'making' ? 'Reading your site and writing the plan' : 'Loading your plan'} />;
    // Said on both tabs: an owner who only reads Today must know the email is not written about their site.
    if (plan) return (
      <VStack gap={8}>
        <GeneralNote plan={plan} />
        {show(plan)}
      </VStack>
    );
    if (error && !isGone) return <Failed title="The plan did not come" message={error} onRetry={() => { void (planId ? read() : make()); }} />;
    return (
      <Empty icon={UserGroupIcon} title={isGone ? 'This plan is too old' : 'Who could buy from you?'} message={isGone ? 'Plans are kept for 30 days. Make a new one.' : 'We read your site and write a plan: who to contact, where they are, and the first emails. Free.'}
        action={<Button variant="primary" label="Make my plan" onClick={() => { void make(); }} />} />
    );
  };

  const today = planPart((p) => <Today plan={p} done={done} onDone={onDone} />);
  const customers = planPart((p) => <Customers plan={p} done={done} onDone={onDone} />);
  const found = <AnswerList {...known} hasHeading={!part} />;
  const screens = { today: part ? today : <>{today}{found}</>, customers, found };
  return (
    <Page title={part && part !== 'today' ? TITLES[part] : site} isThing={!part || part === 'today'} trail={trail} about={summary(known)} width="mixed" actions={<><Button label="Look again" onClick={check.again} isDisabled={check.busy} />{actions}</>}
      bar={part ? undefined : <TabList value={tab} onChange={(t) => setTab(t === 'customers' ? t : 'today')}><Tab value="today" label="Today" /><Tab value="customers" label="Customers" /></TabList>}>
      <VStack gap={8}>
        {(problem || check.error) && <Banner status="error" title={problem || check.error} />}
        {screens[part ?? tab]}
      </VStack>
    </Page>
  );
}
