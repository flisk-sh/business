// The questions an owner has about their site, and what the live check says to each. An answer comes only from a check that has run.
import type { IconType } from '@astryxdesign/core/Icon';
import { ChatBubbleLeftRightIcon, EnvelopeIcon, ShareIcon, UsersIcon } from '@heroicons/react/24/outline';
import type { Result, Results } from './api.ts';

export type State = 'good' | 'fix' | 'none' | 'wait' | 'unknown';
export interface Answer { id: string; question: string; icon: IconType; state: State; text: string; word: string; link?: { label: string; href: string } }
interface Known { site: string; results: Results; busy: boolean }

const WAIT = { state: 'wait', text: 'Looking…', word: 'Looking' } as const;
const GOOD = 80;

type Said = Pick<Answer, 'state' | 'text' | 'word' | 'link'>;

function scored(r: Result | undefined, href: string, busy: boolean, good: string, bad: string): Said {
  if (!r) return busy ? WAIT : { state: 'unknown', text: 'Not checked yet', word: 'Not checked' };
  if (r.state !== 'ok' || r.score === undefined) return { state: 'unknown', text: r.message ?? 'No answer right now', word: 'Not checked' };
  const isGood = r.score >= GOOD;
  const fix = r.fixes?.length ? ` ${isGood ? 'To make it better' : 'First'}: ${r.fixes[0]}.` : '';
  return { state: isGood ? 'good' : 'fix', text: (isGood ? good : bad) + fix, word: `${Math.round(r.score)} of 100`, link: { label: isGood ? 'Details' : 'How to fix', href } };
}

function visitors({ results, busy }: Known): Said {
  const r = results.site;
  if (!r) return busy ? WAIT : { state: 'unknown', text: 'Not checked yet', word: 'Not checked' };
  if (r.state !== 'ok') return { state: 'unknown', text: 'Your site did not open, so we could not look', word: 'Not checked' };
  if (r.analytics?.found) return { state: 'good', text: 'Flisk Analytics counts your visitors', word: 'Counting', link: { label: 'See the numbers', href: 'https://analytics.flisk.si/' } };
  return { state: 'none', text: 'Flisk Analytics is not on your site. It is open by invitation for now', word: 'Not counted', link: { label: 'About', href: 'https://analytics.flisk.si/' } };
}

export function answers(known: Known): Answer[] {
  const { site, results, busy } = known;
  const host = site.split('/')[0] ?? '';
  const mail = results.mail;
  return [
    { id: 'visitors', question: 'Do you see your visitors?', icon: UsersIcon, ...visitors(known) },
    { id: 'citable', question: 'Can ChatGPT and other AI find you?', icon: ChatBubbleLeftRightIcon, ...scored(results.citable, `https://citable.flisk.si/${host}`, busy, 'AI can read your site and name it in answers.', 'AI has trouble reading your site.') },
    { id: 'preview', question: 'Does your link look good when shared?', icon: ShareIcon, ...scored(results.preview, 'https://link-preview.flisk.si/', busy, 'It shows a title and a picture in chats and posts.', 'It looks broken or empty in chats and posts.') },
    { id: 'mail', question: 'Does your email arrive?', icon: EnvelopeIcon, ...(mail?.none ? { state: 'none' as const, text: 'This address has no email of its own', word: 'No email' } : scored(mail, 'https://mail-score.flisk.si/', busy, 'Your email is set up well.', 'Your email may land in spam.')) },
  ];
}

/** The line under the site's name. */
export function summary({ site, results, busy }: Known): string {
  const r = results.site;
  if (r?.state === 'bad') return r.message ?? 'Your site does not open.';
  if (busy) return 'Looking at your site…';
  const all = answers({ site, results, busy });
  const fix = all.filter((a) => a.state === 'fix').length;
  if (fix) return `${fix} ${fix === 1 ? 'thing' : 'things'} to fix.`;
  return all.some((a) => a.state === 'unknown') ? 'We could not check everything right now.' : 'Nothing urgent to fix.';
}
