# 0003. An owner's AI asks Flisk Business through MCP

Status: Accepted (2026-12-31, by Kate, with [platform ADR 0031](https://github.com/flisk-sh/platform/blob/main/docs/adr/0031-one-main-way-in-for-each-service.md))

## In short

`https://business.flisk.si/mcp` has two tools, `look_at_site` and `customer_plan`. No key, no public API, no SDK.

## Decision

- An owner does not write code, so the one way in for a program is MCP.
- The tools ask Platform and Grow, as the pages do ([0001](0001-four-answers-for-an-owner.md)). Nothing is built twice.
- The server keeps nothing and sends nothing. It does not reach saved sites: those need a sign-in.
- The caller's address goes on to Platform and Grow for their own limits.

## Options

ICE is impact, confidence and ease, each from 1 to 10, multiplied. The scores are our judgement, and nobody has used this yet.

| Option | Impact | Confidence | Ease | ICE | Why |
| --- | --- | --- | --- | --- | --- |
| **A. MCP with two tools** | 7 | 5 | 7 | 245 | An owner's AI can use it |
| B. A public API with a description | 4 | 4 | 6 | 96 | An owner does not call an API |
| C. Nothing | 1 | 6 | 10 | 60 | An agent has to ask the owner to click |

## Consequences

Grow makes 30 plans a day for everybody. Plans asked here count in the same 30.
