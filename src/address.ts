/** "example.com/shop" for what a person typed, or null. This only catches typing mistakes: the services that open the page
 *  have their own rule that keeps them away from private places. */
export function readSite(text: string | null | undefined): string | null {
  const typed = (text ?? '').trim();
  if (!typed || typed.length > 300) return null;
  let u: URL;
  try { u = new URL(/^https?:\/\//i.test(typed) ? typed : `https://${typed}`); } catch { return null; }
  const last = u.hostname.split('.').at(-1) ?? '';
  if (!u.hostname.includes('.') || !/^(xn--[a-z0-9-]+|[a-z]{2,63})$/.test(last) || u.port || u.username || u.password) return null;
  let path = u.pathname;
  while (path.endsWith('/')) path = path.slice(0, -1);
  return u.hostname + path;
}
export const isPlanId = (id: unknown): id is string => typeof id === 'string' && /^[0-9a-f]{12}$/.test(id);
