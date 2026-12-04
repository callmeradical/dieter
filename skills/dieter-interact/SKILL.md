---
name: dieter-interact
description: Interactive affordances, full component states, and immediate feedback. Use when building buttons, forms, tabs, popovers, tooltips, loading indicators, or error/empty states.
---

Builds honest, unmistakable, tactile controls with complete state coverage and sub-100ms feedback. Owns **Principle 1 (Affordances & Signifiers)** and **Principle 7 (Interactive Elements)**.

## Workflow

### 1. Make affordances unmistakable
Every interactive element communicates clickability or draggability through visual signifiers without written instructions:
- **Buttons & controls:** Give distinct shape, border, fill, or elevation so clickable controls never blend into flat static body copy.
- **Active indicators:** Signal selected tabs, active nav items, and links with an underline, tinted fill, or indicator bar.
- **Desktop cursors & touch targets:** Pair controls with semantic cursors (`pointer` for buttons/links, `not-allowed` for disabled, `grab`/`grabbing` for drag handles) and maintain a `≥44×44px` hit target (using padding or pseudo-element expansion when visible icons are smaller).

**Completion criterion:** Every clickable or draggable element has an explicit visual signifier, accurate desktop cursor, and `≥44×44px` hit area.

### 2. Implement the complete state matrix
Ship every interactive control with all required states together — never half-built:

| State | Required Visual & Behavioral Treatment |
| --- | --- |
| **Default** | Resting appearance with clear affordance and contrast (`≥3:1` UI, `≥4.5:1` label) |
| **Hover** | Subtle tint, border shift, or slight lift; gate transform/lift inside `@media (hover: hover) and (pointer: fine)` |
| **Active / Pressed** | Tactile `transform: scale(0.97)` (`0.95–0.98`) over `100–160ms` `var(--ease-out)` + darkened fill |
| **Focus-Visible** | High-contrast `2px` focus ring (`outline: 2px solid var(--accent); outline-offset: 2px`) |
| **Disabled** | `opacity: 0.35–0.5`, desaturated color, zero elevation/hover response, `cursor: not-allowed` |
| **Loading / Error / Empty** | Async controls preserve width during spinner swap; errors name cause + recovery; empty states offer the primary action |

**Completion criterion:** Every interactive component implements all 5 core states plus `loading`, `error`, and `empty` where applicable.

### 3. Deliver `<100ms` action feedback
Confirm user actions immediately so clicks never feel dropped:
- Register tactile press (`scale(0.97)`) on pointer down.
- Transition immediately to an inline progress state, optimistic UI update, or confirmation toast on submit.
- Keep button dimensions stable during label swaps (`Save` → `Saving…`) so adjacent controls stay put.
- Delay loading spinners/skeletons past `300ms` on fast requests so sub-300ms operations never flash.

### 4. Apply tactile component craft
- **Origin-aware popovers:** Scale dropdowns, menus, and tooltips from their trigger (`transform-origin: var(--transform-origin)`). Keep modals centered (`transform-origin: center`).
- **Instant subsequent tooltips:** Delay the first tooltip open; once open, show adjacent toolbar tooltips immediately (`transition-duration: 0ms` via `data-instant`).
- **Container-escaping overlays:** Render popovers, dropdowns, and dialogs via `<dialog>`, the Popover API, `position: fixed`, or a portal so `overflow: hidden` ancestors never clip them.
- **Flex resilience:** Put `flex-shrink: 0` on icons, avatars, badges, and trailing action buttons, and `min-width: 0` on flex text columns.
- **Locale-safe formatting:** Pluralize with `Intl.PluralRules` and format numbers with `Intl.NumberFormat`.
- **Proven primitives:** Reach for accessible headless libraries (Base UI, Radix, React Aria, Sonner, Vaul) for dialogs, menus, toasts, and drawers rather than hand-rolling `<div>` widgets.

Need CSS/HTML templates for the 3-tier button system, form fields, active tabs, or origin-aware popovers? Read [references/component-states.md](references/component-states.md).

**Completion criterion:** Clicks acknowledge within `100ms`, popovers anchor to triggers and escape clipping ancestors, and icons/text stay aligned under tight widths.
