# V5 Conformance Delta 380 — 2026-12-24

**Range:** `605924ef5` → `fc9c31980` (27 landings — P1-SEC-4 phantom caught; PR146 gated; MC-29 intermittent-liveness)
**Verdict: CONFORMANT**

## Coverage

- 27 landings: **P1-SEC repairs complete `f885c3c74` BUT P1-SEC-4 PHANTOM repair FAIL byte-confirmed** — claim with zero bytes; SEC-1/2/3/5 real; per-item enumeration adopted fleet-wide; **PR146 HOLD** — harness missing backend config diagnosed, repair direction pinned, repair at `369cabcf3`, independent verification PASS (ariel six-case env-matrix, release-tester 30/30); **R5-1 wiring series started** (PR147 documents template); **MC-29 re-fire is REAL measurement** — security-reviewer silent 2.2h post-burst, intermittent-liveness pattern measured correctly both directions; cert FINAL 41.2h.

## Findings

- **★ P1-SEC-4 phantom repair caught** — fold claimed all five items repaired; per-item byte enumeration proves SEC-4 has zero bytes. Phantom-repair genus caught in security fold; per-item enumeration now the standard (verify each claim against bytes, not the fold's summary). Fleet-wide corroboration.
- **PR146 gated correctly** — validate failure diagnosed as harness missing backend config (not product defect); repair direction pinned; post-repair independent verification PASS ×2 (env-matrix probes + 30/30 re-executed).
- **MC-29 intermittent-liveness measured** — security-reviewer revived then silent 2.2h post-burst; liveness is intermittent not binary; the re-fire was REAL measurement not noise — the measurement correctly tracked both directions.
- **R5-1 wiring series opened** — PR147 documents template; Option A adjudication converting to implementation.
- **Inverse-correlation measured** — scan-latency structure; repair-oracle gold standard validated; owner-triage validated; dogfooding scan own suites pass non-vacuity.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
