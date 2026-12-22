// One site: what to do today and how it looks to others, then the whole plan. The same for a saved site and for a first look.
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
import { useCheck } from './useCheck.ts';
import { usePlan } from './usePlan.ts';

interface Props {
  site: string; plan: string; done: string[]; trail?: { label: string; to: string }[]; actions?: ReactNode; problem?: string;
  onPlan: (id: string) => void | Promise<void>; onDone: (done: string[]) => void;
}

export function SiteView({ site, plan: planId, done, trail, actions, problem, onPlan, onDone }: Props) {
  const check = useCheck(site);
  const { plan, busy, error, isGone, read, make } = usePlan(site, planId, onPlan);
  const [tab, setTab] = useState('today');
  const known = { site, results: check.results, busy: check.busy };

  const planPart = (show: (p: NonNullable<typeof plan>) => ReactNode) => {
    if (busy) return <LoadingRows rows={4} label={busy === 'making' ? 'Reading your site and writing the plan' : 'Loading your plan'} />;
    // Said on both tabs: an owner who only reads Today must know the email is not written about their site.
    if (plan) return (
      <VStack gap={8}>
        {plan.generic && <Banner status="info" title="This is a general plan" description="The free AI could not write one about your site just now, so fill in the blanks in [brackets]. To try again later, remove the site and add it again." />}
        {show(plan)}
      </VStack>
    );
    if (error && !isGone) return <Failed title="The plan did not come" message={error} onRetry={() => { void (planId ? read() : make()); }} />;
    return (
      <Empty icon={UserGroupIcon} title={isGone ? 'This plan is too old' : 'Who could buy from you?'} message={isGone ? 'Plans are kept for 30 days. Make a new one.' : 'We read your site and write a plan: who to contact, where they are, and the first emails. Free.'}
        action={<Button variant="primary" label="Make my plan" onClick={() => { void make(); }} />} />
    );
  };

  return (
    <Page title={site} trail={trail} about={summary(known)} width="mixed" actions={<><Button label="Look again" onClick={check.again} isDisabled={check.busy} />{actions}</>}
      bar={<TabList value={tab} onChange={setTab}><Tab value="today" label="Today" /><Tab value="customers" label="Customers" /></TabList>}>
      <VStack gap={8}>
        {(problem || check.error) && <Banner status="error" title={problem || check.error} />}
        {tab === 'today' ? <>{planPart((p) => <Today plan={p} done={done} onDone={onDone} />)}<AnswerList {...known} /></> : planPart((p) => <Customers plan={p} done={done} onDone={onDone} />)}
      </VStack>
    </Page>
  );
}
