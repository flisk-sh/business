# Flisk Business

Get more customers from your website: type the address, see if people and AI can find you, and who to contact today. Live at [business.flisk.si](https://business.flisk.si). Free, and no sign-in to try it.

## Run it

```bash
bun install
bun run dev    # with a stand-in for sign-in and for Grow
bun run check  # lint, types, tests and build
```

## What is where

| | |
| --- | --- |
| `portal.config.tsx` | The menu, the screens and the links |
| `src/` | The screens, made of [Astryx](https://astryx.atmeta.com) only. The lint refuses HTML |
| `src/answers.ts` | The questions about a site, and the words of each answer |
| `worker/` | The Cloudflare Worker: a person's sites, and the calls to Flisk Platform and Grow |
| `kit/` | The frame, the menu, search and sign-in, the same in every Flisk portal. Never edit it here |

`kit/` belongs to [flisk-sh/portal-template](https://github.com/flisk-sh/portal-template). Change it there, then run `bun run kit update` here.

Why it is built this way: [docs/adr/0001](docs/adr/0001-four-answers-for-an-owner.md). What it keeps: [PRIVACY.md](PRIVACY.md).

[MIT](LICENSE)
