# Unscuff design

Redesigned 26 Dec 2026 as a modern web app (it replaced the red account-book look). Every page follows
this. The values live in `apps/web/src/styles/global.css`; if the two disagree, the CSS is right and
this file needs a fix.

**Idea:** a clean sheet. Grey canvas, white cards, and one bright green stage where a messy table is
wiped clean.
Home and tool pages share one shape: a centred heading, then the green stage with the real thing on it.
**Feel:** seamless, fast, intriguing and smooth to use, not only good to look at. If a screen starts to
look old or decorated, take things away.

## Colours

| Token                    | Value                 | Use                                                    |
| ------------------------ | --------------------- | ------------------------------------------------------ |
| `background`             | `#f4f5f3`             | The page                                               |
| `card`                   | `#fff`                | Cards, tables, inputs                                  |
| `primary` / `press`      | `#101512` / `#2c352f` | Buttons, the chosen tab, pill or column / button hover |
| `stage`                  | `#3ddc84`             | The stage, the wipe line and the logo                  |
| `green`                  | `#08773f`             | Icons, the join line, the privacy line                 |
| `match` / `match-strong` | `#d6f8e3` / `#97eab7` | A matching or changed cell / the one pointed at        |
| `secondary`              | `#eceeea`             | Hover, columns from the second file                    |
| `muted-foreground`       | `#58605b`             | Second line of text                                    |
| `border` / `input`       | `#dfe2dd` / `#7c857f` | Quiet lines / edges of things you can press            |

Black is anything you press. Green marks data that matched or changed, so a value without a match is
never green.

## Logo

The owner's logo shapes in the site's colours, in `apps/web/public`: `logo.svg` (header, 30px tall),
`favicon.svg` (browser tab) and `apple-touch-icon.png` (phone home screen). The U is `primary`, or white on
the black icon. The two pieces snapping into place are `stage` green.

## Shared pieces

Defined once in `global.css`; pages never write these by hand.

| Name                  | Use                                                         |
| --------------------- | ----------------------------------------------------------- |
| `.btn`                | The main action, as a link or a button                      |
| `.btn` `.btn-outline` | A second action                                             |
| `.card`               | Any white box                                               |
| `.pill`               | One choice in a row: a link to the current page, or a radio |
| `.segments`           | Two or three choices with a sliding thumb                   |
| `.icon-tile`          | The small green square behind an icon                       |
| `.stage`              | The green panel, one per page                               |
| `.lead`               | The line under a page heading                               |

`design.test.mjs` fails if a page has its own colour, text size, corner, button or card, or skips the shared
layout.

## Type

Figtree, one self-hosted variable file (19 KB for every weight, plus 9 KB when ₹ is on the page).
Weights 400, 500 and 600 only.

| Role                 | Size                                       |
| -------------------- | ------------------------------------------ |
| Home heading         | 38px on phones, up to 72px, tracking -3.5% |
| Page heading         | 38px on phones, up to 56px                 |
| Section heading      | 24px, 28px from 768px wide                 |
| Lead line            | 18px, 20px on the home page                |
| Body, tool names     | 17px                                       |
| Tables, second lines | 15px, the smallest size we use             |

## Spacing and shape

- Steps of 4px. Sections 40px apart on phones, 56px from 768px wide.
- Content up to 1200px wide, side padding 16px or 32px.
- Corners: 12px for controls, 20px for cards, 28px for the stage, full for pills.
- Cards have a thin border. Only the card on the stage and the search results float on a shadow.
- Anything you can press is at least 44px tall; main buttons 52px; home search 64px.
- Focus ring: 3px `primary`, 3px away.

## Motion

- Hover 150ms, things that appear 240ms, the join line 480ms, the wipe 600 to 900ms. Nothing loops.
- Boxes that become something else on the same page morph (320ms), they don’t jump.
- The wipe is the signature: a green line crosses the table and leaves the clean version behind it.
- A control never moves from under the pointer or finger.
- All of it is off when the visitor asks for reduced motion.

## Rules that keep it tidy as tools are added

1. Search is on every page and understands everyday words. It shows at most 5 results.
2. The home page shows at most 5 problems as pills. Picking one swaps the before and after on the stage.
   With one problem there are no pills.
3. The home page lists at most 4 tools per category (2 on phones), then "All N in …".
4. A category page splits into named groups once it has more than 10 tools (not built yet).
5. A tool gets an icon, a name and one plain line of up to 60 characters. Only live tools are listed.
6. A tool page suggests up to 3 related tools.
7. Categories are in the header from 1024px wide. On smaller screens they are pills on the category page.

## Tool pages

1. Centred heading, one line, and the privacy line. Then the whole tool sits on one green stage.
2. Show only the step that is possible now. The match and the result appear once the files are in; never
   show disabled options or an empty result.
3. Files at the top, what we worked out in the middle, the result at the bottom. Black lines join them.
4. The result wipes in from the left. In it, green cells are what the tool added.
5. Choices that change the result sit in the result's own bar, as `.segments`, with a sentence that says
   what the choice did.
6. Pointing at a row answers at once, with no fade.

## Categories

Files, Cleaning, Money and tax, Understand, Students. Name a category after the job, never after a
country: people anywhere may use the site. Tools for one country's formats sit in the category of their
job, and say so in their own name or line (for example "Check GSTIN numbers").

## Words

Tagline: "Messy file in. Clean file out." Use it exactly as written.

Plain words for shop owners and accountants. Sentence case, no exclamation marks, no hype.
Say what happened and what to do next.
