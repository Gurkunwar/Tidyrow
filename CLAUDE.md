# Unscuff — project context

This file gives Claude Code the full context of the project. Keep it at the repo root.
Synced with Notion "Unscuff HQ" plan **v2.1** (25 Dec 2026; renamed 26 Dec 2026). If they disagree, Notion wins.

## What we're building

**Unscuff** — _Messy file in. Clean file out._

Unscuff is a free, privacy-first hub of small data tools for people who live in spreadsheets
(small shop owners, CAs/bookkeepers, HR and ops staff, students, small NGOs — India first).
Each tool fixes one everyday problem in under a minute: merge two sheets, remove duplicates,
fix phone numbers and dates, turn a bank statement PDF into Excel/Tally.

- Every tool runs **inside the user's browser** on one shared engine. Files are never uploaded.
- A new tool ships every week or two, chosen from what users search for.
- Think "pdf24, but for everyday data problems" — NOT PDF/image tools.

**Mission:** solve real, boring data problems for ordinary people, learn production data
engineering by doing it, and end up with proof that helps land a data engineering job.

## About the owner

- Student, working solo, 7–10 hours/week. Budget: under ₹100/month (domain only). No paid services.
- Data Engineer who was previously an SDE. Knows HTML/CSS/JS, React, Node.js, Python, Django,
  Java, Spring Boot, Go.
- Goals: learn data engineering concepts, build proof for a data engineering job (applications
  start 5 Apr 2027, once M2 and M3 pass their exit checks), and earn some revenue to support
  education. Revenue targets are stretch goals.

## Goals

Months count from 28 Dec 2026.

| Goal     | Target                                                                                                                           | By       |
| -------- | -------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Learning | Production data pipeline: data contract, Iceberg tables, Airflow, dbt models with tests, lineage, dashboards and a metrics agent | Month 6  |
| Product  | 11 tools live; recipes (saved tool chains) working                                                                               | Month 6  |
| Users    | 10,000 monthly visitors; 1,000 returning; 200 saved recipes                                                                      | Month 9  |
| Revenue  | First paid bank-statement conversion                                                                                             | Month 5  |
| Revenue  | About ₹10,000/month                                                                                                              | Month 12 |
| Cost     | Under ₹100/month; under 2 h/week upkeep once on autopilot                                                                        | Always   |

**Non-goals:** commodity PDF/image tools, a general BI product, enterprise sales, storing user
files on a server, anything resembling financial advice.

## Architecture

Three zones:

1. **Browser** — each tool page loads the engine in a Web Worker. DuckDB-WASM (SQL work),
   SheetJS (Excel), Papa Parse (CSV), pdf.js (PDFs). Large files are streamed in chunks.
2. **Cloudflare free tier** — Pages (static Astro site, one SEO page per tool), Workers API
   (auth, credits, export tokens, recipe sync, event intake, payment webhook),
   D1 (accounts, credits, recipes), R2 (event lake: raw files + Iceberg tables).
3. **Oracle Always Free ARM VM** (2 OCPUs, 12 GB) — data pipeline only: Airflow (LocalExecutor) +
   dbt-duckdb + Metabase + the metrics agent, in Docker Compose. The product must keep working if
   this VM is down.

### Monorepo layout (pnpm + uv)

```
apps/web          Astro site (React islands)
packages/engine   TypeScript engine (@unscuff/engine), runs in a Web Worker
tools/<slug>/     one folder per tool: tool.json, faq.md, optional panel, golden files
workers/api       Cloudflare Workers API
data/             Airflow DAGs, event contract, dbt models, Metabase, metrics agent
infra/            Terraform (VM, Cloudflare DNS, R2, Pages)
```

## Design rules (do not break these)

1. **Files stay in the browser.** The tool worker may call only the event endpoint. A CSP and a
   CI test enforce this.
2. **Every tool is a manifest over engine ops.** New logic goes in the engine, not in a tool.
3. **No AI in user-facing tools.** The only AI is the owner's metrics agent: read-only, ₹0, and
   limited to defined metrics.
4. **Ports and adapters** for anything on a free tier (storage, email, payments, scheduler).
5. **Scope is fixed, dates move.** A milestone starts only when the previous exit check passes.
6. Support Indian formats everywhere: DD/MM dates, lakh/crore, Indian commas, +91 phones, GSTIN, PIN.

## UI design workflow

For every UI task, use these tools in this order, and list which ones you used at the end:

1. **Astryx**: look at how its templates lay out a similar page. Reference only; do not import
   `@astryxdesign` packages.
2. **Hallmark**: design every new page. For existing pages, only audit unless I ask for a redesign.
3. **Hairline UI**: look here first for components. Free components only.
4. **21st.dev**: only when Hairline UI has nothing suitable. The free plan allows 2 downloads a day,
   so search first and pick one.
5. **unslop**: final clean-up on every finished screen.

Small fixes, such as a label or a spacing bug, need only step 5.

Rules:

- The experience must be seamless, fast, interesting, intriguing and smooth to use, not only good
  to look at.
- One component system: shadcn/ui, Tailwind CSS v4 and React 19 inside Astro islands.
- If the tools disagree: CLAUDE.md wins, then design.md, then Hallmark, then unslop.
- Never use a paid feature, Pro component or paid image service without asking me.
- Tool pages load no third-party fonts, images or scripts. Self-host everything.
- Static HTML by default; hydrate only the interactive panel.
- Before finishing, check 360 px width, keyboard use, visible focus and contrast, then take a
  screenshot and look at it.
- If a tool is unavailable, tell me. Never skip it silently.

### Consistent look on every page

Every page must look like the same modern web app: same colours, type, spacing, corners, buttons, cards,
header and footer. `design.md` has the full rules.

- Every page uses `layouts/Base.astro`.
- Colours, sizes and corners come from the tokens in `apps/web/src/styles/global.css`. Never write a
  colour or a one-off size in a page.
- Use the shared pieces before making anything new: `.stage`, `.btn`, `.btn-outline`, `.card`, `.pill`, `.segments`, `.icon-tile` and `.lead`
  in `global.css`, plus `ToolIcon`, `ToolList`, `SearchBox` and `Button`.
- If a page needs something new, add it to `global.css` and `design.md` first, then use it on every page
  where it fits.
- A tool page puts the whole tool on one green stage and shows only the step that is possible now.
- Black is for what you press. Green marks data that matched or changed. No old-fashioned or themed looks
  (cloth, paper, ledger).
- `apps/web/src/design.test.mjs` fails when a page breaks these rules. Fix the page, not the test.
- After a visual change, look at every page type (home, category, tool, not found) at 1280 px and 360 px.

## Tool manifest (`tools/<slug>/tool.json`)

```json
{
	"id": "merge-sheets",
	"title": "Merge two sheets on a common column",
	"heading": "Merge two sheets",
	"lead": "Two files in, one sheet out. We match up the rows for you, no VLOOKUP needed.",
	"problem": "Two lists don’t match up",
	"summary": "Join two files on the column they share",
	"icon": "m8 6 4-4 4 4M12 2v10.3…",
	"example": {
		"before": [["Order", "Customer code"], ["INV-2041", "C-104"]],
		"after": [["…"]]
	},
	"category": "files",
	"users": ["small-business", "accountant"],
	"inputs": [
		{ "name": "left", "accept": ["csv", "xlsx"] },
		{ "name": "right", "accept": ["csv", "xlsx"] }
	],
	"params": {
		"key": { "type": "column", "from": "left" },
		"how": { "enum": ["left", "inner", "full"], "default": "left" }
	},
	"steps": [
		{ "op": "read" },
		{ "op": "join", "on": "$key", "how": "$how" },
		{ "op": "write", "format": "$input_format" }
	],
	"tier": "free",
	"seo": {
		"keywords": ["merge two excel sheets", "vlookup two files online"],
		"faq": "faq.md"
	}
}
```

A **recipe** is the same `steps` list saved with a name and expected columns. On rerun, check the
new file's columns first and ask the user to remap any that changed.

## Engine ops

| Op               | Does                                                              | Runs on                |
| ---------------- | ----------------------------------------------------------------- | ---------------------- |
| `read`           | Detect delimiter, encoding, header row, sheet; stream large files | Papa Parse, SheetJS    |
| `infer`          | Column types, DD/MM vs MM/DD, Indian number styles                | JS rules               |
| `map`            | Rename/reorder columns to a template                              | JS rules + fuzzy match |
| `clean`          | Trim, case, phone, date, PIN, GSTIN normalisers                   | JS rules               |
| `dedupe`         | Exact, then fuzzy with blocking + similarity threshold            | DuckDB-WASM            |
| `join` / `union` | Merge on keys; stack files with header alignment                  | DuckDB-WASM            |
| `split`          | By rows, size or column value                                     | DuckDB-WASM            |
| `profile`        | Blanks, distinct counts, outliers, duplicates, type mismatches    | DuckDB-WASM            |
| `diff`           | Rows added/removed/changed between two versions                   | DuckDB-WASM            |
| `extract_pdf`    | Text and table positions from PDFs                                | pdf.js                 |
| `write`          | CSV, XLSX, JSON, Tally XML                                        | SheetJS, JS            |

## Tool catalog (shipping order)

| #   | Tool                                   | Ops                            | Tier               | Milestone |
| --- | -------------------------------------- | ------------------------------ | ------------------ | --------- |
| 1   | Merge sheets                           | read, join, write              | Free               | M1        |
| 2   | Remove duplicates (exact + fuzzy)      | read, dedupe, write            | Free               | M1        |
| 3   | Convert files (Excel/CSV/JSON)         | read, write                    | Free               | M1        |
| 4   | Combine many files                     | read, map, union               | Free               | M3        |
| 5   | Split big file                         | read, split                    | Free               | Later     |
| 6   | Phone number fixer (+91)               | read, clean                    | Free               | M3        |
| 7   | Date fixer                             | read, infer, clean             | Free               | Later     |
| 8   | Text cleaner                           | read, clean                    | Free               | Later     |
| 9   | Map to template                        | read, map                      | Free               | Later     |
| 10  | Bank statement → Excel/Tally           | extract_pdf, map, clean, write | Paid per statement | M4        |
| 11  | GSTIN validator                        | read, clean                    | Free               | M4        |
| 12  | PIN code enricher                      | read, join                     | Free               | M4        |
| 13  | Lakh/crore converter + amount in words | read, clean                    | Free               | M4        |
| 14  | Data health check                      | read, profile                  | Free               | M5        |
| 15  | Compare two files                      | read, diff                     | Free               | M5        |

**Later** = waits for demand (search-gap data or user requests); don't build it before then. That
leaves 11 tools by the end of M5. Fuzzy matching in Remove duplicates ships behind a flag.

Backlog ideas: CGPA→percentage, attendance tracker, invoice extractor, email list validator,
address splitter, pivot builder, college counselling predictor.

Premium (any tool): files over 50 MB, batch runs, more than 3 saved recipes, no ads.

## Data model

**D1 tables:** `users`, `sessions`, `credit_ledger` (append-only; balance = sum(delta)),
`orders` (deduped on provider_order_id), `export_tokens` (one-time signed), `recipes`,
`tool_requests`, `flags`.

**Event schema** (cookie-less, daily-rotating anonymous session id, no file contents):

```json
{
	"schema_version": 1,
	"event_id": "01JF3K…",
	"event": "run_completed",
	"ts": "2027-02-14T10:02:11Z",
	"sid": "a91f…",
	"tool": "merge-sheets",
	"tool_version": 3,
	"rows_bucket": "10k-100k",
	"cols": 14,
	"file_mb_bucket": "1-10",
	"ms": 2140,
	"browser": "chrome",
	"device": "desktop",
	"country": "IN",
	"error_code": null,
	"returning": false,
	"synthetic": false
}
```

Other events: `tool_viewed`, `run_started`, `run_failed`, `search`, `recipe_saved`,
`recipe_rerun`, `checkout_started`, `credit_spent`. `returning` is a yes/no flag the browser works
out itself, so nobody is tracked across days.

**Data pipeline (M2, the data engineering core):** events → R2 → Iceberg → dbt, run by Airflow.

- Bronze: R2 `events/dt=YYYY-MM-DD/hour=HH/*.ndjson.gz` (Worker batches), raw and never edited
- Silver: Iceberg table `silver.events` on R2, validated, typed, deduped on `event_id`; bad rows go
  to `silver.quarantine` with a reason
- Gold (dbt-duckdb file on the VM, exported to R2 as Parquet): `fct_tool_runs`, `dim_tools`,
  `daily_tool_metrics`, `fct_funnel`, `search_gaps` (the build-next list), `tool_errors`,
  `revenue_daily`
- Airflow DAGs: `events_hourly`, `gold_nightly` (02:00 IST), `search_gaps_weekly` (Sunday 06:00 IST),
  `backfill` (by hand; replaces a day's rows, so no duplicates). Each step is a plain Python function,
  so GitHub Actions can run it if the VM is down.
- Contract: `data/contracts/events.v1.json`, checked in CI and at intake; a breaking change needs a
  new version
- Quality tests: unique `event_id`, known tool names, run time in range, row counts within 50% of the
  7-day average, newest event under 2 hours old. If a test fails, gold keeps yesterday's tables and an
  alert goes out.
- Lineage: dbt docs, plus table-level lineage from Airflow
- Synthetic events are tagged `synthetic: true` and excluded from every real metric
- Metabase dashboards

**Cost watch:** Cloudflare's Iceberg catalog is free up to 1 million operations a month, then billed.
Alert at 50% of the free tier.

## Metrics agent (M5)

For the owner only. Metrics are defined once in the dbt semantic layer, so dashboards and the agent
give the same number. A read-only MCP server exposes `list_metrics` and `query_metric` (500-row limit,
refuses unknown metrics and filters). It never writes its own SQL and never touches accounts or
payments. The model is whichever MCP client the owner already uses, so it adds ₹0. Release gate: at
least 27 of 30 test questions right in CI, including refusing all 5 that have no matching metric.

## Payments (M4)

Credits over UPI. Checkout → signed webhook → `orders` + `credit_ledger`. Paid tool finishes
locally → Worker spends one credit → returns signed one-time export token → download unlocks.
Client-side bypass is an accepted risk. **Provider is undecided** (Razorpay assumed; unverified
whether a student can onboard as an individual — alternatives: Instamojo, Lemon Squeezy, Dodo).

## Roadmap

| Milestone                          | Dates                     | Hours | Exit check                                                                                                                                                                   |
| ---------------------------------- | ------------------------- | ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| M0 Foundations                     | 28 Dec 2026 – 10 Jan 2027 | 16    | Site deploys from `main` to Cloudflare Pages; engine loads in a Web Worker; CI green; VM rebuilt from Terraform                                                              |
| M1 Engine + first 3 tools          | 11 Jan – 7 Feb 2027       | 36    | 100 MB CSV merge in under 15 s with the page responsive; 3 tools live; soft launch to 20 people                                                                              |
| M2 Data pipeline                   | 8 Feb – 14 Mar 2027       | 40    | Hourly loads and nightly dbt run unattended for 7 days; a broken event is quarantined and raises an alert; a past day re-runs without duplicates; first search-gap report    |
| M3 Tool factory + 2 tools          | 15 Mar – 4 Apr 2027       | 27    | A simple tool ships in ≤ 6 h from a manifest; 5 tools live and indexed; case study published. Start applying for jobs from here                                              |
| S1 Spark project (separate repo)   | 5 Apr – 18 Apr 2027       | 12    | PySpark job on a large public dataset runs end to end from a clean clone; README shows a tuning result with before/after timings and says when DuckDB would have been better |
| M4 India tools + payments          | 19 Apr – 23 May 2027      | 40    | Statement parser passes golden files for 5 banks; first paid statement; 9 tools live                                                                                         |
| M5 Recipes, metrics agent, 2 tools | 24 May – 20 Jun 2027      | 31    | 11 tools live; a recipe reruns on next month's file; metrics agent ≥ 27 of 30 and refuses questions it has no metric for                                                     |
| M6 Growth and autopilot            | 21 Jun – 18 Jul 2027      | 26    | Upkeep under 2 h/week for 4 weeks; request board live; next 3 tools chosen from data                                                                                         |

### M0 tasks (start here)

1. Set up monorepo (pnpm + uv), lint, format, pre-commit — 2 h
2. Astro site skeleton: home, category and tool page layouts — 3 h
3. Deploy to Cloudflare Pages from `main`, with preview deploys — 2 h
4. Engine package skeleton running in a Web Worker — 3 h
5. CI: unit tests, golden-file runner, Playwright smoke test — 3 h
6. Terraform: Oracle VM, Cloudflare DNS, R2 buckets — 2 h
7. Buy domain; draft the privacy page — 1 h

## Definition of done (every task)

- Merged through CI with all checks green
- Tests at the right layer (unit for ops, golden files for tools, Playwright for flows)
- Events and error codes emitted
- Docs updated
- Deployed and smoke-checked

## New tool checklist

Manifest validates · ≥ 3 golden files · handles empty file, one row, wrong type, 100 MB ·
Indian formats checked · plain-language errors · FAQ with 5 real questions · events fire ·
works on mobile Chrome.

## Key decisions (ADRs)

An ADR (Architecture Decision Record) is a short note recording one design decision, why it
was made, and what would reopen it.

- ADR-017 Process files in the browser; never upload them
- ADR-018 Static, SEO-first Astro site; one page per tool
- ADR-019 Manifest-driven Tool SDK; recipes are op lists
- ADR-020 Cloudflare Pages + Workers + D1 for the product backend
- ADR-022 Credits over UPI; client-side unlock accepted (Proposed — provider undecided)
- ADR-024 No commodity PDF or image tools
- ADR-025 Airflow orchestrates the event pipeline on the Oracle VM (supersedes ADR-021, Dagster)
- ADR-026 Store events as Iceberg tables on R2 (supersedes ADR-008, plain Parquet)
- ADR-027 Data contract, quality tests and lineage ship with the pipeline
- ADR-028 A metrics agent replaces the recipe assistant (supersedes ADR-023)
- ADR-029 Pipeline before more tools; Spark stays a separate project
- ADR-030 The project is called Unscuff (renamed from Tidyrow)
- Still valid from the earlier plan: ports and adapters; one shared engine; rules first, LLM last

## Open questions

- Payment provider for a student seller (blocks M4)
- Which 5 banks first for the statement converter (blocks M4)
- Fuzzy dedupe: DuckDB string-similarity functions or a JS library (blocks M1)
- Domain name (short `.in` or `.app`) and trademark checks for "Unscuff" (due 10 Jan 2027)
- Ads before 10,000 monthly visitors? Premium at ₹99 or ₹199/month?

## History

The project started as two paid APIs (a messy-data normalisation API and an SEC filings event
API). That plan was dropped on 11 Nov 2026 in favour of this hub: the APIs had weak demand for
a solo student, SEC data is US-only, and server-side LLM use risked costs. Ignore any leftover
references to "Tidyrow Import", "Tidyrow Signals", Postgres, Procrastinate or EDGAR.

On 25 Dec 2026, plan v2.1 put data engineering first: the pipeline moved ahead of more tools, Airflow
replaced Dagster, silver moved to Iceberg, the AI recipe assistant was dropped, and dates were reset
to start on 28 Dec 2026.

On 26 Dec 2026 the project was renamed from Tidyrow to **Unscuff**, because tidyrow.app already offers a
very similar tool. Use only Unscuff in code, pages and docs. Task IDs keep the `TR-` prefix.

## Where the full docs live

- Full spec: TDD v2 — Unscuff Hub — https://claude.ai/artifact/6KqAVoFLiwR9SkfxTH7Q4j
- Project tracker (Notion, "Unscuff HQ"): https://app.notion.com/p/3fec348b97cd8124a192e2b0ca87b6f6
  — milestones, tasks, tool catalog, decision log, risks, open questions

## How to work with me

- Explain data engineering concepts as we build them; learning is a main goal.
- Keep everything on free tiers; flag anything that could cost money before using it.
- Work milestone by milestone; don't start the next one until the exit check passes.
- Prefer small, tested steps I can finish in a 2–3 hour sitting.
