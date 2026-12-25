// The questions about a site, each with its answer and one button.
import { Button } from '@astryxdesign/core/Button';
import { Icon } from '@astryxdesign/core/Icon';
import { List, ListItem } from '@astryxdesign/core/List';
import { Spinner } from '@astryxdesign/core/Spinner';
import { HStack, VStack } from '@astryxdesign/core/Stack';
import { StatusDot, type StatusDotVariant } from '@astryxdesign/core/StatusDot';
import { Heading, Text } from '@astryxdesign/core/Text';
import { useMediaQuery } from '@astryxdesign/core/hooks';
import type { Results } from './api.ts';
import { answers, type Answer, type State } from './answers.ts';

const DOT: Record<State, StatusDotVariant> = { good: 'success', fix: 'warning', none: 'neutral', wait: 'neutral', unknown: 'neutral' };

function Word({ a }: { a: Answer }) {
  if (a.state === 'wait') return <Spinner size="sm" aria-label={`${a.question} ${a.word}`} />;
  return <HStack gap={2} vAlign="center"><StatusDot variant={DOT[a.state]} label={a.word} /><Text type="supporting" hasTabularNumbers>{a.word}</Text></HStack>;
}

export function AnswerList({ hasHeading = true, ...known }: { site: string; results: Results; busy: boolean; hasHeading?: boolean }) {
  const isPhone = useMediaQuery('(max-width: 767px)');
  return (
    <List hasDividers edge="flush" header={hasHeading && <VStack gap={0.5}><Heading level={2}>Can people find you?</Heading><Text color="secondary">What we saw on your site just now</Text></VStack>}>
      {answers(known).map((a) => {
        const button = a.link && a.state !== 'wait' && a.state !== 'unknown' && <Button size="sm" label={a.link.label} aria-label={`${a.link.label}: ${a.question}`} href={a.link.href} target="_blank" rel="noopener" />;
        return (
          <ListItem key={a.id} startContent={<Icon icon={a.icon} />} label={<Text weight="semibold">{a.question}</Text>}
            description={isPhone ? <VStack gap={2} hAlign="start"><Text type="supporting" color="secondary">{a.text}</Text><Word a={a} />{button}</VStack> : a.text}
            endContent={isPhone ? undefined : <HStack gap={4} vAlign="center"><Word a={a} />{button}</HStack>} />
        );
      })}
    </List>
  );
}
