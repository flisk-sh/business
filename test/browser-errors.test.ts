// A page that breaks in the browser reaches Flisk Traces (flisk-sh/gel ADR 0098): the page loads the reporter and the Worker serves it.
import { expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import worker from '../worker/index';

test('the page loads the reporter, and the Worker serves it', async () => {
  expect(readFileSync('index.html', 'utf8')).toContain('<script src="/api/trace.js" defer></script>');
  const res = await worker.fetch(new Request('https://business.flisk.si/api/trace.js'), {} as never);
  expect(await res.text()).toContain("sendBeacon('/api/trace'");
});

test('a report carries no words of the message', async () => {
  const { browserProblem } = await import('../kit/server/trace.js');
  const row = browserProblem(JSON.stringify({ name: 'TypeError', message: "Cannot read properties of undefined (reading 'privateDraft42')", page: '/' }));
  expect(row?.why).toBe('browser: TypeError: read of a missing value');
  expect(JSON.stringify(row)).not.toContain('privateDraft42');
});
