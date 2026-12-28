import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';

test('a new account with no site sees what it gets, not only an empty box', () => {
  const home = readFileSync(new URL('../src/pages/Home.tsx', import.meta.url), 'utf8');
  expect(home).toContain('{whatYouGet()}</VStack>');
});
