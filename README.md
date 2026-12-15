# Dieter — UI Design Skill Suite

> *"Less, but better."*

**Dieter** is a standalone, zero-dependency **unified AI agent skill** (with **7 progressive-disclosure modules** — including the **Stitch → Lookfeel → Dieter** creation loop — and **3 deterministic CLI tools**) for designing, building, auditing, and stress-testing disciplined web interfaces.

It turns foundational UI/UX design craft into repeatable agent workflows—combining:
- **9 Foundational UI/UX Design Principles** (documented below)
- **Stitch → Lookfeel → Dieter Workflow** — Stitch MCP visual exploration → Dieter OKLCH tokens & mechanical build → Lookfeel Playwright 4-axis visual studio (`≥ 4.50 / 5.0`) → Dieter `/20` audit & worst-case stress-testing
- **Design Engineering Craft** — frequency-gated motion, strong custom curves, compositor-only animations, tactile `:active` feedback, worst-case realistic data stress-testing, and zero-CLS discipline
- **Structured Design Operations** — Visitor Modes (`Operate` / `Read` / `Persuade` / `Experience`), non-negotiable Craft Floor, two-pass isolated `/20` audits, bounded inspection passes, and optional `PRODUCT.md` / `DESIGN.md` support
- **Agent-First Documentation** — single source of truth per principle, progressive disclosure, checkable completion criteria, and a **21-word** always-on context footprint (single `dieter` skill entry)

---

## What Dieter Does

When installed in your coding agent harness (Antigravity, Claude Code, Codex, OpenCode, etc.), Dieter:
1. **Routes design tasks** ([`SKILL.md`](skills/dieter/SKILL.md)) by selecting the right surface mode (`Operate`, `Read`, `Persuade`, `Experience`), enforcing the mechanical Craft Floor, and loading only the owning specialist module on demand.
2. **Generates mathematically verified token systems** ([`tokens.md`](skills/dieter/references/tokens.md)) — builds an OKLCH `50–950` brand ramp, harmonized tinted neutral scale, opposite light/dark depth surfaces, semantic feedback tokens, and WCAG-checked image scrims via `ramp.mjs` and `contrast.mjs`.
3. **Structures clear hierarchy, 4px grids, typography & zero-CLS layouts** ([`layout.md`](skills/dieter/references/layout.md)) — enforces 3-tier action emphasis, strict `4px` spacing rhythm, single-family typography calibration, and layout-shift-free loading/error states.
4. **Builds honest, tactile interactive components** ([`interact.md`](skills/dieter/references/interact.md)) — eliminates flat-on-flat ambiguity and ships complete state matrices (`default`, `hover`, `active`, `focus-visible`, `disabled`, `loading`, `error`, `empty`) with `<100ms` feedback and `≥44×44px` hit targets.
5. **Gates and tunes micro-interactions** ([`motion.md`](skills/dieter/references/motion.md)) — blocks motion on `100+/day` keyboard actions, enforces compositor-only properties (`transform`, `opacity`, `clip-path`), uses strong custom easing curves, ships `prefers-reduced-motion` and pointer gating, and safely strips noisy animations.
6. **Runs isolated two-pass principle audits** ([`audit.md`](skills/dieter/references/audit.md)) — pairs human-eye visual assessment with a 12-rule deterministic static scanner (`audit.mjs`) to output a `/20` Health Scorecard, P0–P3 findings, and a `| Before | After | Why |` patch table.
7. **Stress-tests components with worst-case production data** ([`stress.md`](skills/dieter/references/stress.md)) — exposes breaks hidden by clean demo data (long hyphenated names, unbreakable emails, `1` vs `0` pluralization, missing optionals, `320px` viewports, `200%` zoom, and post-interaction layout shifts).

Works **100% standalone** with zero npm packages required, and automatically reads `PRODUCT.md` / `DESIGN.md` when present in a workspace.

---

## The 9 Foundational UI/UX Principles

Every module in Dieter traces back to one or more of these nine principles:

### 1. Affordances & Signifiers (`references/interact.md`)
- **Core concept:** An affordance is what an element allows a user to do; a signifier is the perceptible visual cue that communicates it without written instructions.
- **Rules:** Use distinct shapes, borders, fills, or elevation to eliminate "flat-on-flat" ambiguity; signal active tabs/navigation with underlines, color shifts, or indicator bars; mute disabled controls (`opacity: 0.35–0.5`, desaturated, no elevation/hover); pair controls with semantic desktop cursors (`pointer`, `not-allowed`, `grab`) and `≥44×44px` hit targets.

### 2. Visual Hierarchy (`references/layout.md`)
- **Core concept:** Arrange elements by importance using **size**, **position** (F-pattern for text-heavy / Operate & Read screens; Z-pattern for landing / Persuade pages), and **color/contrast** so the page passes the squint test.
- **3-Tier Action Hierarchy:**
  - **Primary:** High-emphasis solid brand accent fill (one per view or section).
  - **Secondary:** Medium-emphasis outline or subtle tinted background.
  - **Tertiary:** Low-emphasis text button or icon-only trigger.

### 3. Layout & Whitespace (`references/layout.md`)
- **4-Point Spacing System:** Base all margins, padding, gaps, and dimensions on multiples of `4px` (`4, 8, 12, 16, 24, 32, 48, 64`px) for crisp rendering across `1x / 1.5x / 2x / 3x` displays.
- **Intentional Whitespace:** Use **micro-whitespace (`4–12px`)** to bind coupled elements (label + input, icon + label) and **macro-whitespace (`24–64px+`)** to separate distinct sections and regions (Law of Proximity).

### 4. Typography (`references/layout.md`)
- **Single Family:** Commit to one clean sans-serif typeface (e.g., Inter, SF Pro, Geist, Roboto, Plus Jakarta Sans) and build hierarchy via weight (`400`, `500`, `600`, `700`) and size rather than mixing font families.
- **Header Calibration:** Tighten tracking to `-0.02em` to `-0.03em` (`-2%` to `-3%`) and keep line height tight at `1.1–1.2` (`110%–120%`).
- **Body Calibration:** Neutral letter spacing (`0%`), generous line height (`1.4–1.6`), and `50–75ch` measure (`max-width: 65ch`). Use `font-variant-numeric: tabular-nums` on numbers, prices, and tables.

### 5. Color Theory (`references/tokens.md`)
- **Brand Ramp + Harmonized Neutrals:** Start with one primary brand color (anchored at `500` or `600`), generate a perceptual `50–950` tonal ramp, and pair it with a subtly tinted neutral gray scale covering **80%–90%** of the UI surface area.
- **Semantic Feedback:** Reserve **Success (Green)**, **Error/Destructive (Red)**, **Warning (Amber)**, and **Info (Blue)** for system feedback—always paired with icons or text labels so meaning never relies on hue alone.

### 6. Dark Mode & Depth (`references/tokens.md`)
- **Opposite Mechanisms:**
  - **Dark Mode:** Simulate elevation using progressively lighter surface tones (e.g., `#0F1115` canvas → `#181B20` card → `#22262E` elevated popover/modal) plus subtle `1px` low-opacity borders (`rgba(255, 255, 255, 0.08)`), removing heavy drop shadows.
  - **Light Mode:** Lift cards and menus with soft, diffused low-opacity shadows (`4%–10%` black) and realistic vertical offset.

### 7. Interactive Elements (`references/interact.md`)
- **Complete State Matrix:** Every interactive control ships with `default`, `hover` (fine-pointer gated for motion), `active` (`transform: scale(0.97)` tactile press), `focus-visible` (high-contrast `2px` ring), and `disabled` (`opacity: 0.35–0.5`, `cursor: not-allowed`), plus `loading`, `error`, and `empty` states.
- **Immediate `<100ms` Feedback:** Acknowledge clicks immediately via tactile press, inline progress, width-stable button swaps, or confirmation toasts.

### 8. Micro-interactions (`references/motion.md`)
- **Purposeful & Frequency-Gated:** Keep standard UI transitions crisp (`150–300ms`; modals/drawers/toasts documented up to `400–500ms`), animate compositor-only properties (`transform`, `opacity`, `clip-path`), and skip motion entirely on `100+/day` keyboard actions.
- **Curves & Accessibility:** Use strong custom `ease-out` (`cubic-bezier(0.23, 1, 0.32, 1)`) for entrances and fast user-triggered exits (`180–200ms`) so dismissals respond on frame one (reserving `ease-in` strictly for non-interactive off-screen trajectories), and honor `prefers-reduced-motion` by preserving opacity/color feedback while dropping spatial movement.

### 9. Overlays (`references/tokens.md`)
- **Legible Text Over Imagery:** Align text to the lowest-detail region behind an eased multi-stop directional gradient scrim (e.g., `rgba(0, 0, 0, 0.75)` → `0`) or progressive `backdrop-filter: blur()` (`≤20px` cap).
- **Verified Contrast:** Verify WCAG AA (`≥4.5:1` body text, `≥3:1` large headers) against the worst-case highlight pixel behind the scrim.

---

## Skill Structure

| Module | Role | Principles Owned | Bundled Scripts |
| --- | --- | --- | --- |
| [`dieter`](skills/dieter/SKILL.md) | Design director, Visitor Mode & router | Craft Floor + Master Index | — |
| [`stitch-lookfeel-workflow.md`](skills/dieter/references/stitch-lookfeel-workflow.md) | End-to-end Stitch MCP → Lookfeel → Dieter creation loop | Full 5-stage visual loop | — |
| [`tokens.md`](skills/dieter/references/tokens.md) | Color ramps, light/dark depth, image scrims | P5 Color, P6 Depth, P9 Overlays | `ramp.mjs`, `contrast.mjs` |
| [`layout.md`](skills/dieter/references/layout.md) | Hierarchy, 4px grid, typography, zero-CLS | P2 Hierarchy, P3 Layout, P4 Type | — |
| [`interact.md`](skills/dieter/references/interact.md) | Affordances, full state matrix, `<100ms` feedback | P1 Affordances, P7 States | — |
| [`motion.md`](skills/dieter/references/motion.md) | Frequency-gated motion, curves, safe removal | P8 Micro-interactions | — |
| [`audit.md`](skills/dieter/references/audit.md) | Isolated two-pass review & `/20` scorecard | All 9 + Craft Floor | `audit.mjs` |
| [`stress.md`](skills/dieter/references/stress.md) | Worst-case data & post-interaction CLS testing | Edge-Case Hardening | — |

---

## Installation

### Multi-Harness Symlink Installer

Clones and symlinks the unified `dieter` skill into `~/.agents/skills`, `~/.gemini/config/skills`, and `~/.claude/skills` (and automatically cleans up any legacy `dieter-*` sub-skill symlinks):

```bash
git clone https://github.com/callmeradical/dieter.git
cd dieter
./install.sh --dry-run   # preview symlinks
./install.sh             # install across detected harnesses
./install.sh --uninstall # cleanly remove managed symlinks
```

---

## Deterministic CLI Helpers (Zero Dependencies, Node 18+)

```bash
# Generate an OKLCH 50-950 brand ramp, harmonized neutrals, light/dark surfaces, and WCAG AA accent tokens
node skills/dieter/scripts/ramp.mjs --brand "#2563EB" --format css

# Evaluate WCAG 2.1 contrast (including alpha-composited image scrims over worst-case white)
node skills/dieter/scripts/contrast.mjs --fg "#FFFFFF" --bg "#FFFFFF" --scrim "rgba(0,0,0,0.75)"

# Run the 12-rule deterministic CSS/UI static audit
node skills/dieter/scripts/audit.mjs --json src/
```

Run any script with `--help` for all options (`--format tailwind|json`, `--scope`, `--strict`, etc.).

---

## Live A/B Examples

Open [`examples/compare.html`](examples/compare.html) in a browser to compare **Baseline (unguided model, no skills)** side by side against **Built with Dieter** across Light/Dark themes, Demo/Worst-case data, and Desktop/Mobile (`390px`) viewports:

- **Operate Mode (SaaS Console):** [`examples/billing-console-baseline.html`](examples/billing-console-baseline.html) vs. [`examples/billing-console.html`](examples/billing-console.html)
- **Read / Persuade Mode (Editorial & Scrims):** [`examples/field-notes-baseline.html`](examples/field-notes-baseline.html) vs. [`examples/field-notes.html`](examples/field-notes.html)

---

## Verification & Tests

```bash
node scripts/validate-suite.mjs
node --test tests/*.test.mjs
```
