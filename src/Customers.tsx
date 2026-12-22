// The plan from Grow: who to write to today, then everybody else, where they are, and what to post.
import { useState } from 'react';
import { Badge } from '@astryxdesign/core/Badge';
import { Banner } from '@astryxdesign/core/Banner';
import { Button } from '@astryxdesign/core/Button';
import { Card } from '@astryxdesign/core/Card';
import { CheckboxInput } from '@astryxdesign/core/CheckboxInput';
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { Heading, Text } from '@astryxdesign/core/Text';
import { TextArea } from '@astryxdesign/core/TextArea';
import { TextInput } from '@astryxdesign/core/TextInput';
import { useClipboard } from '@astryxdesign/core/hooks';
import { CheckIcon, ClipboardIcon } from '@heroicons/react/24/outline';
import type { Email, Place, Plan, Post } from './api.ts';
import { nextEmail, tick, toggle } from './steps.ts';

interface Ticks { done: string[]; onDone: (done: string[]) => void }

function Copy({ text, label = 'Copy' }: { text: string; label?: string }) {
  const { copy, isCopied } = useClipboard({ announce: 'Copied' });
  return <Button size="sm" label={isCopied ? 'Copied' : label} icon={<Icon icon={isCopied ? CheckIcon : ClipboardIcon} size="sm" />} onClick={() => { void copy(text); }} />;
}

/** The email can be changed before it is copied: a plan is a draft, and an email in the owner's own words works better. */
function EmailDraft({ email, isDone, onDone }: { email: Email; isDone: boolean; onDone: () => void }) {
  const [subject, setSubject] = useState(email.subject);
  const [body, setBody] = useState(email.body);
  return (
    <VStack gap={4}>
      {email.find && <Text><Text weight="semibold">Where to find them: </Text>{email.find}</Text>}
      <TextInput label="Subject" value={subject} onChange={setSubject} width="100%" />
      <TextArea label="Email" value={body} onChange={setBody} rows={7} width="100%" />
      <HStack gap={2} wrap="wrap">
        <Copy label="Copy the email" text={`${subject}\n\n${body}`} />
        <Button size="sm" label="Open in my email" href={`mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`} />
        <Button size="sm" variant={isDone ? 'secondary' : 'primary'} label={isDone ? 'Not sent yet' : 'I sent it'} onClick={onDone} />
      </HStack>
    </VStack>
  );
}

export function Today({ plan, done, onDone }: { plan: Plan } & Ticks) {
  const next = nextEmail(plan, done);
  if (!next) return <Banner status="success" title="You wrote to everyone on the list" description="Look at the answers, then post in one of the places below." />;
  const { i, email } = next;
  return (
    <VStack gap={3}>
      <VStack gap={0.5}><Heading level={2}>Contact today</Heading><Text color="secondary">{`One kind of person at a time: ${i + 1} of ${plan.emails.length}`}</Text></VStack>
      <Card padding={5}>
        <VStack gap={4}>
          <Heading level={3}>{email.to}</Heading>
          <EmailDraft key={i} email={email} isDone={false} onDone={() => onDone(toggle(done, tick('email', i)))} />
        </VStack>
      </Card>
    </VStack>
  );
}

const isWeb = (url: string) => /^https:\/\//.test(url);

function Places({ title, about, kind, places, done, onDone }: { title: string; about: string; kind: 'place' | 'listing'; places: Place[] } & Ticks) {
  if (!places.length) return null;
  return (
    <List hasDividers edge="flush" header={<VStack gap={0.5}><Heading level={2}>{title}</Heading><Text color="secondary">{about}</Text></VStack>}>
      {places.map((p, i) => {
        const t = tick(kind, i);
        return (
          <ListItem key={t} startContent={<CheckboxInput label={`Done: ${p.name}`} isLabelHidden value={done.includes(t)} onChange={() => onDone(toggle(done, t))} />}
            label={<Text weight="semibold">{p.name}</Text>} description={p.why}
            endContent={isWeb(p.url) ? <Button size="sm" label="Open" aria-label={`Open ${p.name}`} href={p.url} target="_blank" rel="noopener" /> : undefined} />
        );
      })}
    </List>
  );
}

function Posts({ posts, done, onDone }: { posts: Post[] } & Ticks) {
  if (!posts.length) return null;
  return (
    <List hasDividers edge="flush" header={<VStack gap={0.5}><Heading level={2}>What to post</Heading><Text color="secondary">Change the words so they sound like you</Text></VStack>}>
      {posts.map((p, i) => {
        const t = tick('post', i);
        return (
          <ListItem key={t} startContent={<CheckboxInput label={`Done: ${p.where}, ${p.title}`} isLabelHidden value={done.includes(t)} onChange={() => onDone(toggle(done, t))} />}
            label={<HStack gap={2} vAlign="center" wrap="wrap"><Text weight="semibold">{p.title}</Text><Badge label={p.where} /></HStack>} description={p.body}
            endContent={<Copy text={`${p.title}\n\n${p.body}`} />} />
        );
      })}
    </List>
  );
}

export function Customers({ plan, ...ticks }: { plan: Plan } & Ticks) {
  const { done, onDone } = ticks;
  const [open, setOpen] = useState<number | null>(null);
  return (
    <VStack gap={8}>
      {plan.generic && <Banner status="info" title="This is a general plan" description="The free AI is used up for today, so this one has blanks in [brackets] for you to fill in. Make a new plan tomorrow to get one about your site." />}
      <VStack gap={2}>
        <Heading level={2}>Who buys from you</Heading>
        <Text>{plan.buyers}</Text>
        <Text color="secondary">{`In one line: ${plan.pitch}`}</Text>
      </VStack>
      <List hasDividers edge="flush" header={<VStack gap={0.5}><Heading level={2}>Who to write to</Heading><Text color="secondary">Tick each one after you write</Text></VStack>}>
        {plan.emails.map((e, i) => {
          const t = tick('email', i);
          return (
            <ListItem key={t} startContent={<CheckboxInput label={`Sent: ${e.to}`} isLabelHidden value={done.includes(t)} onChange={() => onDone(toggle(done, t))} />}
              label={<Text weight="semibold">{e.to}</Text>} description={open === i ? <EmailDraft email={e} isDone={done.includes(t)} onDone={() => onDone(toggle(done, t))} /> : e.subject}
              endContent={<Button size="sm" label={open === i ? 'Close' : 'Email'} aria-label={`${open === i ? 'Close' : 'Email'}: ${e.to}`} aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} />} />
          );
        })}
      </List>
      <Places title="Where they are" about="Read the rules of each place before you post" kind="place" places={plan.places} {...ticks} />
      <Posts posts={plan.posts} {...ticks} />
      <Places title="Where to list your site" about="Free lists where people look for something new" kind="listing" places={plan.listings} {...ticks} />
    </VStack>
  );
}
