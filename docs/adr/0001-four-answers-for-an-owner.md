# 0001. Flisk Business gives an owner four answers

Status: Accepted (2026-12-22)

## In short

Type your website. You see whether people can find you, and who to contact today. The answers come from Flisk products that already exist. This site keeps only your list of sites and what you ticked off.

## Context

The three doors of Flisk are for everyone, for people who sell something, and for developers ([flisk-sh/.github ADR 0003](https://github.com/flisk-sh/.github/blob/main/docs/adr/0003-product-names.md)). The second door had no page. That ADR also says what version one must do: paste your link, see your visitors, whether AI can find you, and who to contact today.

The owner of a bakery does not know what a README or an SDK is. So this is not the Platform with fewer lines.

## Decision

1. **Questions in the words of an owner**, not names of services: "Can ChatGPT and other AI find you?", "Does your email arrive?".
2. **One thing for today.** The first tab shows one kind of person to write to, with the email ready to change and send. After "I sent it" comes the next one. Nothing is sent for you.
3. **Nothing is built twice.** Flisk Platform does the check and Grow writes the plan. This Worker passes the question on over a private link between Workers. They get the visitor's network address for their own limits, and never who the person is.
4. **Visitors: only what is true today.** The check sees if Flisk Analytics is on the site. It does not show the numbers, because Analytics is by invitation and has no way for another site to ask for one person's numbers. That way needs its own decision in [flisk-sh/connectors](https://github.com/flisk-sh/connectors/tree/main/docs/adr) first.
5. **It works without signing in.** Sign-in is only to keep your sites and your ticks.
6. **What is saved:** the address, the number of the plan and the ticks, in one Durable Object for each person. Plans stay in Grow.
7. The frame, the menu and sign-in come from [flisk-sh/portal-template](https://github.com/flisk-sh/portal-template).

## Considered options

| Option | Good | Bad |
| --- | --- | --- |
| **A. Ask Platform and Grow (chosen)** | One check and one plan maker for all of Flisk | When they are down, so is that part here |
| B. Copy the checks into this repository | No dependency | Two copies of the rule that keeps checks away from private addresses |
| C. Put the Founder and Grow sites in one menu, with links | Ready in an hour | Still five sites to understand |

## Consequences

Good: every fix in Platform or Grow is here the same day.

Bad:

- Grow makes 30 plans a day for everyone. After that, a person gets a general plan with blanks, and this site says so.
- A plan is gone after 30 days, and the ticks for it mean nothing then.
- Visitor numbers open in another site.

## Next

Three real owners use it for a week. What they do decides what comes next, not a longer list of features.
