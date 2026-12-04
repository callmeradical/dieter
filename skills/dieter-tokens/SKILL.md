---
name: dieter-tokens
description: Color ramps, light/dark depth elevation, and image scrim overlays. Use when defining palettes, themes, surface elevation, semantic tokens, or text over photography.
---

Builds systematic color palettes, opposite light/dark depth architectures, and WCAG-verified image overlays. Owns **Principle 5 (Color Theory)**, **Principle 6 (Dark Mode & Depth)**, and **Principle 9 (Overlays)**.

## Workflow

### 1. Generate the brand tonal ramp and harmonized neutrals
Start from one primary brand color (anchored near shade `500` or `600`). Run the bundled generator rather than hand-picking hex codes (run with `--help` for `--neutral-tint`, `--name`, and `--format` options):

```bash
node scripts/ramp.mjs --brand "#2563EB" --format css
```

- Reserve the harmonized tinted neutral gray scale for **80%–90%** of UI surface area.
- Spend the vivid brand accent on primary actions, active selection, and focus rings.
- Define semantic feedback roles (`success`, `error`, `warning`, `info`) and pair every semantic color with an icon or text label so meaning holds without color vision.

**Completion criterion:** One `50–950` brand ramp, one harmonized neutral `50–950` scale, and all four semantic roles exist as CSS/Tailwind tokens with non-color cues planned for every status surface.

### 2. Compose opposite light and dark depth systems
Light and dark interfaces achieve elevation through opposite mechanics; compose each explicitly rather than mechanically inverting colors:

| Layer | Light Mode Mechanism | Dark Mode Mechanism |
| --- | --- | --- |
| Base canvas | `#FFFFFF` / `neutral-50` | Deep dark neutral (e.g. `#0F1115`) |
| Card / panel | `#FFFFFF` + subtle `1px` border + diffused shadow (`4%–6%` black) | Lighter surface tier (e.g. `#181B20`) + `1px` `rgba(255,255,255,0.08)` border |
| Elevated popover / modal | `#FFFFFF` + soft layered shadow (`6%–10%` black, realistic offset + blur) | Lightest dark surface tier (e.g. `#22262E`) + `1px` `rgba(255,255,255,0.14)` border |

In dark mode, remove heavy drop shadows and let surface lightness plus hairline borders carry depth.

**Completion criterion:** Both light and dark elevation ladders step monotonically across canvas → card → elevated with zero heavy muddy shadows.

### 3. Protect text over imagery with scrims or progressive blur
Place text in the lowest-detail region of the image, then apply either:
- An **eased multi-stop directional scrim** (e.g. `rgba(0,0,0,0.75)` behind text tapering smoothly to `0` across the subject so no hard edge bands appear).
- A **progressive `backdrop-filter: blur()`** (`≤20px` cap for Safari performance) paired with a subtle gradient behind nav bars or captions.

Need production CSS for light/dark elevation tokens, eased scrim gradients, or progressive blur masks? Read [references/scrims-and-depth.md](references/scrims-and-depth.md).

### 4. Verify WCAG AA contrast on every pair
Run the contrast evaluator on text/surface pairs and worst-case scrim regions (test white text over a `#FFFFFF` worst-case photo highlight behind your scrim; run with `--help` for `--json` and `--strict`):

```bash
node scripts/contrast.mjs --fg "#FFFFFF" --bg "#FFFFFF" --scrim "rgba(0,0,0,0.75)"
```

- Body copy and placeholders: **`≥ 4.5:1`**
- Large headings (`≥ 24px` or `≥ 18.67px` bold), icons, and controls: **`≥ 3.0:1`**

**Completion criterion:** Every foreground/background, accent button, semantic badge, and worst-case overlay pair passes WCAG AA via `contrast.mjs`.
