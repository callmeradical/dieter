# Workspace Design Documents (`PRODUCT.md` & `DESIGN.md`)

Dieter is 100% standalone. Use this guide only when the workspace already contains `PRODUCT.md` or `DESIGN.md`.

## Artifact Contract

| File | If present | If absent |
| --- | --- | --- |
| `PRODUCT.md` | Read product goals, audience, and constraints before setting Visitor Mode. Preserve factual copy and domain terms. | Infer Visitor Mode from the surface being built; never block on creating `PRODUCT.md`. |
| `DESIGN.md` | Treat confirmed palette, typography, and surface tokens as authoritative. Extend existing tokens rather than forking parallel variables. | Generate tokens with [tokens.md](tokens.md) (`scripts/ramp.mjs`) and optionally document them in `DESIGN.md`. |

## Extending Existing Systems

1. Establish or verify tokens, spacing, states, and zero-CLS structure with [tokens.md](tokens.md), [layout.md](layout.md), [interact.md](interact.md), and [motion.md](motion.md).
2. Preserve confirmed brand aesthetics on **Persuade** and **Experience** surfaces while holding contrast, complete interactive states, and compositor-only motion.
3. Run [audit.md](audit.md) and [stress.md](stress.md) before shipping to verify mechanics and realistic edge cases.
