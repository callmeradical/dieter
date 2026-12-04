# Worst-Case Data Catalog & Failure-Signature Fixes

## Realistic Worst-Case Values

| Category | Realistic Worst-Case Fixture Values | What It Exposes |
| --- | --- | --- |
| **Long name** | `Aleksandra Wiśniewska-Kowalczyk`, `Dr. Bartholomew Montgomery-Fitzgerald III` | Row wrapping, avatar misalignment, broken initials (`III` suffix) |
| **Short name** | `Jo`, `Li` | Orphaned dashes or collapsing flex tracks |
| **Unbreakable string** | `bartholomew.fitzgerald@northwind-industries-holdings.example.com`, long URLs/IDs | Horizontal overflow pushing trailing actions off-screen |
| **Missing optionals** | `title: null`, `avatarUrl: ""`, broken image `404` URL | Orphaned `—`, empty gaps, broken image icon |
| **Counts & numbers** | `0`, `1`, `1284`, `9999999.99`, `-42.50` | `"1 members"`, unformatted digits, jittering columns, decimal overflow |
| **Timestamps** | `Just now`, `3 days ago`, `2024-01-15` (switch old relative dates >7 days to absolute) | `"340 days ago"`, timestamp column width jitter |
| **Scripts & i18n** | German compound labels (`Benachrichtigungseinstellungen`), Vietnamese/Thai diacritics, Arabic RTL (`dir="rtl"`) | Fixed-width button overflow, clipped diacritics, broken logical padding |
| **Collections** | `0` items, `1` item, `1,000+` items | Missing empty state, pluralization, unvirtualized scroll jank |

## Failure Signature → Root-Cause Fix

| Visual Break | Root Cause | Direct CSS / Code Fix |
| --- | --- | --- |
| Avatar or icon squishes into oval | Flex item shrinking | `flex-shrink: 0` on avatar, icon, and fixed controls |
| Text overflows container instead of wrapping/truncating | Flex/grid child `min-width: auto` | `min-width: 0` on text column (`minmax(0, 1fr)` in grid) |
| Email or URL runs past right edge | No wrap opportunities | `overflow-wrap: anywhere` on the email/URL node |
| Trailing `•••` menu or button pushed off-screen | Middle column claimed all width | `min-width: 0` on middle column; `flex-shrink: 0` on action |
| Status badge wraps onto two lines | Badge allowed to shrink/wrap | `white-space: nowrap; flex-shrink: 0` |
| Avatar floats centered next to 3-line wrapped text | `align-items: center` on variable-height rows | `align-items: flex-start` once rows can wrap |
| Diacritics or tall scripts clipped top/bottom | Tight `line-height` with `overflow: hidden` | Raise `line-height` (`≥1.4` body) or remove vertical clipping |
| `"1 members"` / `"0 member"` | Hardcoded plural string | `Intl.PluralRules` or count-specific copy |
| Numbers jitter or decimals misalign | Proportional glyphs / raw floats | `font-variant-numeric: tabular-nums` + `Intl.NumberFormat` |
| Broken-image icon inside avatar | Missing `onError` handler | Fallback to `Intl.Segmenter` initials (skipping `Jr`/`Sr`/`III`) + `object-fit: cover` |
| Truncated string unreadable anywhere | Ellipsis with no reveal path | Add tooltip/`title` plus full value in detail view |
| Long translated button label clips | Fixed `width` on button | Use `min-width` + padding; let label size the button |
| Scrolling 1,000 rows stutters | Full DOM render | Paginate or virtualize list |

## Truncate, Wrap, or Clamp Decision Matrix

Choose per field — never globally:
- **Wrap:** Identity fields the user must read in full (names, detail-view titles).
- **End-truncate (`text-overflow: ellipsis`):** Secondary metadata where the prefix carries meaning (role, preview snippet), always paired with full-text access.
- **Middle-truncate:** Strings that differ at the end (filenames `Q3-report…v12.pdf`, hashes, emails sharing a long domain).
- **Line-clamp (`-webkit-line-clamp: 2`):** Multi-line card descriptions needing uniform card rhythm.
- **Keep full (no truncation):** Numbers, prices, dates, statuses, and comparison values.
