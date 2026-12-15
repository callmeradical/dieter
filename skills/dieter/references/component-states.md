# Component States & Interactive Patterns

## 3-Tier Button System (All States Included)

```css
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  min-height: 44px;
  padding: 0 var(--space-4);
  border-radius: 8px;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 150ms ease,
    border-color 150ms ease,
    transform 150ms cubic-bezier(0.23, 1, 0.32, 1);
}

.btn--primary {
  background: var(--accent);
  color: var(--accent-text);
  border: 1px solid transparent;
}

.btn--secondary {
  background: var(--surface-card);
  color: var(--text-primary);
  border: 1px solid var(--border-strong);
}

.btn--tertiary {
  background: transparent;
  color: var(--text-primary);
  border: 1px solid transparent;
}

@media (hover: hover) and (pointer: fine) {
  .btn--primary:hover:not(:disabled) { background: var(--accent-hover); }
  .btn--secondary:hover:not(:disabled) { background: var(--surface-subtle); }
  .btn--tertiary:hover:not(:disabled) { background: var(--surface-subtle); }
}

.btn:active:not(:disabled) {
  transform: scale(0.97);
}

.btn:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.btn:disabled,
.btn[aria-disabled="true"] {
  opacity: 0.42;
  filter: grayscale(40%);
  box-shadow: none;
  cursor: not-allowed;
  transform: none;
}
```

## Width-Stable Loading Button (`<100ms` Feedback, Zero Shift)

Overlap resting and loading labels in the same `1fr` grid track so toggling `data-loading="true"` keeps button width identical:

```css
.btn-label-stack {
  display: grid;
  place-items: center;
}
.btn-label-stack > * {
  grid-area: 1 / 1;
}
.btn[data-loading="true"] .btn-label-stack__idle {
  visibility: hidden;
}
.btn:not([data-loading="true"]) .btn-label-stack__busy {
  visibility: hidden;
}
```

## Form Field with Reserved Error Slot

```css
.field {
  display: flex;
  flex-direction: column;
  gap: var(--space-1); /* 4px micro-whitespace binds label to input */
}

.field__input {
  min-height: 44px;
  padding: 0 var(--space-3);
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--surface-card);
  color: var(--text-primary);
}

.field__input:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 1px;
  border-color: var(--accent);
}

.field__input[aria-invalid="true"] {
  border-color: var(--error-fg);
}

.field__error {
  min-height: 20px; /* Reserves height so mounting an error never shifts submit */
  display: inline-flex;
  align-items: center;
  gap: var(--space-1);
  font-size: 0.875rem;
  color: var(--error-fg);
}
```

## Origin-Aware Popover & Instant Tooltip Group

```css
.popover {
  transform-origin: var(--transform-origin, top left);
  transition:
    transform 180ms cubic-bezier(0.23, 1, 0.32, 1),
    opacity 180ms cubic-bezier(0.23, 1, 0.32, 1);
}

.popover[data-starting-style],
.popover[data-ending-style] {
  opacity: 0;
  transform: scale(0.95);
}

.tooltip {
  transform-origin: var(--transform-origin, top center);
  transition:
    transform 125ms cubic-bezier(0.23, 1, 0.32, 1),
    opacity 125ms cubic-bezier(0.23, 1, 0.32, 1);
}

/* Adjacent toolbar tooltips appear immediately once one is open */
.tooltip[data-instant] {
  transition-duration: 0ms;
}
```
