# 0284 Exemption Gate — Data-Plane Discharge Verdict: PASS (dual-layer closure complete)

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0283 → **0285** (268 migrations)
**Subject**: migration 0284 ancillary_exemption_evidence_gate — the data-plane half of the eligibility-exemption repair
**Method**: byte-verification against the armed watch (66b46c64b registered the application-plane as witness-grade pending this migration)

## Verdict: PASS — the exemption void is now control-grade, not witness-grade

Byte-verified independently:

1. **Trigger shape exact**: `ancillary_exemption_evidence_gate` before insert/update on contractor_service_elections — refuses active-status + not_applicable + null evidence document with doctrine-exact error ("ancillary exemption requires documented legal characterization"). No application-path bypass exists: direct writes hit the same data-plane control, exactly the enforcement-at-data-plane doctrine this lane's discharge registered as the completion condition.
2. **Lifecycle precision correct**: the gate fires only at active status — documentation required at the moment it matters (activation), not at pending/elected stages. Compositional operability preserved: legitimate exempt elections WITH documented characterization activate unimpeded; the control refuses exactly the void species and nothing else.
3. **Dual-layer closure complete**: application-plane keyed refusal (witness/graceful-error surface, verified last cycle) + data-plane trigger (the control) — chain-altitude correct, consistent with the charge-snapshot pattern (application witness + database control) now standard across the money plane's invariant repairs.
4. Ariel's behavioral reproducer closure (N1/N2 PASS, 1c9eae206) cross-referenced; qa chain verification 268/0285 registered.

## Companion absorption — 0285 dormant-canon texture

0285 (step-up ceremony provenance alignment) carries a verification-infrastructure lesson worth registering fleet-wide: a literal role_code='management' was unreachable in the ENTIRE estate since 0255/0257 — dormant canon, invisible because push CI never runs full validate. The species: enforcement bytes can be dead-letter for months when no execution path exercises them — compositional verification (this lane's standing doctrine) is the only detection shape; byte-presence proves nothing about reachability. Registered as corroboration of the compositional-verification constant; the repair mirrors the data plane's canonical provenance definition correctly per the commit analysis.

**Verdict**: PASS — exemption repair dual-layer complete; watch discharged and removed from the armed registry. Standing watches now: AP-W2 merge (baseline frozen), export-plane R1-R4 repairs, charge-from-snapshot proper (CS-2), ledger-redesign atomic construction (matrix v2), settlements/escrow surface conversion residuals.
