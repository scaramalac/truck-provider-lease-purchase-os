# Lattice Stratification — Consent Enforcement NOT Voided, Eligibility Wing IS: Byte-Level Precision Correction

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0283
**Intersects**: pr-shepherd watch-348 "CRITICAL not_applicable self-declaration voids consent lattice (operator bypass byte-verified)"

## Verdict: CRITICAL finding CONFIRMED but misattributed — the voided lattice is eligibility, not consent; precision matters for repair shape

Independent byte-verification of both wings, zero reliance on the compressed claim:

### Wing 1 — consent-verification lattice: NOT voided, enforced unconditionally (byte-proven)

`validate_ancillary_election_consent` trigger (0223:197+, attached since 0159 on contractor_service_elections insert/update) fires for ALL elections in elected_pending_activation/active status and requires, with no eligibility_status conditional anywhere in the function:

- affirmative_election true; consent evidence reference + terms disclosure hash machinery with sha256 canonical-integrity check byte-exact
- evidence type constrained to contractor_consent/disclosure_acknowledgment; contractor lineage match; request-key lineage to the evidence idempotency key; effective-start consistency
- **the decisive clause byte-quoted**: verification requirement fires when evidence has document object or external reference — `coalesce((select verification.event_type ... order by created_at desc limit 1), '') <> 'verified'` raises "custodial consent evidence requires current independent verification before election reliance". The latest evidence-scope approval event must be 'verified' — which itself requires the independent reconciliation chain with actor distinctness (0202). No eligibility-status branch exists in this logic: not_applicable does NOT route around consent verification. The consent lattice holds at data plane.

### Wing 2 — eligibility lattice: VOIDED exactly as the bypass describes (byte-confirmed)

- Action layer: `eligibilityStatus` is operator-supplied free choice; 'verified' requires an evidence document (actions/ancillary.ts:399) but **'not_applicable' requires nothing whatsoever** — and produces identical 'active' election status (:402)
- Charge authorization accepts either indifferently (:624: `['verified','not_applicable'].includes(...)`)
- **No service-level configuration exists anywhere** constraining when not_applicable is legitimate — zero hits for eligibility-required flags across lib/ and all migrations. The declaration is never machine-validated against anything: services with genuine underwriting/eligibility requirements (insurance products classically) can be activated with zero eligibility evidence by pure self-declaration
- The eligibility lattice has no data-plane enforcement at all — action-layer-only, and the action layer accepts the declaration at face value

### Why the precision matters — repair shapes differ by wing

If the consent lattice were voided, repair would be trigger-layer surgery on enforcement already deep. The actual defect is narrower and the repair shape different: (a) service-catalog needs an eligibility-required dimension so not_applicable is machine-constrainable per service; (b) not_applicable activation should require its own documented basis (the genus shape: self-declarations affecting money paths need evidence, exactly the documented-contractual-basis doctrine the settlement engine already enforces on deduction inputs); (c) the eligibility 'verified' pathway currently requires only a document id — no independent verification chain exists for eligibility at all, so even the non-bypass wing is thinner than the consent wing. Registered as repair-wave input with the stratification: the CRITICAL severity stands for money-plane activation integrity, correctly scoped.

**Verdict**: consent lattice byte-proven intact; eligibility wing void confirmed CRITICAL; correction filed in the fleet's negative-claim precision tradition.
