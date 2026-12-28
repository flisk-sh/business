import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import portal from '../portal.config.tsx';
import { NAMED, pageFiles, PAGES } from '../scripts/pages.ts';

const index = readFileSync('index.html', 'utf8');
const files = pageFiles(index);

test('every screen has a file, so only a real address answers 200', () => {
  const paths = portal.screens.map((s) => s.path).filter((p) => p !== '/');
  expect([...PAGES].sort()).toEqual(paths.filter((p) => !p.includes(':')).sort());
  expect([...NAMED].sort()).toEqual([...new Set(paths.filter((p) => p.includes(':')).map((p) => p.slice(0, p.indexOf('/:'))))].sort());
  const redirects = readFileSync('public/_redirects', 'utf8');
  for (const named of NAMED) expect(redirects).toContain(`${named}/* ${named} 200\n`);
});

test('a page names its own address, and a wrong address names none', () => {
  for (const page of PAGES) expect(files[`${page.slice(1)}.html`]).toContain(`<link rel="canonical" href="https://business.flisk.si${page}">`);
  for (const name of [...NAMED.map((n) => `${n.slice(1)}.html`), '404.html']) expect(files[name]).not.toContain('rel="canonical"');
  expect(files['404.html']).toContain('<meta name="robots" content="noindex">');
  expect(readFileSync('wrangler.toml', 'utf8')).toContain('not_found_handling = "404-page"');
});

test('the page says what it does without JavaScript, and has a share image', () => {
  const text = /<noscript>([\s\S]*)<\/noscript>/.exec(index)![1]!.replace(/<style>[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  expect(text.trim().split(/\s+/).length).toBeGreaterThanOrEqual(50);
  expect(index).toContain('<meta property="og:image" content="https://business.flisk.si/og.png">');
  const png = readFileSync('public/og.png');
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630]);
});
