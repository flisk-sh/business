// Flisk Business for an owner's AI: its one main way in for a program (flisk-sh/platform ADR 0031). Two tools that ask the same
// services as the pages (docs/adr/0001, 0003). Stateless, plain JSON answers, no key.
import { readSite } from '../src/address.ts';

interface Service { fetch(req: Request): Promise<Response> }
export interface McpEnv { PLATFORM: Service; GROW: Service }

const VERSIONS = ['2026-07-28', '2025-06-18', '2025-03-26', '2024-11-05'];
const INFO = { name: 'flisk-business', title: 'Flisk Business', version: '1.0.0' };
const INSTRUCTIONS = 'For the owner of a small shop, studio or app. look_at_site says whether people and AI can find a website and whether its email and links look right. customer_plan says who to write to first.';
const MAX_BODY = 4096;
const site = { type: 'object', properties: { site: { type: 'string', maxLength: 300, description: 'The website, like example.com' } }, required: ['site'], additionalProperties: false };
export const TOOLS = [
  { name: 'look_at_site', title: 'Look at a website', description: 'Can people and AI find this website, does its email arrive, and does a shared link look right? Each check has a state (ok, bad or unknown) and what to fix.', inputSchema: site, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: true } },
  { name: 'customer_plan', title: 'Who to write to today', description: 'A plan to find the first customers of a website: who buys it, where they are, and emails to send yourself. Nothing is sent for you. It takes up to two minutes. The plans are limited each day; the same site within a day gives the same plan.', inputSchema: site, annotations: { readOnlyHint: true, destructiveHint: false, idempotentHint: false, openWorldHint: true } },
];

const reply = (body: unknown, status = 200) => new Response(body === null ? null : JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'access-control-allow-origin': '*' } });

async function run(name: string, address: string, req: Request, env: McpEnv): Promise<{ text: string; isError?: true }> {
  const ip = req.headers.get('cf-connecting-ip');
  const headers = { 'user-agent': 'flisk-business', ...(ip && { 'cf-connecting-ip': ip }) };
  const plan = name === 'customer_plan';
  const service = plan ? 'Grow' : 'The check';
  try {
    const res = plan
      ? await env.GROW.fetch(new Request('https://grow.flisk.si/api/plan', { method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, body: JSON.stringify({ url: `https://${address}` }) }))
      : await env.PLATFORM.fetch(new Request(`https://platform.flisk.si/api/check?${new URLSearchParams({ site: address })}`, { headers }));
    const text = await res.text();
    if (res.ok) return { text };
    return { text: res.status === 429 ? `${service} is used up for now. Try again later.` : `${service} did not answer (${res.status}). Try again in a minute.`, isError: true };
  } catch (e) {
    console.error('service failed', service, e instanceof Error ? e.name : 'unknown');
    return { text: `${service} did not answer. Try again in a minute.`, isError: true };
  }
}

export async function mcp(req: Request, env: McpEnv): Promise<Response> {
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: { 'access-control-allow-origin': '*', 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type, accept, mcp-protocol-version, mcp-method, mcp-session-id' } });
  if (req.method !== 'POST') return new Response('Send POST. Flisk Business MCP server: add https://business.flisk.si/mcp to your AI app.\n', { status: 405, headers: { allow: 'POST', 'content-type': 'text/plain; charset=utf-8' } });
  const fail = (id: unknown, code: number, message: string, status = 200) => reply({ jsonrpc: '2.0', id: id ?? null, error: { code, message } }, status);
  if (Number(req.headers.get('content-length') || 0) > MAX_BODY) return fail(null, -32600, 'Too large.', 413);
  const raw = await req.text();
  if (raw.length > MAX_BODY) return fail(null, -32600, 'Too large.', 413);
  let msg: { id?: unknown; method?: unknown; params?: { name?: unknown; arguments?: { site?: unknown }; protocolVersion?: unknown } };
  try { msg = JSON.parse(raw); } catch { return fail(null, -32700, 'Not JSON.', 400); }
  // One message a request: each tool call asks another service.
  if (!msg || typeof msg !== 'object' || Array.isArray(msg) || typeof msg.method !== 'string') return fail(null, -32600, 'Send one JSON-RPC message.', 400);
  const { id, method, params } = msg;
  if (id === undefined) return reply(null, 202);
  const ok = (result: object) => reply({ jsonrpc: '2.0', id, result });
  if (method === 'initialize') {
    const asked = String(params?.protocolVersion ?? '');
    return ok({ protocolVersion: VERSIONS.slice(1).includes(asked) ? asked : VERSIONS[1], capabilities: { tools: {} }, serverInfo: INFO, instructions: INSTRUCTIONS });
  }
  if (method === 'server/discover') return ok({ resultType: 'complete', supportedVersions: VERSIONS, capabilities: { tools: {} }, serverInfo: INFO, instructions: INSTRUCTIONS });
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({ tools: TOOLS });
  if (method !== 'tools/call') return fail(id, -32601, 'Unknown method.');
  const tool = TOOLS.find((t) => t.name === params?.name);
  if (!tool) return fail(id, -32602, 'Unknown tool.');
  const address = readSite(typeof params?.arguments?.site === 'string' ? params.arguments.site : undefined);
  if (!address) return ok({ content: [{ type: 'text', text: 'That does not look like a website address. Send one like example.com.' }], isError: true });
  const { text, isError } = await run(tool.name, address, req, env);
  return ok({ content: [{ type: 'text', text }], ...(isError && { isError }) });
}
