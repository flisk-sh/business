import { expect, test } from 'bun:test';
import worker from '../worker/index.ts';
import { mcp, TOOLS } from '../worker/mcp.ts';

const asked: string[] = [];
const service = (status: number, body: string) => ({ fetch: async (req: Request) => { asked.push(`${req.method} ${req.url} ${req.method === 'POST' ? await req.text() : ''}`.trim()); return new Response(body, { status }); } });
const env = { PLATFORM: service(200, '{"check":"site","state":"ok"}'), GROW: service(429, '{}') };
const send = async (body: unknown) => {
  const res = await mcp(new Request('https://business.flisk.si/mcp', { method: 'POST', body: JSON.stringify(body) }), env);
  return { status: res.status, body: (res.status === 202 ? {} : await res.json()) as { result: { tools: { name: string }[]; content: { text: string }[]; isError?: boolean } } };
};
const call = (name: string, site: string) => send({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name, arguments: { site } } });

test('lists the two tools without a key', async () => {
  const { body } = await send({ jsonrpc: '2.0', id: 1, method: 'tools/list' });
  expect(body.result.tools.map((t: { name: string }) => t.name)).toEqual(['look_at_site', 'customer_plan']);
  expect(TOOLS).toHaveLength(2);
  expect((await send({ jsonrpc: '2.0', method: 'notifications/initialized' })).status).toBe(202);
});

test('a look asks Platform about the address', async () => {
  asked.length = 0;
  const { body } = await call('look_at_site', 'https://Example.com/shop');
  expect(body.result.content[0]?.text).toContain('"state":"ok"');
  expect(asked[0]).toContain('https://platform.flisk.si/api/check?site=example.com');
});

test('a used-up plan and a bad address are said to the model, and a bad address asks nobody', async () => {
  asked.length = 0;
  expect((await call('customer_plan', 'example.com')).body.result).toMatchObject({ isError: true, content: [{ text: 'Grow is used up for now. Try again later.' }] });
  asked.length = 0;
  expect((await call('look_at_site', 'not a site')).body.result.isError).toBe(true);
  expect(asked).toEqual([]);
});

test('the worker serves /mcp to a program that is not one of our pages', async () => {
  const res = await worker.fetch(new Request('https://business.flisk.si/mcp', { method: 'POST', body: JSON.stringify({ jsonrpc: '2.0', id: 1, method: 'ping' }) }), env as never);
  expect(res.status).toBe(200);
});
