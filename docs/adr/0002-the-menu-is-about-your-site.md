# 0002. The menu is about the site you chose

Status: Accepted (2026-12-25)

## In short

You choose your site once, on top of the menu. Under it are its three screens: Today, Customers, and Can people find you. This is the menu of every Flisk portal ([portal-template ADR 0005](https://github.com/flisk-sh/portal-template/blob/main/docs/adr/0005-the-menu-is-about-one-chosen-thing.md)).

## Context

The menu listed every saved site, and the parts of a site were tabs inside its page. The answers about the site stood under the email of the day, so an owner had to scroll past the work to see them. Flisk Platform has a better menu since the same day: one thing is chosen, and the menu is about it.

## Decision

1. The choice on top of the menu replaces the list "Your sites". Home still lists all sites with what each one needs.
2. The tabs of a saved site become screens with their own address. `/site/:id` is still the first one, so old links work.
3. **Today** has one thing to do, the person to contact now. How the site looks to others is one line under the title there, and has its own screen, **Can people find you**.
4. A first look at a site without signing in keeps its tabs. Nothing is saved yet, so there is nothing to choose.
5. Customers and Can people find you are in the menu for everyone. With no site chosen, or signed out, pressing one asks which site.

## Consequences

Good: a person who knows Platform knows Business. A new part, such as visitor numbers, is one line in the menu.

Bad: with one site, the choice on top has one entry.
