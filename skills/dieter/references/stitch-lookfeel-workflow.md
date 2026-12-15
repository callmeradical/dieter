# Stitch → Lookfeel → Dieter Creation Workflow

End-to-end UI creation loop combining **Stitch MCP** (rapid visual exploration), **Lookfeel** (Playwright screenshot capture & 4-axis visual rubric), and **Dieter** (mechanical craft, OKLCH tokens, two-pass `/20` audit, and worst-case stress-testing).

Use this workflow when designing a new application, major surface, or design system from scratch. For targeted component edits or single-screen audits, skip directly to the owning module in `references/`.

---

## The 5-Stage Loop

```
1. Brief & Mode ──▶ 2. Stitch MCP ──▶ 3. Dieter Build ──▶ 4. Lookfeel Studio ──▶ 5. Dieter Audit & Codify
                                              ▲                                              │
                                              └────────── fix P0/P1s in one batch ───────────┘
```

### Stage 1 — Brief & Visitor Mode
- Read `PRODUCT.md` and `DESIGN.md` if present (see [design-docs.md](design-docs.md)).
- Name the **Visitor Mode** (`Operate` / `Read` / `Persuade` / `Experience`) per surface, primary persona, visual identity intent, geometry law (e.g., sharp frames vs. pill controls), and keyboard/dismissal rules (`Esc` + click-away).

### Stage 2 — Stitch MCP Exploration
When the **Stitch MCP** server is available, explore layout, hierarchy, and visual density before writing production templates:
1. Create or reuse a project (`create_project` / `list_projects`) and design system (`create_design_system` or `create_design_system_from_design_md` / `upload_design_md`).
2. Generate key screens (`generate_screen_from_text`) and compare alternatives (`generate_variants`, `edit_screens`).
3. Lock the chosen visual direction (palette intent, surface tiers, layout density, navigation chrome) before writing code.

*(If Stitch MCP is unavailable or the app already has a locked visual identity, proceed directly to Stage 3.)*

### Stage 3 — Dieter Build & Single-Source Tokens
1. Generate the OKLCH tonal ramp, harmonized neutrals, and light/dark elevation surfaces with `node scripts/ramp.mjs --brand "<hex>" --format css`, and verify any text-over-imagery scrims with `node scripts/contrast.mjs` (see [tokens.md](tokens.md)).
2. Compose surfaces in order: [tokens.md](tokens.md) → [layout.md](layout.md) → [interact.md](interact.md) → [motion.md](motion.md), holding the mechanical baseline in [craft-floor.md](craft-floor.md).
3. Keep all visual tokens in **one single source of truth** (`<app>-tokens.css` + preset/theme file) so components never invent off-token colors, radii, or spacing.

### Stage 4 — Lookfeel Quad-Axis Visual Evaluation (`≥ 4.50 / 5.0`)
Capture live retina screenshots across desktop (`1440×900`) and mobile (`390×844`) — plus dark mode if supported — using `lookfeel` (`lookfeel.config.json`):
- **Look** (`1–5`): Hierarchy, contrast (WCAG AA/AAA), typography, visual coherence.
- **Feel** (`1–5`): `4px` whitespace cadence, breathing room, grid alignment, zero horizontal overflow.
- **Behavior** (`1–5`): Clear affordances, complete interactive states, `<100ms` feedback, `Esc` and click-away dismissal.
- **Experience** (`1–5`): Cognitive load distillation, keyboard ergonomics, clarity of next safe action.

Record ratings and critique in `EVALUATION_LOG.md` (keeping raw screenshots local/gitignored). Target **`≥ 4.50 / 5.0`** across all four axes.

### Stage 5 — Dieter Audit, Stress-Test & Codification
1. Run the deterministic static scanner (`node scripts/audit.mjs --json <paths>`) and full two-pass `/20` audit ([audit.md](audit.md)).
2. Run worst-case production data & post-interaction CLS stress tests ([stress.md](stress.md)): long names, unbreakable emails/URLs, `0`/`1`/many states, `320px` width, `200%` zoom.
3. Fix all **P0/P1** findings in one batch and run at most **one** follow-up Lookfeel + Dieter verification pass (bounded — no open-ended polish loops).
4. Codify final tokens, component states, and invariants in `DESIGN.md` and a live `/design` reference page rendering the real components.

---

## Completion Criterion
- Stitch visual direction (or existing `DESIGN.md`) is locked, single-source tokens are generated, Lookfeel scores `≥ 4.50 / 5.0` across all 4 axes, Dieter audit passes with zero P0/P1 findings, and worst-case stress checks hold with zero horizontal overflow or CLS.
