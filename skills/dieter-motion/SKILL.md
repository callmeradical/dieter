---
name: dieter-motion
description: Purposeful UI micro-interactions, motion gating, curves, and animation cleanup. Use when adding, tuning, or stripping transitions, springs, drawers, toasts, or hover effects.
---

Builds crisp, compositor-only micro-interactions and strips sluggish or decorative motion. Owns **Principle 8 (Micro-interactions)**.

## Workflow

### 1. Pass the Frequency Gate first
Decide whether the element should animate at all before picking a curve or duration:

| Usage Frequency | Decision |
| --- | --- |
| **100+ times/day** (keyboard shortcuts, command palette toggle) | **Zero animation.** Ship instant state change and stop here. |
| **Tens of times/day** (row hovers, tabs, sidebar nav) | Near-imperceptible (`≤150ms` color/opacity only) or instant. |
| **Occasional** (modals, drawers, toasts, accordions, popovers) | Standard purposeful animation (`150–300ms`; documented exceptions up to `400–500ms`). |
| **Rare / first-time** (onboarding, completion checkmark) | Delight budget allowed. |

**Completion criterion:** Frequency tier is confirmed; any 100+/day or keyboard-triggered interaction ships with zero motion.

### 2. Name the single purpose
State one valid purpose: **Feedback**, **Spatial consistency**, **State indication**, **Preventing jarring change**, **Explanation** (marketing/onboarding only), or **Delight** (rare tier only). Skip motion that lacks one of these purposes.

### 3. Pick the cheapest tool and compositor-only properties
Walk down and stop at the first tool that fits:
1. **CSS transition** — hover, press, toggles, interruptible UI states.
2. **CSS `@starting-style`** — mount entry without JS effects.
3. **CSS animation** — predetermined motion that must stay smooth while the main thread loads.
4. **WAAPI (`element.animate`)** — programmatic control on the compositor without a library.
5. **Motion (`motion/react`) springs** — interruptible gestures, drag momentum, layout choreography.

Property rules:
- Animate **compositor-only** properties (`transform`, `opacity`, `clip-path`) and list exact property names (replace `transition: all`).
- Start scale entrances from `scale(0.95)` + `opacity: 0` (real objects never materialize from `scale(0)`).
- Use percentage `translate()` (`translateY(100%)`) so motion adapts to element height.
- Update `element.style.transform` directly during drag rather than mutating an inherited parent CSS variable.
- Keep animated `blur()` under `20px` (a `2px` crossfade blur bridges overlapping states cleanly).

### 4. Set strong custom curves, durations, and interruptibility
Built-in CSS curves feel soft; use strong custom tokens:

```css
--ease-out: cubic-bezier(0.23, 1, 0.32, 1);      /* UI enter & user-triggered exit */
--ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);  /* On-screen position/morph */
--ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);   /* Sheet & drawer glide */
```

- **Exits:** Use `--ease-out` with a **shorter exit duration** (e.g., `250ms` enter / `180–200ms` exit) so user-triggered dismissals respond on frame one; reserve `ease-in` strictly for non-interactive elements accelerating off-screen.
- **Duration budget:** Press `100–160ms`; tooltips/popovers `125–200ms`; dropdowns/selects `150–250ms`; standard UI `≤300ms`; modals/drawers `200–500ms`; toasts `400ms`.
- **Interruptibility:** Prefer CSS transitions over `@keyframes` for rapidly triggered elements (toasts, toggles), and springs (`{ type: "spring", duration: 0.5, bounce: 0.2 }`, bounce `0.1–0.3`) for momentum gestures.

### 5. Ship reduced-motion and pointer gating together
Include both media queries in the same edit:
- `@media (prefers-reduced-motion: reduce)`: keep state comprehension via gentle opacity/color fades while removing spatial transforms (preserve feedback instead of a destructive global `0.01ms` kill).
- `@media (hover: hover) and (pointer: fine)`: gate hover motion so touch taps never trigger sticky hover states.

### Branch: Removing gratuitous animations
Asked to strip noisy motion (scroll reveals on every section, keyboard transitions, infinite decorative pulses, `transition: all`)? Read the removal gate and hazard checklist in [references/motion-recipes.md](references/motion-recipes.md) before deleting so hidden `opacity: 0` start states, `onAnimationEnd`/`onExitComplete` hooks, and focus timing stay safe.

Need copy-ready CSS/Motion recipes (button press, `@starting-style` toast, hold-to-delete `clip-path`, stagger caps, drag velocity)? Read [references/motion-recipes.md](references/motion-recipes.md).

**Completion criterion:** Every animation passes the frequency and purpose gates, uses explicit compositor-only properties and strong custom curves within duration budget, and ships with reduced-motion and fine-pointer gating.
