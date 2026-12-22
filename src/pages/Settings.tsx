// Settings: one address for each part, and each switch saves by itself. No "Save" to forget.
import { useState } from 'react';
import { AlertDialog } from '@astryxdesign/core/AlertDialog';
import { Button } from '@astryxdesign/core/Button';
import { Divider } from '@astryxdesign/core/Divider';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { Icon } from '@astryxdesign/core/Icon';
import { SegmentedControl, SegmentedControlItem } from '@astryxdesign/core/SegmentedControl';
import { HStack, StackItem, VStack } from '@astryxdesign/core/Stack';
import { Switch } from '@astryxdesign/core/Switch';
import { Tab, TabList } from '@astryxdesign/core/TabList';
import { Heading, Text } from '@astryxdesign/core/Text';
import { useToast } from '@astryxdesign/core/Toast';
import { ComputerDesktopIcon, MoonIcon, SunIcon } from '@heroicons/react/24/outline';
import type { Params } from '../../kit/config.ts';
import { useLook, type Mode } from '../../kit/look.tsx';
import { Page } from '../../kit/Page.tsx';
import { go } from '../../kit/router.ts';
import { Missing } from '../../kit/states.tsx';

const PARTS = [['look', 'Appearance'], ['notifications', 'Notifications'], ['data', 'Your data']] as const;

function Look() {
  const { mode, setMode } = useLook();
  return (
    <HStack gap={4} vAlign="center" wrap="wrap">
      <StackItem size="fill"><VStack gap={1}><Heading level={2}>Light or dark</Heading><Text color="secondary">Remembered on this device only.</Text></VStack></StackItem>
      <SegmentedControl label="Light or dark" value={mode} onChange={(m) => setMode(m as Mode)}>
        <SegmentedControlItem value="system" label="Computer" icon={<Icon icon={ComputerDesktopIcon} size="sm" />} />
        <SegmentedControlItem value="light" label="Light" icon={<Icon icon={SunIcon} size="sm" />} />
        <SegmentedControlItem value="dark" label="Dark" icon={<Icon icon={MoonIcon} size="sm" />} />
      </SegmentedControl>
    </HStack>
  );
}

function Notifications() {
  const toast = useToast();
  const [on, setOn] = useState<Record<string, boolean>>({ down: true, weekly: true, news: false });
  const rows = [['down', 'A site stopped working', 'At once, day or night.'], ['weekly', 'Your week in numbers', 'Every Monday morning.'], ['news', 'What is new in Flisk', 'About once a month.']] as const;
  return (
    <FormLayout>
      {rows.map(([key, label, about]) => <Switch key={key} label={label} description={about} labelPosition="start" labelSpacing="spread" value={on[key] ?? false} onChange={(v) => { setOn({ ...on, [key]: v }); toast({ body: v ? `${label}: on` : `${label}: off`, uniqueID: key }); }} />)}
    </FormLayout>
  );
}

function Data() {
  const toast = useToast();
  const [isSure, setIsSure] = useState(false);
  return (
    <VStack gap={5}>
      <HStack gap={4} vAlign="center" wrap="wrap"><StackItem size="fill"><VStack gap={1}><Heading level={2}>Take a copy</Heading><Text color="secondary">Everything you saved here, in one file.</Text></VStack></StackItem><Button label="Download" onClick={() => toast({ body: 'The template has nothing to download.' })} /></HStack>
      <Divider />
      <HStack gap={4} vAlign="center" wrap="wrap"><StackItem size="fill"><VStack gap={1}><Heading level={2}>Delete everything</Heading><Text color="secondary">Removes your projects and signs you out.</Text></VStack></StackItem><Button label="Delete my data" variant="destructive" onClick={() => setIsSure(true)} /></HStack>
      <AlertDialog isOpen={isSure} onOpenChange={setIsSure} title="Delete all your data?" description="This cannot be undone." cancelLabel="Keep it" actionLabel="Delete all" onAction={() => { setIsSure(false); toast({ body: 'The template deleted nothing.' }); }} />
    </VStack>
  );
}

export default function Settings({ params }: { params: Params }) {
  const part = params.part ?? 'look';
  if (!PARTS.some(([id]) => id === part)) return <Missing />;
  return (
    <Page title="Settings" width="text" bar={<TabList value={part} onChange={(p) => go(p === 'look' ? '/settings' : `/settings/${p}`)}>{PARTS.map(([id, label]) => <Tab key={id} value={id} label={label} />)}</TabList>}>
      {part === 'look' && <Look />}
      {part === 'notifications' && <Notifications />}
      {part === 'data' && <Data />}
    </Page>
  );
}
