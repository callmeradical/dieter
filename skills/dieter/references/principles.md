# Dieter 9-Principle Index

Single-line index of exact numeric targets and owning modules. Full procedures, recipes, and caveats live in each owning module (single source of truth).

| # | Principle | Core Targets & Leading Words | Owning Module |
| --- | --- | --- | --- |
| 1 | **Affordances & Signifiers** | Visible interactive chrome, active indicators, disabled `opacity: 0.35–0.5` desaturated flat, semantic cursors (`pointer`, `not-allowed`), `≥44×44px` touch targets | [interact.md](interact.md) |
| 2 | **Visual Hierarchy** | Size, position (F/Z-pattern), contrast, **squint test**, 3-tier actions (1 solid Primary per section, outline/tint Secondary, text/icon Tertiary) | [layout.md](layout.md) |
| 3 | **Layout & Whitespace** | **4px grid** (`4, 8, 12, 16, 24, 32, 48, 64`px), micro (`4–12px`) vs macro (`24–64px+`) proximity, heading top > bottom margin, `gap` over child margins | [layout.md](layout.md) |
| 4 | **Typography** | Single clean sans-serif family, weights `400/500/600/700`; headings `-0.02em` to `-0.03em` tracking, `1.1–1.2` leading; body `0%` tracking, `1.4–1.6` leading, `50–75ch` **measure**; `tabular-nums` | [layout.md](layout.md) |
| 5 | **Color Theory** | 1 primary brand anchor (500/600) → OKLCH `50–950` **tonal ramp** + harmonized neutrals covering `80–90%` of UI; semantic colors (`success`, `error`, `warning`, `info`) paired with icon or text | [tokens.md](tokens.md) |
| 6 | **Dark Mode & Depth** | Dark: progressively lighter **elevation tiers** (`#0F1115` → `#181B20` → `#22262E`) + `1px` `rgba(255,255,255,0.08)` borders. Light: diffused `4%–10%` black drop shadows | [tokens.md](tokens.md) |
| 7 | **Interactive Elements** | Full states (`default`, `hover`, `active` `scale(0.97)`, `focus-visible`, `disabled`, `loading`, `error`, `empty`); `<100ms` action feedback | [interact.md](interact.md) |
| 8 | **Micro-interactions** | **Frequency gate** (`100+/day` = zero motion), `150–300ms` budget, strong custom `--ease-out` (faster exits), **compositor-only**, `prefers-reduced-motion` | [motion.md](motion.md) |
| 9 | **Overlays** | Eased directional **scrim** (`rgba(0,0,0,0.75)` → `0`), progressive `backdrop-filter: blur()` (`≤20px`), lowest-detail region, WCAG AA (`≥4.5:1` body, `≥3:1` large) at worst pixel | [tokens.md](tokens.md) |
