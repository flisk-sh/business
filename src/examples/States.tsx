import { useState } from 'react';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { useToast } from '@astryxdesign/core/Toast';
import { CubeIcon, FolderPlusIcon } from '@heroicons/react/24/outline';
import { Page } from '../../kit/Page.tsx';
import { Empty, Failed, LoadingRows, SignIn } from '../../kit/states.tsx';

export default function States() {
  const toast = useToast();
  const [tab, setTab] = useState('loading');
  return (
    <Page title="Loading, empty, failed" about="What a screen shows when it has nothing to show yet."
      bar={<TabList value={tab} onChange={setTab}><Tab value="loading" label="Loading" /><Tab value="empty" label="Empty" /><Tab value="failed" label="Failed" /><Tab value="signin" label="Sign in" /><Tab value="news" label="Messages" /></TabList>}>
      {tab === 'loading' && <LoadingRows />}
      {tab === 'empty' && <Empty icon={FolderPlusIcon} title="No projects yet" message="A project is one website you look after." action={<Button variant="primary" label="New project" href="/projects/new" />} />}
      {tab === 'failed' && <Failed message="No connection. Check your network and try again." onRetry={() => toast({ body: 'Trying again' })} />}
      {tab === 'signin' && <SignIn name="Portal" icon={CubeIcon} />}
      {tab === 'news' && (
        <VStack gap={4}>
          <Banner status="info" title="We move to a faster server tonight" description="Your site stays up." isDismissable />
          <Banner status="warning" title="Your domain ends in 7 days" endContent={<Button size="sm" label="Renew" />} />
          <Banner status="error" title="The last deploy failed" endContent={<Button size="sm" label="See why" />} />
          <Banner status="success" title="Your site is live" />
          <HStack><Button label="Show a short message" onClick={() => toast({ body: 'Saved' })} /></HStack>
        </VStack>
      )}
    </Page>
  );
}
