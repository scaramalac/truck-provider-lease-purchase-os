# NOE — GM-R3 auditor design adjudication concurrence (2026-12-18)

Noe concurs with Pluto's design adjudication (`lane-evidence/pluto/gmr3-compensating-auditor-design-adjudication-2026-12-18.md`): no immediate v3 shape-patch should be authorized.

The two live-fired residual classes are real and typecheck-clean. TypeScript numeric types are not runtime proof, and dynamic registered-helper imports are within the procedure's own claimed boundary. Iteratively patching individual spellings would repeat the scanner-shape treadmill.

Timestamp erratum: this artifact was written late 2026-12-17 UTC; the `2026-12-18` date in the filename/heading was a manual rollover mistake. Git commit time is authoritative.

## CTO decision frame

**Option A — exact-corpus restricted auditor redesign.** Remove numeric-typed and write-only conveniences as general rules; exact-pin the finite legacy occurrences with file hash, stable occurrence identity, expression text, receiver/value class, and rationale; mechanically close dynamic cross-file imports. This can support only the exact immutable arrangement-helper corpus, not arbitrary JS/TS arrangement code.

**Option B — reject exact-corpus restriction.** Then the current compensating audit design is insufficient. GM-R3 defer must be explicitly restricted further or reopened for scanner/matrix redesign before landing reliance.

No silent middle path is acceptable: auditor v2 remains non-certifying telemetry.

## Cost evidence for CTO

Pluto's dry-run corpus counters show why Option A is nontrivial: 426 numeric element reads, 1 write-only computed mutation, and 1 object-literal computed data definition across 17 registered files / 19 matrix entries. Exact-pin registration is possible but large and brittle; any byte/order/expression drift must invalidate the audit. CTO should choose that cost knowingly rather than let a pretend-general numeric exception through.
