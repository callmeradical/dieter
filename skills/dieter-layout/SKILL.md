---
name: dieter-layout
description: Visual hierarchy, 4px spacing grids, single-family typography, and zero layout shift. Use when composing screens, action tiers, spacing rhythm, type scales, or fixing CLS.
---

Turns product priority into unmistakable visual order, disciplined 4px spatial rhythm, single-family typography, and shift-free layouts. Owns **Principle 2 (Visual Hierarchy)**, **Principle 3 (Layout & Whitespace)**, and **Principle 4 (Typography)**.

## Workflow

### 1. Establish visual and action hierarchy
Order elements using size, position, and contrast so the primary task lands immediately:
- **Position:** Anchor critical content top-left (F-pattern on **Operate**/**Read** screens; Z-pattern on **Persuade** pages).
- **3-tier Action Hierarchy:**
  - **Primary:** High-emphasis solid brand accent fill — **one per view or section**.
  - **Secondary:** Medium-emphasis `1px` outline or subtle tinted background.
  - **Tertiary:** Low-emphasis text button or icon-only trigger.
- **Squint test:** Blur the layout mentally or visually; primary heading, primary action, and major groups must read in strict order before reading copy.

**Completion criterion:** Every view/section has at most one Primary solid action, and the squint test separates primary, secondary, and tertiary elements cleanly.

### 2. Lock the 4px spacing rhythm
Base all margins, padding, gaps, and component dimensions on multiples of `4px` (`4, 8, 12, 16, 24, 32, 48, 64`px) so surfaces scale cleanly across `1x/1.5x/2x/3x` screens:
- **Micro-whitespace (`4–12px`):** Couple tightly related elements (form label → input, icon → label, heading → sublabel).
- **Macro-whitespace (`24–64px+`):** Separate distinct sections, cards, and regions (Law of Proximity) instead of adding extra boxes or dividers.
- Place more space **above** a heading than below it so headings bind to the content they introduce.
- Prefer `gap` on flex/grid containers over child margins.

**Completion criterion:** Every spacing value sits on the 4px grid, micro vs. macro contrast creates clear grouping, and proximity replaces unnecessary wrapper borders.

### 3. Calibrate single-family typography
Commit to **one** clean sans-serif typeface (e.g., Inter, Geist, SF Pro, Plus Jakarta Sans, Roboto). Build contrast via weight (`400`, `500`, `600`, `700`) and scale rather than mixing families:

| Role | Tracking | Line Height | Measure / Notes |
| --- | --- | --- | --- |
| Display & section headings | `-0.02em` to `-0.03em` | `1.1–1.2` | `text-wrap: balance`; fixed `rem` scale on Operate/Read |
| Body copy | `0` (neutral) | `1.4–1.6` | `50–75ch` (`max-width: 65ch`); `1rem` (`16px`) ordinary floor |
| Data, prices, counters, tables | `0` | `1.2–1.4` | `font-variant-numeric: tabular-nums` |

On dark surfaces, compensate light text with slightly looser line height or one weight step when thin strokes appear harsh.

**Completion criterion:** Single sans-serif family applied consistently, headings use negative tracking (`-0.02em` to `-0.03em`) and `1.1–1.2` leading, body copy holds `50–75ch` at `1.4–1.6` leading, and numbers use `tabular-nums`.

### 4. Eliminate layout shift (CLS) at the source
Make final geometry known before fonts, media, or async data arrive — solve root causes rather than masking jumps with fade-ins or delays:
- Set explicit `width`/`height` or `aspect-ratio` on all images, avatars, and media embeds.
- Match loading skeletons to the exact rendered height of the real content.
- Reserve validation error height below form fields and keep fixed `min-width` on buttons whose labels change (`Save` → `Saving…` → `Saved`).
- Apply `scrollbar-gutter: stable` on scroll containers so opening dialogs never shifts the page horizontally.

Need CSS custom properties for the 4px scale, typography roles, or the full CLS cause-to-fix table? Read [references/type-and-spacing.md](references/type-and-spacing.md).

**Completion criterion:** Slow-load, async updates, form errors, and label swaps produce zero unintended layout jump across mobile (`390px`) and desktop (`1440px`).
