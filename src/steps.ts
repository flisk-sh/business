// Which of the people and places in a plan are done. A tick is "email:0" or "place:3": the kind and its number in the plan.
import type { Plan } from './api.ts';

export const tick = (kind: 'email' | 'place' | 'post' | 'listing', i: number) => `${kind}:${i}`;
export const toggle = (done: string[], t: string) => (done.includes(t) ? done.filter((d) => d !== t) : [...done, t]);

/** The first kind of person not written to yet, or null when all are done. */
export const nextEmail = (plan: Plan, done: string[]) => {
  const i = plan.emails.findIndex((_, n) => !done.includes(tick('email', n)));
  const email = plan.emails[i];
  return email ? { i, email } : null;
};
