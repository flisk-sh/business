# Portal template

The start of every Flisk portal: Flisk Platform, Flisk Business and the next one. A sidebar, search, sign-in, light and dark, tables, charts, forms and settings, made of [Astryx](https://astryx.atmeta.com) and nothing else. HTML is not allowed, and the lint makes sure.

![The home screen of the template](docs/home.png)

## Make a portal

1. Press **Use this template** on GitHub.
2. In your copy:

```bash
bun install
bun run setup "Flisk Business" business
bun run dev
```

`setup` writes the name and the address, and removes the examples. Change the sample screens in `src/pages/` into your own.

## Look at it first

```bash
bun install
bun run dev
```

Open the address it prints. **What Astryx offers** in the menu shows the twelve things a sidebar can do, the frames, the kinds of pages, and the loading, empty and failed screens.

## Add a screen

One file in `src/pages/`:

```tsx
import { Text } from '@astryxdesign/core/Text';
import { Page } from '../../kit/Page.tsx';

export default function Domains() {
  return <Page title="Domains" about="The addresses of your sites."><Text>None yet.</Text></Page>;
}
```

Two lines in `portal.config.tsx`, one in `screens` and one in `menu`. Search finds it by itself. A menu item without a screen stops the build's tests.

Do not start from an empty file: **Page kinds** in the menu says which of the 58 Astryx pages answers which question.

## What is where

| | |
| --- | --- |
| `portal.config.tsx` | The portal's name, menu, main button and screens |
| `src/pages/` | The screens. Yours |
| `worker/index.ts` | The API for signed-in people. Yours |
| `kit/` | The same in every portal. Change it here, never in a portal |

In a portal, `bun run kit update` takes the newest kit.

## The rules

`bun run check` runs the lint, the types, the tests and the build.

- No HTML, no `className`, no `style`, no stylesheet, no other UI library. Comments cannot switch this off.
- Need something? `bunx astryx search "date range"`.

The reasons are in [docs/adr](docs/adr): [one kit](docs/adr/0001-one-template-one-kit.md), [only Astryx](docs/adr/0002-only-astryx.md), [one frame](docs/adr/0003-one-shell.md), [sign-in](docs/adr/0004-sign-in-comes-with-the-kit.md).

Looking for API keys and a metered proxy in front of a model? That is [flisk-template-portal](https://github.com/flisk-sh/flisk-template-portal).

MIT
