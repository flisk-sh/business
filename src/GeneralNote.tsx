// Said wherever a plan is shown: an owner must know when it is Grow's general playbook and not written about their site.
import { Banner } from '@astryxdesign/core/Banner';
import type { Plan } from './api.ts';

export function GeneralNote({ plan }: { plan: Plan }) {
  if (!plan.generic) return null;
  return <Banner status="info" title="This is a general plan" description="The free AI could not write one about your site just now, so fill in the blanks in [brackets]. To try again later, remove the site and add it again." />;
}
