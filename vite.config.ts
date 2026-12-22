import { portalVite } from './kit/vite.ts';
import worker from './worker/index.ts';

export default portalVite({ handle: worker.handle });
