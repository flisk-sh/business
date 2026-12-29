// A visitor can type as soon as the page opens. One input a page, or the page would jump.
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

test('the website box has the cursor when the page opens', () => {
  expect(readFileSync(new URL('../src/pages/Home.tsx', import.meta.url), 'utf8')).toMatch(/<SiteInput button="Look at my site" hasAutoFocus /);
});
