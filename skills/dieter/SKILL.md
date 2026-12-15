---
name: dieter
description: UI design director, Stitch → Lookfeel → Dieter workflow, and mechanical craft system across tokens, layout, states, motion, audits, and stress tests.
---

Disciplined, functional UI craft ("less, but better"): clear signifiers, 4px rhythm, single-family typography, restrained tonal color, complete states, and compositor-only motion. Works standalone; reads `PRODUCT.md` and `DESIGN.md` when present.

## Workflow

### 1. Resolve context and visitor mode
Check the project root for `PRODUCT.md`, `DESIGN.md`, and existing theme tokens. Honor confirmed brand commitments; if none exist, proceed standalone without blocking.

Pick the **Visitor Mode** for the specific surface (not the whole product):

| Mode | Surfaces | Priority |
| --- | --- | --- |
| **Operate** | App UI, dashboards, settings, editors, tables | Scanability, consistency, dense clarity, instant feedback |
| **Read** | Docs, guides, articles, changelogs | Measure (`50–75ch`), typographic rhythm, calm navigation |
| **Persuade** | Landing pages, pricing, campaigns | Clear visual hierarchy, Z-pattern focus, earned contrast |
| **Experience** | Portfolios, showcases, galleries | Content leads; interface chrome recedes |

Default to **Operate** for tools and **Read** for documentation.

**Completion criterion:** Surface mode is named and incumbent tokens/artifacts (or greenfield status) are confirmed before editing.

### 2. Load only the owning module
Each principle has one single source of truth under `references/`. Read only the module(s) needed for the task:

| Task branch | Owning module | Principles owned |
| --- | --- | --- |
| New app / design system end-to-end (Stitch → Lookfeel → Dieter) | [references/stitch-lookfeel-workflow.md](references/stitch-lookfeel-workflow.md) | Full 5-stage visual creation loop |
| Color ramps, neutrals, light/dark depth, image scrims | [references/tokens.md](references/tokens.md) | P5 Color, P6 Depth, P9 Overlays |
| Hierarchy, action tiers, 4px grid, typography, zero-CLS | [references/layout.md](references/layout.md) | P2 Hierarchy, P3 Layout, P4 Type |
| Affordances, cursors, states, `<100ms` feedback, popovers | [references/interact.md](references/interact.md) | P1 Affordances, P7 Interactive Elements |
| Micro-interactions, frequency gate, curves, animation cleanup | [references/motion.md](references/motion.md) | P8 Micro-interactions |
| Two-pass code & visual review with `/20` score | [references/audit.md](references/audit.md) | All 9 + Craft Floor |
| Worst-case data fixtures, overflow, zoom, interactive shifts | [references/stress.md](references/stress.md) | Hardening & CLS stress-test |

For a full new surface, compose in order: `tokens` → `layout` → `interact` → `motion` → `audit`.

Bundled CLI utilities (relative to this skill directory): `scripts/ramp.mjs`, `scripts/contrast.mjs`, `scripts/audit.mjs`.

### 3. Hold the craft floor
Before writing UI code, read [references/craft-floor.md](references/craft-floor.md) for the non-negotiable mechanical baseline and browser-surface polish.

### 4. Verify in bounded passes
Build the requested surface completely, run one batched inspection covering desktop and mobile (plus dark mode when supported), fix every finding in one batch, confirm with at most one follow-up pass, and stop.

**Completion criterion:** All owning skills' criteria pass, craft floor holds, and bounded verification is green without open-ended polishing loops.

## Disclosed References

- Need the compact numeric table across all 9 principles? Read [references/principles.md](references/principles.md).
- Editing UI code or reviewing anti-slop defaults? Read [references/craft-floor.md](references/craft-floor.md).
- Building a new app or design system end-to-end with Stitch MCP + Lookfeel? Read [references/stitch-lookfeel-workflow.md](references/stitch-lookfeel-workflow.md).
- Working in a repo that uses `PRODUCT.md` or `DESIGN.md`? Read [references/design-docs.md](references/design-docs.md).
