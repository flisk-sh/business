// A finished plan, to see what you get. It is Grow's own example.
import { useEffect, useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { VStack } from '@astryxdesign/core/Stack';
import { Page } from '../../kit/Page.tsx';
import { wordsOf } from '../../kit/session.tsx';
import { Failed, LoadingRows } from '../../kit/states.tsx';
import { readPlan, type Plan } from '../api.ts';
import { Customers, Today } from '../Customers.tsx';

export default function Example() {
  const [plan, setPlan] = useState<Plan | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState<string[]>([]);
  const [round, setRound] = useState(0);
  useEffect(() => { setError(''); readPlan('example').then((a) => setPlan(a.plan)).catch((e: unknown) => setError(wordsOf(e))); }, [round]);
  const body = () => {
    if (error) return <Failed message={error} onRetry={() => setRound((n) => n + 1)} />;
    if (!plan) return <LoadingRows label="Loading the example" />;
    return <><Today plan={plan} done={done} onDone={setDone} /><Customers plan={plan} done={done} onDone={setDone} /></>;
  };
  return (
    <Page title="An example plan" about="Made for grow.flisk.si, a free tool that finds first customers." width="mixed" actions={<Button variant="primary" label="Try it with my site" href="/" />}>
      <VStack gap={8}><Banner status="info" title="This is an example" description="What you tick here is not saved." />{body()}</VStack>
    </Page>
  );
}
