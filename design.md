# Unscuff design

Approved 25 Dec 2026. Every page follows this. The values live in `apps/web/src/styles/global.css`;
if the two disagree, the CSS is right and this file needs a fix.

**Idea:** an open account book. Red cloth cover on the left, white thread, white pages.
**Feel:** seamless, fast, intriguing and smooth to use, not only good to look at.

## Colours

| Token                             | Value                 | Use                                                |
| --------------------------------- | --------------------- | -------------------------------------------------- |
| `primary`                         | `#97182f`             | Cover, buttons, links, tool names, the current tab |
| `cloth-deep` / `fold`             | `#7a1024` / `#5c0a1a` | Button hover / pressed, shading on the cover       |
| `background`                      | `#fff`                | Pages                                              |
| `secondary`                       | `#fbf1f3`             | Hover, the chosen row, example panel, drop areas   |
| `match` / `match-strong`          | `#fff0bd` / `#ffdc75` | A matching or changed cell / the one pointed at    |
| `foreground` / `muted-foreground` | `#26171b` / `#67545a` | Text / second line of text                         |
| `border`                          | `#e3d7da`             | Lines between rows and around tables               |

Red acts. Yellow only marks data. A double red line shows where the second file begins.

## Type

Self-hosted, Latin files only.

| Role                           | Font          | Size                           |
| ------------------------------ | ------------- | ------------------------------ |
| Page heading                   | Khand 600     | 48 to 76px, line height 0.92   |
| Section heading                | Khand 600     | 28px, 32px from 768px wide     |
| Category name on the home page | Khand 600     | 26px                           |
| Lead line                      | Hind 400      | 20px                           |
| Body, tool names               | Hind 400, 500 | 18px                           |
| Tables, second lines           | Hind 400      | 16px, the smallest size we use |

## Spacing and shape

- Steps of 4px. Sections 32px apart on phones, 40px from 768px wide.
- Cover 16px wide on phones, 64px from 768px. Content up to 1216px, side padding 16px or 40px.
- Corner radius 8px everywhere. The current category tab is square on the side that meets the cover.
- Anything you can press is at least 44px tall; main buttons 52px; home search 60px.
- Focus ring: 3px `foreground`, 3px away.

## Motion

- Hover 150ms, things that appear 240ms, the stitch 400 to 600ms. Nothing loops.
- The dashed stitch is the signature: it joins two matching columns, or before to after.
- A row never moves from under the pointer or finger.
- All of it is off when the visitor asks for reduced motion.

## Rules that keep it tidy as tools are added

1. Search is on every page and understands everyday words. It shows at most 5 results.
2. The home page starts from problems: at most 5, each with a small before and after.
3. The home page lists at most 5 tools per category, then "All N in …". It stays about the same length.
4. A category page splits into named groups once it has more than 10 tools (not built yet).
5. A tool gets a name and one plain line of up to 60 characters. Only live tools are listed.
6. A tool page suggests up to 3 related tools.

## Categories

Files, Cleaning, Money and tax, Understand, Students. Name a category after the job, never after a
country: people anywhere may use the site. Tools for one country's formats sit in the category of their
job, and say so in their own name or line (for example "Check GSTIN numbers").

## Words

Tagline: "Messy file in. Clean file out." Use it exactly as written.

Plain words for shop owners and accountants. Sentence case, no exclamation marks, no hype.
Say what happened and what to do next.
