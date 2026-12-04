# Scrims, Progressive Blur & Depth Recipes

## Opposite Elevation Pattern

```css
/* Light mode: diffused 4-10% black shadows with realistic Y offset */
.card {
  background: var(--surface-card);
  border: 1px solid var(--border-subtle);
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
}

.popover {
  background: var(--surface-elevated);
  border: 1px solid var(--border-subtle);
  box-shadow:
    0 12px 28px -4px rgba(0, 0, 0, 0.10),
    0 4px 10px -4px rgba(0, 0, 0, 0.05);
}

/* Dark mode: progressively lighter surface tiers + 1px low-opacity borders */
[data-theme="dark"] .card {
  background: var(--surface-card);      /* e.g. #181B20 over #0F1115 canvas */
  border: 1px solid rgba(255, 255, 255, 0.08);
  box-shadow: none;
}

[data-theme="dark"] .popover {
  background: var(--surface-elevated);  /* e.g. #22262E over #181B20 card */
  border: 1px solid rgba(255, 255, 255, 0.14);
  box-shadow: none;
}
```

## Eased Multi-Stop Directional Scrim

A two-stop `linear-gradient` produces a visible banding line where alpha reaches zero. Distribute intermediate stops along an ease curve so the fade disappears smoothly across the photograph while hitting `rgba(0, 0, 0, 0.75)` behind the text:

```css
.media-card {
  position: relative;
  overflow: hidden;
}

.media-card::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: linear-gradient(
    to top,
    rgba(0, 0, 0, 0.76) 0%,
    rgba(0, 0, 0, 0.62) 18%,
    rgba(0, 0, 0, 0.34) 40%,
    rgba(0, 0, 0, 0.10) 64%,
    rgba(0, 0, 0, 0) 85%
  );
}

.media-card__caption {
  position: relative;
  z-index: 1;
  color: #ffffff;
}
```

Verify worst-case legibility over a white photo highlight:
```bash
node scripts/contrast.mjs --fg "#FFFFFF" --bg "#FFFFFF" --scrim "rgba(0,0,0,0.76)"
```

## Progressive Backdrop Blur (Navigation / Caption Bar)

Keep `blur()` at `≤ 20px` (typically `8px–14px`) to prevent Safari frame drops, and mask the blur so it feathers smoothly into the crisp image:

```css
.media-header-blur {
  position: absolute;
  inset-inline: 0;
  top: 0;
  height: 96px;
  pointer-events: none;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  background: linear-gradient(to bottom, rgba(15, 17, 21, 0.55), rgba(15, 17, 21, 0));
  mask-image: linear-gradient(to bottom, black 45%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, black 45%, transparent 100%);
}
```

## Semantic Status Badge (Hue + Non-Color Cue)

Always pair semantic tokens with an icon and explicit label text:

```html
<span class="status-badge status-badge--error" role="status">
  <svg aria-hidden="true" width="14" height="14" class="icon">...</svg>
  <span>Payment failed</span>
</span>
```
