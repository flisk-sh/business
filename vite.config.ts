import { mergeConfig } from 'vite';
import { portalVite } from './kit/vite.ts';
import { devEnv } from './scripts/dev-env.ts';
import { pages } from './scripts/pages.ts';
import { handle } from './worker/index.ts';

export default mergeConfig(portalVite({ handle, env: devEnv() }), { plugins: [pages()] });
