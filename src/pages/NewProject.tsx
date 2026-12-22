// The "make something" screen: short steps, one question at a time, checked before the next.
import { useState } from 'react';
import { Button } from '@astryxdesign/core/Button';
import { FormLayout } from '@astryxdesign/core/FormLayout';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { MetadataList, MetadataListItem } from '@astryxdesign/core/MetadataList';
import { RadioList, RadioListItem } from '@astryxdesign/core/RadioList';
import { Step, Stepper } from '@astryxdesign/core/Stepper';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useToast } from '@astryxdesign/core/Toast';
import { Page } from '../../kit/Page.tsx';
import { go } from '../../kit/router.ts';

const KINDS = [
  { value: 'have', label: 'I have a website', about: 'Connect it. Nothing on it changes.' },
  { value: 'new', label: 'I need a website', about: 'Describe it and we make a first version.' },
];
const isSite = (s: string) => /^([a-z0-9-]+\.)+[a-z]{2,}$/i.test(s.trim());

export default function NewProject() {
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState('have');
  const [name, setName] = useState('');
  const [site, setSite] = useState('');
  const [isChecked, setIsChecked] = useState(false);
  const isBad = { name: !name.trim(), site: kind === 'have' && !isSite(site) };
  const next = () => {
    if (step === 1 && (isBad.name || isBad.site)) { setIsChecked(true); return; }
    if (step < 2) { setStep(step + 1); return; }
    toast({ body: `${name.trim()} is ready. This is a template, so nothing was saved.` });
    go('/projects');
  };
  return (
    <Page title="New project" trail={[{ label: 'Projects', to: '/projects' }]} width="text">
      <VStack gap={8}>
        <Stepper activeStep={step} onStepClick={(i) => { if (i < step) setStep(i); }} label="Steps">
          <Step step={0} label="Start" /><Step step={1} label="Details" /><Step step={2} label="Check" />
        </Stepper>
        {step === 0 && <RadioList label="What do you have today?" value={kind} onChange={setKind}>{KINDS.map((k) => <RadioListItem key={k.value} value={k.value} label={k.label} description={k.about} />)}</RadioList>}
        {step === 1 && (
          <FormLayout>
            <TextInput label="Name" isRequired value={name} onChange={setName} onEnter={next} placeholder="Corner Bakery" status={isChecked && isBad.name ? { type: 'error', message: 'Write a name. You can change it later.' } : undefined} />
            {kind === 'have' && <TextInput label="Website" type="url" isRequired value={site} onChange={setSite} onEnter={next} placeholder="bakery.com" status={isChecked && isBad.site ? { type: 'error', message: 'Write the address like bakery.com.' } : undefined} />}
          </FormLayout>
        )}
        {step === 2 && <MetadataList><MetadataListItem label="Name">{name}</MetadataListItem><MetadataListItem label="Website">{kind === 'have' ? site : 'We make one'}</MetadataListItem></MetadataList>}
        <HStack gap={2} hAlign="end">
          {step > 0 && <Button label="Back" variant="ghost" onClick={() => setStep(step - 1)} />}
          <Button label={step === 2 ? 'Create project' : 'Next'} variant="primary" onClick={next} />
        </HStack>
      </VStack>
    </Page>
  );
}
