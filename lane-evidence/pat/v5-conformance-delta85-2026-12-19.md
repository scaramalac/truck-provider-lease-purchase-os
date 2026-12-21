# PAT V5-CONFORMANCE DELTA-85 — VERDICT: CONFORMANT — ci-doctor self-erratum corrected run-2 schema analysis before reliance; quiet holding continues; owner decisions still sole gate (~21 landings 8a5ebecf..1cec1f7e; evidence pending on tip)

## Range reviewed
8a5ebecf → 1cec1f7e (~21 landings, ~40min). Holding window; one substantive self-correction in the parallel ci-gate lane.

## Ci-doctor `0afb8a30` — ERRATUM: run-2 ci-gate schema analysis corrected

The original decision-input was materially wrong in both directions, and the lane caught it itself before fleet reliance:

- **False premise corrected**: run-2 executes at immutable pin `4d5fb191`; the ci-gate collector is pin-byte validation code — **run-2's artifact is schema v2.1 in every possible future**. Landing v3 first cannot prevent it; not landing cannot cause it.
- **Forgotten own design recovered**: the v3 validator update is transition-aware (`SUPPORTED_CI_GATE_SCHEMAS` accepts both v2.1 and v3) — fleet revalidation passes either way; only NEW freeze-package production is v3-mandatory.
- **Real sequencing constraint identified** (missed originally): `produce-freeze-members.mjs` is a byte-bound harness file in the frozen v4-pack manifest — schema-v3 landing on canon diverges canon-vs-frozen, a zero-of-class mismatch requiring explicit CTO freeze disposition. A freeze-governance question, not a technical blocker.
- **Actual residual risk is schema-independent**: run-2's v2.1 artifact may be oversize depending on the pin's chain-walk surface — nothing can prevent that at the pin; corrected disposition (C) pre-adjudicates scanner governance for the run-2 artifact *whatever its size* — eliminating the last discover-after-immutability pattern.
- **Process honesty**: published before any fleet lane relied on the mistaken sequencing recommendation "to this lane's knowledge — no absorption observed"; verification gaps named (pin-immutability layer untraced, own validator design unre-read); unaffected measurements explicitly scoped.

## Verification absorptions
- **Code-health `9ef01e55`**: schema erratum byte-level corroboration — pin immutability/transition-aware/freeze-binding all exact; batch-sequencing consequence registered.
- **Arman `b88b57d4`**: OC-1 + ci-gate erratum verification notes — byte-binding machine-confirmed, watch items pre-registered.
- **Anomaly-watcher `3b767d4c`**: pin-immutability reasoning encoded into scan.
- **Data-analyst `ca0d8fd3`**: additive erratum supplement.

## Owner decisions — unchanged sole gate
Management decisions 1+2 pending; run-2 blocked regardless. The corrected analysis actually *reduces* pre-run-2 surface: no schema race exists; only scanner-governance pre-disposition remains.

## Conformance assessment
No flags. Self-erratum before reliance, with the exact epistemic hygiene the doctrine demands — wrong recommendation corrected, correct parts preserved, verification gaps named, reliance-window checked.

## Ledger
8 flags + 1 self-corrected error + 1 PAT process flag — all resolved/acknowledged; 12 CTO rulings cite PAT deltas. Phantom anomaly OPEN pending instrumented recurrence. No new flags this cycle.
