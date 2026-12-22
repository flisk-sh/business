# 0001. One template, and one kit that every portal shares

Status: Accepted (2026-12-22)

## In short

Flisk Platform and Flisk Business are both a menu, a list of things and some settings. They start from this template, so they look like one family. The shared part is the folder `kit/`, which has one source: this repository.

## Context

A GitHub template copies its files once. After that, a fix in the template does not reach the portals made from it, and two copies drift apart. The rule in Flisk is that a file used in several repositories is never pasted by hand (flisk-sh/gel ADR 0014).

## Decision

1. This repository is a GitHub template. `bun run setup "Flisk Business" business` turns a new copy into a portal.
2. `kit/` holds everything that must be the same: the frame, the menu, search, sign-in, light and dark, the page layout, the empty and failed screens, the chart, the lint rules and the Worker side of sign-in.
3. A portal owns the rest: `portal.config.tsx` (name, menu, screens), `src/` and `worker/`.
4. Nobody edits `kit/` in a portal. The file `kit/KIT` holds a fingerprint, and a test fails when the folder does not match it.
5. A change goes into this repository first. In a portal, `bun run kit update` takes it. A weekly check in each portal turns red when its kit is behind.

## Considered options

- **A package on npm.** The cleanest for updates. It needs a publishing token and a release for each small fix, and the lint rules and the Worker code would be packages too. Worth another look at four portals.
- **One repository with all portals in it.** No copies at all. Platform and Business deploy on their own today, and one broken check would stop both.
- **GEL's shared files.** Made for one file with a marker on its first line. The kit is a folder that changes often, and each change would need a GEL release.
- **Copy and forget.** This is what a template does without rule 4 and 5, and why the portals would look different within a month.

## Consequences

Good: a better sidebar is made once. A new portal is a name, a menu and its screens.

Bad: a portal gets an update as a commit, not by itself. Until the first two portals exist, the update is a command and not a job.
