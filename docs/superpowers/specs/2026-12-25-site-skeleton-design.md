# Site skeleton (TR-73)

Approved 25 Dec 2026.

**Intent:** a static, SEO-first site where adding a `tools/<slug>/` folder adds a page, so later
milestones only add tools and never touch page code.

**Pages:** `/` (headline, privacy promise, tools by category), `/category/<slug>/` (intro and its
tools), `/tools/<slug>/` (title, privacy line, tool area placeholder, FAQ).

**Constraints:** static output, ₹0, works on mobile Chrome, no claim that a tool works before it does.

## Approaches

1. **Pages built from manifests (picked):** Astro content collections read `tools/*/tool.json` and
   `faq.md`. A wrong manifest stops the build.
2. Hand-written pages: quicker once, redone for every tool.
3. Full page generator with sitemap and FAQ markup: that is TR-89 in M3.

## Choices

- `/tools/` and `/category/` prefixes, so tool names never clash with pages like `/privacy`.
- `noindex` on every page until the first tools work in M1.
- Plain CSS; no Tailwind. No React until a tool needs an island.
- TypeScript 6, because `@astrojs/check` does not support 7 yet.

**Not included:** branding, sitemap and FAQ markup (TR-89), full manifest schema (TR-88),
deployment (TR-74).
