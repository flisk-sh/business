// The Worker of this portal. The kit does sign-in and the checks; "api" is what this portal adds for signed-in people.
import { createWorker } from '../kit/server/portal.ts';

export default createWorker({ slug: 'portal-template' });
