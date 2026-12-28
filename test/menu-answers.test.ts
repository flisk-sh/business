// The menu says what the live check and the person's own list said, and nothing before that.
import { expect, test } from 'bun:test';
import { customersSignal, foundSignal, siteAlert } from '../src/menu.ts';

const ok = { check: 'x', state: 'ok', score: 95 };
const site = { check: 'site', state: 'ok', analytics: { found: true } };

test('nothing is said before a check ran, or when a part of it did not answer', () => {
  expect(foundSignal('a.com', { results: {}, busy: false })).toBeUndefined();
  expect(foundSignal('a.com', { results: { site, citable: ok, preview: ok, mail: { check: 'mail', state: 'late' } }, busy: false })).toBeUndefined();
  expect(foundSignal('a.com', { results: {}, busy: true })?.text).toBe('Looking…');
});

test('the check is said in a few words', () => {
  expect(foundSignal('a.com', { results: { site, citable: { ...ok, score: 20 }, preview: ok, mail: ok }, busy: false })).toEqual({ text: '1 to fix', tone: 'warn' });
  expect(foundSignal('a.com', { results: { site, citable: ok, preview: ok, mail: ok }, busy: false })).toEqual({ text: 'Good', tone: 'good' });
});

test('the plan says what is ticked off', () => {
  expect(customersSignal({ plan: '', done: [] })?.text).toBe('No plan yet');
  expect(customersSignal({ plan: 'p', done: ['a', 'b'] })).toEqual({ text: '2 done', tone: 'good' });
  expect(customersSignal({ plan: 'p', done: [] })).toBeUndefined();
});

test('only a site that does not open is an alert', () => {
  const one = { id: 'a', site: 'a.com' };
  expect(siteAlert(one, { results: { site: { check: 'site', state: 'bad', message: 'It answered 500.' } }, busy: false })).toMatchObject({ title: 'a.com does not open', detail: 'It answered 500.', to: '/site/a/found' });
  expect(siteAlert(one, { results: { site }, busy: false })).toBeUndefined();
});
