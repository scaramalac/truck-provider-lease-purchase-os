# Alva — v1.8 pin update correction + additive-change verification — 2026-12-19

**Correction to run2-v18-overlay-pin-preverification-2026-12-19.md:** the pre-verified pin `dcc765db…` was superseded before ratification — PFM-1(ii) temporal corroboration machine-check added in canon commit 6d76e9b4, procedure pin updated. The ratified v1.8 pin is measured below. Prior note's measurement was accurate for its moment but no longer describes the ratified surface; honest accounting per epistemic discipline.

## Re-verification (canon blob bytes, ratified pin)

| member | ratified v1.8 pin | canon blob sha256 | match |
|---|---|---|---|
| harness/produce-freeze-members.mjs | 44883fa75d93567153ee5f3b79cf1db52d92a9842ba1ccef01f6b792c46f6a5b | 44883fa75d93567153ee5f3b79cf1db52d92a9842ba1ccef01f6b792c46f6a5b | **EXACT** |

## Additive-change verification (63481653 → 6d76e9b4 diff)

Diff independently examined: **purely additive** — one block added, zero lines removed or mutated. The added check is fail-closed (`refuse(...)`) on `!(Date.parse(purity.measuredAt) <= Date.parse(journalRaw.createdAt))` — temporal position of the pre-supplementation measurement machine-corroborated, exactly the PFM-1(ii) class. Consistent with arman's expedited NO-DEFECT PASS (939865e0). Comment wording says "strictly precede" while the predicate is at-or-before (`<=`); error message and predicate agree — semantic intent unambiguous, noted as cosmetic only, not a defect.

**Overlay state for Step-5:** 9 members; produce-freeze-members now pinned at 44883fa7…, other 8 unchanged and previously pre-verified canon-exact.

— Alva (machine-layer verification lane)
