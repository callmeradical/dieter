# Craft Floor

Mechanical baseline applied across every Dieter surface. A pinned project brief or confirmed `DESIGN.md` overrides defaults here; habit never does.

## Browser Surfaces
Theme the surfaces browsers paint by default so the interface feels authored end-to-end:
- `::selection` tinted from the brand ramp with legible foreground contrast.
- `caret-color` set to the brand accent or primary foreground.
- `:focus-visible` styled with a `2px` high-contrast ring and `2px` offset.
- `text-underline-offset: 0.18em` and `text-decoration-thickness: from-font` on links.
- `font-variant-numeric: tabular-nums` on prices, counts, timers, and table columns.

## Structural & Visual Replacements

When reaching for a generic category default, replace it directly:

| Category Habit | Dieter Replacement |
| --- | --- |
| Flat clickable text indistinguishable from body copy | Explicit signifier: button chrome, underline, tint, or clear hover/cursor cue |
| Repeated equal-size cards or nested cards | Structural whitespace (4px grid) and Law of Proximity; one container depth |
| Eyebrow / kicker label above a heading | Direct, self-sufficient heading carrying its own weight |
| Gradient-filled text | Solid high-contrast color; express emphasis via weight and size |
| Decorative glassmorphism / heavy backdrop blur | Solid elevation tier; reserve `backdrop-filter` (`≤20px`) for functional overlays |
| Colored `border-left` stripes (`>1px`) on cards/alerts | Subtle tinted surface + icon + concise label |
| Zero-blur hard offset shadow (`4px 4px 0`) | Diffused low-opacity shadow in light mode; lighter surface tier in dark mode (hard offset only for explicit neobrutalist briefs) |
| Emoji or Unicode glyphs as UI icons | Consistent single-stroke icon library or authored SVGs with `flex-shrink: 0` |
| Image scaling/animating on hover | Apply hover feedback to the interactive container, keeping imagery steady |
| Modals for inline or low-risk edits | Inline editing, disclosure, or drawer; reserve modals for protected focus |
| Empty states saying only "Nothing here" | Concise explanation plus the primary next action |
| Real-world copy replaced by "Lorem ipsum" or "John Doe" | Domain-specific realistic copy; controls name their verb, errors name cause and recovery |
