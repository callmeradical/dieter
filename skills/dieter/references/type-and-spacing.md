# Typography, 4px Spacing Scale & Zero-CLS Reference

## 4px Spacing Tokens

```css
:root {
  /* Micro-whitespace (coupled elements: label+input, icon+text) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;

  /* Component internals */
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;

  /* Macro-whitespace (sections, cards, layout regions) */
  --space-8: 32px;
  --space-12: 48px;
  --space-16: 64px;
}
```

## Single-Family Typography Scale (Operate / Read)

Use a fixed `rem` scale on product and documentation surfaces so hierarchy stays predictable across container widths:

```css
:root {
  --font-sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: ui-monospace, "SFMono-Regular", Menlo, monospace;

  --text-xs: 0.75rem;     /* 12px — metadata, table headers */
  --text-sm: 0.875rem;    /* 14px — compact UI controls, captions */
  --text-base: 1rem;      /* 16px — body copy floor */
  --text-lg: 1.125rem;    /* 18px — card / subsection title */
  --text-xl: 1.5rem;      /* 24px — section heading */
  --text-2xl: 2rem;       /* 32px — page title */
  --text-3xl: 2.75rem;    /* 44px — hero display */
}

h1, h2, h3 {
  font-family: var(--font-sans);
  letter-spacing: -0.025em;
  line-height: 1.15;
  text-wrap: balance;
  margin-block-start: var(--space-8);
  margin-block-end: var(--space-3);
}

p, li {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  letter-spacing: 0;
  line-height: 1.55;
  max-width: 65ch;
}

.numeric, td[data-numeric], time {
  font-variant-numeric: tabular-nums;
}
```

## Zero-CLS Cause-to-Fix Table

| Shift Symptom | Root Cause | Direct Fix |
| --- | --- | --- |
| Page jumps when images or avatars arrive | Missing intrinsic dimensions | Set `width`, `height`, and `aspect-ratio` on every `<img>` and media frame |
| Text reflows after webfont loads | Fallback font metrics mismatch | Use `font-display: swap` with `size-adjust` / metric-matched fallback or self-hosted subset |
| Content drops when async data replaces skeleton | Skeleton height differs from loaded rows | Match skeleton row height, padding, and border `1:1` to the real component |
| Submit button jumps when validation error appears | Error node mounts dynamically into flow | Reserve a fixed `min-height: 20px` error slot below inputs |
| Button resizes on `Save` → `Saving…` or `Copy` → `Copied!` | Button width follows active text only | Render both labels in an overlapping CSS grid cell (`grid-area: 1 / 1`) or lock `min-width` |
| Counter or price jitters adjacent columns | Proportional figures change glyph width | Apply `font-variant-numeric: tabular-nums` |
| Link or tab shifts neighbors on hover/active | Font weight switches `400` → `600` in flow | Use color/underline change, or reserve bold width via hidden `::after` `attr(data-label)` |
| Page shifts right when modal opens | Scrollbar disappears on `overflow: hidden` | Set `scrollbar-gutter: stable` on `html` |
