# Dieter `/20` Audit Rubric & Rule Catalog

## Health Score (`/20`)

Score each of the 9 Principles plus Craft Floor on `0–2`:
- **0 — Failing:** Systemic violations or blocking usability/accessibility defects.
- **1 — Partial:** Inconsistent application or isolated defects requiring cleanup.
- **2 — Solid:** Principle holds consistently across states, breakpoints, and themes.

| Score Band | Rating | Action |
| --- | --- | --- |
| `18–20` | **Excellent** | Minor polish only |
| `14–17` | **Good** | Address weak principles before shipping |
| `10–13` | **Acceptable** | Targeted remediation across multiple pillars |
| `6–9` | **Poor** | Structural rework required |
| `0–5` | **Critical** | Fundamental usability or contrast failures |

## Severity Definitions

| Tag | Meaning |
| --- | --- |
| **P0** | Blocking usability or WCAG A/AA failure (invisible focus, unreadable text, unreachable control) |
| **P1** | Major craft or principle defect (`transition: all`, layout-property animation, missing reduced-motion, flat-on-flat ambiguity) |
| **P2** | Moderate polish or consistency defect (off-4px spacing, ungated hover transform, loose display tracking) |
| **P3** | Minor refinement opportunity (keep list tight; avoid P3 noise) |

## Static Scanner Rule Reference (`scripts/audit.mjs`)

| Rule ID | Scope | Default Severity | False-Positive Guidance |
| --- | --- | --- | --- |
| `spacing/off-4px-grid` | `spacing` | P2 | `0`, `1px`, `2px`, `var(...)`, and `calc(...)` are already exempt; optical `1–2px` nudges are valid |
| `motion/transition-all` | `motion` | P1 | Always replace with explicit compositor properties |
| `motion/ease-in-ui` | `motion` | P1 | Valid only for non-interactive elements accelerating permanently off-screen |
| `motion/scale-zero` | `motion` | P1 | Replace with `scale(0.95)` + `opacity: 0` |
| `motion/slow-ui-duration` | `motion` | P2 | Exempt modals/drawers (`200–500ms`), toasts (`400ms`), and deliberate hold-to-confirm fills |
| `motion/layout-property` | `motion` | P1 | Exempt measured accordion height when no transform equivalent fits |
| `motion/missing-reduced-motion` | `motion` | P1 | Exempt if a global stylesheet provides intentional reduced-motion fallbacks |
| `motion/ungated-hover-transform` | `motion` | P2 | Always wrap hover transforms in `@media (hover: hover) and (pointer: fine)` |
| `a11y/outline-none` | `a11y` | P0 | Exempt only when an explicit high-contrast `:focus-visible` indicator exists in scope |
| `states/missing-focus-visible` | `states` | P1 | Exempt if global focus-visible styles cover the element cleanly |
| `overlay/heavy-blur` | `color` | P2 | Keep animated and backdrop `blur()` `≤20px` |
| `type/loose-display-tracking` | `type` | P2 | Exempt small uppercase micro-labels (`<14px`) where positive tracking aids legibility |

## Patch Table Format (Required)

Always render code fixes as a single markdown table:

| Before | After | Why |
| --- | --- | --- |
| `transition: all 300ms ease-in;` | `transition: transform 180ms var(--ease-out), opacity 180ms var(--ease-out);` | Explicit compositor properties and responsive opening frames |
| `padding: 10px 14px;` | `padding: 12px 16px;` | Aligns control padding to the 4px spacing grid |
