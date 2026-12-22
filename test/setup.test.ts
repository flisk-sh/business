import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { rename } from '../scripts/setup.ts';

test('setup writes the new name and address, and removes the examples', () => {
  const text = "name: 'Portal template', slug: 'portal-template'\n  // examples:start (note)\n  { path: '/examples/x' },\n  // examples:end\nportal-template.flisk.si";
  expect(rename(text, 'Flisk Business', 'business')).toBe("name: 'Flisk Business', slug: 'business'\nbusiness.flisk.si");
});

test('nothing of the template is left in the files that are deployed', () => {
  for (const f of ['portal.config.tsx', 'wrangler.toml', 'index.html', 'worker/index.ts']) {
    expect(rename(readFileSync(f, 'utf8'), 'Flisk Business', 'business')).not.toMatch(/portal.template|examples/i);
  }
});
