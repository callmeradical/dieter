---
name: dieter-stress
description: Adversarial UI stress-testing with worst-case data and shift checks. Use when hardening components against long text, empty states, zoom, or CLS.
---

Exposes breaks that clean demo data hides: overflowing names, unbreakable emails, broken pluralization, missing optional fields, extreme counts, narrow viewports, 200% zoom, and post-interaction layout shifts. Reports first and stops before editing unless `+ fix` is requested.

## Workflow

### 1. Map every rendered field and real limit
Inspect the target component/screen and list every rendered value — including counts in headers, timestamps, badges, button labels, avatars, and list length itself — alongside its data source, optionality, and backend/schema limit (Zod, DB migration, API type, `maxLength`). Flag any field with no backend limit as a finding.

**Completion criterion:** Every rendered value appears in the field table with its source, optionality, and either a verified limit or `"no limit found"`.

### 2. Build realistic worst-case fixtures at the data boundary
Load [references/worst-case-catalog.md](references/worst-case-catalog.md) and construct plausible production fixtures (realistic long names, real email shapes, real schema limits — never contrived `"aaaa..."` strings) through the same mock/prop/fixture boundary used by demo data. Spread different failure shapes across the first visible rows and include:
- **Worst case** (long names, unbreakable emails, missing optional fields, tall scripts, large numbers)
- **Empty** (`0` items / no-results state)
- **One** (`1` item — exposes `"1 members"` pluralization bugs)
- **Huge** (`1,000+` rows if unpaginated)

**Completion criterion:** Worst-case, Empty, One, and Huge fixtures match the exact production type at the data boundary without altering component markup.

### 3. Wire a dev-only state switcher
Mount a plain, neutral, bottom-center dev-only toggle (**Demo / Worst case / Empty / One / 1,000 rows**) persisted in the URL query string (`?data=worst`) so reloads preserve the active fixture. Gate strictly to dev or prototype routes so it never ships to production.

### 4. Inspect across widths, environments, and interactive shifts
Test every fixture at:
- Real container width, **`320px`** narrow mobile, and wide desktop (`1440px`)
- **`200%` browser zoom**
- **Dark mode** and **`dir="rtl"`** (when supported)

Also exercise interactive layout-shift triggers:
- Submit forms with errors (check whether error text pushes buttons down)
- Trigger label-swapping buttons (`Save` → `Saving…`, `Copy` → `Copied!`)
- Update counters, prices, and relative timestamps live
- Hover links/tabs (check for bold-on-hover width jitter)
- Open dialogs/menus (check for scrollbar-removal page shift)

Look up every break's root cause and fix in [references/worst-case-catalog.md](references/worst-case-catalog.md).

### 5. Report and stop (unless `+ fix` was requested)
Output three parts, then stop so the user decides design trade-offs:
1. **Part 1 — What broke:** Table (`# | Severity (Broken/Ugly/Fragile) | Field | Worst-case value | What happens | Fix (file:line)`), worst first.
2. **Part 2 — Decisions for you:** Ambiguous product calls (wrap vs. truncate, missing-field fallback, paginate vs. virtualize) with a one-line recommendation each.
3. **Part 3 — What held up:** Worst cases the component already handles cleanly.

Close with the toggle URL/path and invite `fix all` or `fix 1, 3`. When fixing, verify every state — including **Demo** — to confirm zero regressions.

**Completion criterion:** All fixtures tested across required widths/zoom/shift triggers, every break mapped to its `file:line` root cause, and report delivered prior to modifying component code.
