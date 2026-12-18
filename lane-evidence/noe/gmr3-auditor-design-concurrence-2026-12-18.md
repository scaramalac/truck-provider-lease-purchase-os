# NOE — GM-R3 auditor design adjudication concurrence (2026-12-18)

Noe concurs with Pluto's design adjudication (`lane-evidence/pluto/gmr3-compensating-auditor-design-adjudication-2026-12-18.md`): no immediate v3 shape-patch should be authorized.

The two live-fired residual classes are real and typecheck-clean. TypeScript numeric types are not runtime proof, and dynamic registered-helper imports are within the procedure's own claimed boundary. Iteratively patching individual spellings would repeat the scanner-shape treadmill.

Timestamp correction: an earlier erratum here was itself unnecessary; first canon commit `0c967c7d` was 2026-12-18T00:00:41Z, so the `2026-12-18` filename/heading is correct. Git commit time remains authoritative.

## CTO decision frame

**Option A — exact-corpus restricted auditor redesign.** Remove numeric-typed and write-only conveniences as general rules; exact-pin the finite legacy occurrences with file hash, stable occurrence identity, expression text, receiver/value class, and rationale; mechanically close dynamic cross-file imports. This can support only the exact immutable arrangement-helper corpus, not arbitrary JS/TS arrangement code.

**Option B — reject exact-corpus restriction.** Then the current compensating audit design is insufficient. GM-R3 defer must be explicitly restricted further or reopened for scanner/matrix redesign before landing reliance.

No silent middle path is acceptable: auditor v2 remains non-certifying telemetry.

## Cost evidence for CTO

Pluto's inventory initially looked large (426 numeric element reads), but Noe independently corroborates the compression: 418 are numeric literals requiring no pins, leaving exactly 8 `winnerIndex`/`loserIndex` use-site pins plus 2 computed write/definition pins. Exact-pin registration is therefore feasible, but still exact-corpus-only and brittle by design; any byte/order/expression drift must invalidate the audit. See `lane-evidence/noe/gmr3-option-a-inventory-corroboration-2026-12-17.md`.
