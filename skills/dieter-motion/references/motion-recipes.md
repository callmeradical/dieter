# Motion Recipes & Safe Removal Checklist

## Core Tokens & Accessibility Baseline

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
}

@media (prefers-reduced-motion: reduce) {
  .motion-enter,
  .toast,
  .popover {
    transform: none !important;
    transition: opacity 180ms ease;
  }
}
```

## Entry Without JS (`@starting-style` Toast)

Exit through the same edge the toast entered so spatial direction and swipe-to-dismiss match:

```css
.toast {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 250ms var(--ease-out), transform 350ms var(--ease-out);

  @starting-style {
    opacity: 0;
    transform: translateY(100%);
  }
}

.toast[data-closing="true"] {
  opacity: 0;
  transform: translateY(100%);
  transition-duration: 200ms;
}
```

## Hold-to-Delete (`clip-path` Asymmetric Timing)

Slow when the user is deciding (`1.5s–2s linear`), snappy when the system resets (`200ms var(--ease-out)`):

```css
.danger-hold {
  position: relative;
  overflow: hidden;
  transition: transform 150ms var(--ease-out);
}
.danger-hold:active {
  transform: scale(0.97);
}
.danger-hold__fill {
  position: absolute;
  inset: 0;
  background: var(--error-fg);
  clip-path: inset(0 100% 0 0);
  transition: clip-path 200ms var(--ease-out);
}
.danger-hold:active .danger-hold__fill {
  clip-path: inset(0 0 0 0);
  transition: clip-path 1.8s linear;
}
```

## Subtle Crossfade Blur Bridge

When two states overlap visibly during a fast swap (e.g., Copy icon → Checkmark), bridge with `blur(2px)` (always `<20px`):

```css
.swap-content {
  transition: opacity 180ms ease, filter 180ms ease;
}
.swap-content[data-swapping="true"] {
  opacity: 0.65;
  filter: blur(2px);
}
```

## Capped Non-Uniform Stagger

Keep stagger delays `30–60ms` per item, cap total stagger under `240ms`, and never block interaction while playing:

```css
.list-item {
  opacity: 0;
  transform: translateY(6px);
  animation: item-in 240ms var(--ease-out) forwards;
}
.list-item:nth-child(2) { animation-delay: 40ms; }
.list-item:nth-child(3) { animation-delay: 75ms; }
.list-item:nth-child(4) { animation-delay: 105ms; }
@keyframes item-in {
  to { opacity: 1; transform: translateY(0); }
}
```

## Drag & Swipe Momentum Rules
- Dismiss on either distance threshold OR flick velocity (`Math.abs(delta) / elapsedMs > 0.11`).
- Capture pointer events on drag start (`setPointerCapture`) and ignore secondary touches while active.
- Apply smooth friction damping past boundaries rather than a hard stop.

## Safe Motion Removal Hazard Checklist

When stripping unneeded animations (scroll reveals, keyboard palette fades, hover scale on dense lists, infinite pulsing badges), check every item before deleting:
1. **Hidden start states:** Remove `initial={{ opacity: 0 }}`, reveal classes, and `animation-fill-mode: forwards` at the same time — otherwise elements stay invisible.
2. **Completion listeners:** Remove `onAnimationEnd`, `transitionend`, `onExitComplete`, and duration-matched `setTimeout` calls; invoke side effects directly on state close.
3. **Focus handoff:** Move focus immediately on open/close when removing animation-timed focus callbacks.
4. **Masked layout shifts:** If removing a `layout` / FLIP animation reveals a jump, report it as a `dieter-layout` / `dieter-stress` finding rather than silently shipping the jump.
5. **Orphan cleanup:** Delete unused `@keyframes`, utility classes, and downgrade inert `motion.div` nodes back to plain `div`.
