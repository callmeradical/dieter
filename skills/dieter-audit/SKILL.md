---
name: dieter-audit
description: Two-pass UI principle audit and static scanner. Use when reviewing or scoring web UI code against the 9 Dieter principles.
---

Runs an isolated two-pass review (visual/structural judgment separated from deterministic static scanning) against all 9 Dieter Principles and the Craft Floor. Reports findings and stops before editing unless fixes were explicitly requested.

## Workflow

### 1. Pass 1 — Visual and principle assessment (isolated)
Inspect the target UI source and rendered views (desktop, mobile, and dark mode when present) **before** running the static scanner so mechanical hits never anchor design judgment. Check each principle with cited `file:line` or computed-style evidence:
1. **Affordances & Signifiers:** Interactive controls clearly separated from static text; disabled states muted (`opacity: 0.35–0.5`, flat, `not-allowed`).
2. **Visual Hierarchy:** Squint test holds; at most one Primary solid action per view/section.
3. **Layout & Whitespace:** 4px spacing grid; micro (`4–12px`) vs. macro (`24–64px+`) proximity.
4. **Typography:** Single clean sans-serif family; headings `-0.02em` to `-0.03em` / `1.1–1.2`; body `0%` / `1.4–1.6` / `50–75ch`; `tabular-nums`.
5. **Color Theory:** Restrained `80–90%` neutral surface; one brand ramp; semantic states paired with icons/labels.
6. **Dark Mode & Depth:** Dark mode elevates via lighter surface tiers + `1px` low-opacity borders; light mode uses diffused `4%–10%` shadows.
7. **Interactive Elements:** Complete state coverage (`default`, `hover`, `active`, `focus-visible`, `disabled`, `loading`, `error`, `empty`) and `<100ms` feedback.
8. **Micro-interactions:** Frequency-gated (`100+/day` = zero motion), `≤300ms` standard UI, compositor-only, reduced-motion preserved.
9. **Overlays:** Eased directional scrims or progressive blur (`≤20px`) passing WCAG AA at the worst image pixel.

**Completion criterion:** Every principle has an evidence-backed note from source or rendered inspection before Pass 2 begins.

### 2. Pass 2 — Deterministic mechanical scan
Run the bundled static scanner (run with `--help` for `--scope` options):

```bash
node scripts/audit.mjs --json <target-paths>
```

Verify every reported finding in source context; call out and discard any verified false positive (e.g., documented modal/drawer/toast duration exceptions).

**Completion criterion:** Every mechanical finding is verified against source code and categorized as confirmed or false positive.

### 3. Synthesize the `/20` report
Consult [references/rubric.md](references/rubric.md) for the exact 0–20 scoring criteria, rating bands, and P0–P3 severity rules. Output in this exact structure:
1. **Audit Health Score (`/20`):** Table scoring Principles 1–9 (0–2 each) + Craft Floor (0–2) with rating band.
2. **Findings by Severity (`P0–P3`):** Each finding lists severity, `file:line`, principle, user impact, and owning Dieter skill (`dieter-tokens`, `dieter-layout`, `dieter-interact`, `dieter-motion`, `dieter-stress`).
3. **Concrete Patch Table:** Single markdown table with exact columns `| Before | After | Why |`, one row per code defect.
4. **Positive Findings:** Concrete practices already working well that fixes must preserve.

### 4. Stop before editing
Present the report and stop unless the user asked to apply fixes in the same turn (e.g., `audit + fix`).

**Completion criterion:** Both isolated passes are synthesized into a scored `/20` report with verified `file:line` citations, a `| Before | After | Why |` patch table, and positive findings.
