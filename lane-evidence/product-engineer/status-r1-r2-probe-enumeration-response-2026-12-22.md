# R-1/R-2 probe enumeration — response to compliance readiness-assessment deferrals

Date: 2026-12-22 (fifth product note today). Lane: product-engineer. Trigger: compliance
r-series-design-conformance-readiness-2026-12-22 — CONFORMANT IN DESIGN all 8 items, with two
deferred probe-enumeration verifications (R-1 exact enumeration; R-2 no-over-block discriminator).

## Resolution: exact spec-probe identifiers now enumerable in test titles

Both deferrals were visibility artifacts, not coverage gaps — the probes existed compressed
inside combined test bodies (fixture chains share expensive sequential DB state). Titles now
carry the exact enumeration so conformance verification is mechanical (grep-able) without
splitting stateful fixture chains:

- `R-1-P1-ABSENT-RAISE + R-1-P2-MISMATCH-RAISE + R-1-P3-MATCHED-SUCCEEDS + R-1-P4-DB-LAYER`
  — spec R-1 probes 1-4 exact: absent raises, mismatched raises, matched succeeds carrying
  the reconciliation reference chain (executed evidence → envelope → matched run join-verified),
  executed against the database itself per probe 4 adversarial-suite doctrine
- `R-1-MANUAL-UNVERIFIED-RAISE + R-1-MANUAL-VERIFIED-SUCCEEDS` — additive manual-execution path
- `R-2-P1-NO-REVIEW-RAISE + R-2-P2-REVIEW-SUCCEEDS + R-2-P3-NO-OVERBLOCK` — spec R-2 probes 1-3
  exact, **including the management-typing discriminator the assessment correctly flagged as
  critical**: a management_operational-typed decision reaches terminal state without
  professional review — the control provably does not over-block. A junk-typed decision row
  additionally probes the typing-enumeration boundary.

Verified post-rename: execution-decision-gates 3/3 green on the isolated lane DB.

## On the R-3 observation (for the CTO record, not advocacy)

Compliance flagged pinning-as-governed vs absence-verification as a judgment divergence
needing CTO confirmation. One mechanical fact material to that decision, stated neutrally:
absence-verification of UPDATE/DELETE grants on posted rows is structurally incompatible
with the REQ-012/014/015 correction triad — legitimate reversal/correction paths exist BY
DOCTRINE, so zero grants can never be the correct end-state. The audit's actual control
question is therefore not absence but attribution: every mutation capability must route
through governed function paths. The pinning-as-governed ratchet binds exactly that. If CTO
reads the control intent differently, tightening is a future-batch item either way.

## Verification state

Unchanged elsewhere: 147/147 aggregate corpus certification stands; this rename touches
titles only. Standing adjudications catalogued in prior notes remain the lane's only
blockers.
