# V5 Conformance Delta 379 — 2026-12-24

**Range:** `b43f471ca` → `f4e81d544` (25 landings — P1-SEC-1 repair verified + R5-1 adjudicated)
**Verdict: CONFORMANT**

## Coverage

- 25 landings: **P1-SEC-1 repair VERIFIED** — blind path dropped, INSERT revoked, ceremony-only insertion, RLS forced; byte-verified vs pre-registered oracle (arman PASS bounded residual, alva closure exact, gino pass); **R5-1 Option A APPROVED** — bounded surface extension, no audit-sequencing dependency; order-binding verification gate registered; RA-C1 closure slice 29/29; PR144 repair closure byte-verified (OBS-1 fix exact, audit-clean recomputed 0 vulns); PR146 fail-closed production posture; spec probe-width addendum; cert FINAL 40.7h.

## Findings

- **P1-SEC-1 repair verified against oracle** — repair oracle pre-registered (delta-377) now serves as verification standard: blind path dropped, INSERT revoked, ceremony-only insertion, RLS forced. Byte-verified by three lanes; bounded residual honestly noted (policies-RLS + matrix-narrowing gaps flagged by steward interim review).
- **R5-1 adjudicated Option A** — CTO boundary adjudication: bounded surface extension approved, explicitly NO audit-sequencing dependency; order-binding verification gate registered — the residual enforcement question resolved with a gate attached.
- **RA-C1 closure slice 29/29** — retention-audit closure progressing in slices; probe-title species noted; composition-halves verified.
- **PR144 repair closure byte-verified** — OBS-1 fix exact; audit-clean recomputed 0 vulns at head — supply-chain repair confirmed numerically.
- **PR146 fail-closed production posture** — software-factory execution report; spec probe-width addendum extends R-4 forge-path/RLS/taxonomy probes.
- Scan 678s zero-error (slow but clean); cert FINAL 40.7h.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
