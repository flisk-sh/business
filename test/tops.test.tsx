// The coloured top of the pages of Flisk Business (docs/adr/0006 of portal-template). Looked at in a browser too: the theme file loads stylesheets, which Bun does not.
import { expect, mock, test } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';

mock.module('../kit/theme.ts', () => ({ theme: {} }));
const { HereContext } = await import('../kit/here.ts');
const { SiteView } = await import('../src/SiteView.tsx');
const { default: portal } = await import('../portal.config.tsx');

const view = (part?: 'today' | 'customers' | 'found') => renderToStaticMarkup(
  <HereContext value={{ name: portal.name, color: portal.color ?? 'blue', picture: 'grow' }}>
    <SiteView part={part} site="corner-bakery.com" plan="" done={[]} onPlan={() => {}} onDone={() => {}} />
  </HereContext>,
);
const titled = (title: string) => new RegExp(`<h1[^>]*>${title}</h1>`);
const letters = 'aria-hidden="true">CB</span>';

test('the top of a page is orange, the colour of Flisk Business', () => {
  expect(view('today')).toContain('data-color="orange"');
});

test('the page of a site shows the letters of its name, as its card does', () => {
  for (const html of [view(), view('today')]) {
    expect(html).toMatch(titled('corner-bakery.com'));
    expect(html).toContain(letters);
    expect(html).not.toContain('icons/grow.svg');
  }
});

test('the other screens of a site have their own title, and the picture of their row in the menu', () => {
  for (const [html, title] of [[view('customers'), 'Customers'], [view('found'), 'Can people find you']] as const) {
    expect(html).toMatch(titled(title));
    expect(html).toContain('icons/grow.svg');
    expect(html).not.toContain(letters);
  }
});
