import { expect, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import type { Plan } from '../src/api.ts';
import { GeneralNote } from '../src/GeneralNote.tsx';

const plan: Plan = { product: 'p', buyers: 'b', pitch: 'i', today: 't', places: [], emails: [], posts: [], listings: [] };

test('a general plan says it has blanks, a written plan says nothing', () => {
  expect(renderToStaticMarkup(<GeneralNote plan={{ ...plan, generic: true }} />)).toContain('This is a general plan');
  expect(renderToStaticMarkup(<GeneralNote plan={plan} />)).toBe('');
});
