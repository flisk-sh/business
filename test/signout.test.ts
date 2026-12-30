// The kit's sign out has two addresses: the new one, and the old one for a page opened before the move.
import { expect, test } from 'bun:test';
import { createWorker, type PortalEnv } from '../kit/server/portal.ts';

const origin = 'https://business.flisk.si';
const env = { PUBLIC_ORIGIN: origin, LOGIN_ORIGIN: 'https://login.flisk.si', LOGIN_PUBLIC_KEY: '', SESSION_SECRET: 'test-only' } as PortalEnv;
const worker = createWorker({ slug: 'business' });

test('both sign-out addresses clear the cookie', async () => {
  for (const path of ['/auth/signout', '/auth/logout']) {
    const res = await worker.handle(new Request(origin + path, { method: 'POST', headers: { origin } }), env);
    expect(res.headers.getSetCookie().join()).toContain('__Host-flisk_business=;');
  }
});
