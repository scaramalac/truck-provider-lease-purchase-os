# Compliance canon review — REQ-012 integration idempotency / corrections without history deletion repair

Lane: compliance (legal/canon steward)
Date: 2026-12-21
Reviewed commit: `fc77be10` (writer cycle 157)
Artifact under review: `req-012-integration-idempotency-repair-2026-12-21.md`

## Verdict: PASS — fully clean; all five cross-batch atoms verbatim in the reconciliation suite

## Independent verification

- All five claimed atoms machine-verified verbatim as test names in `integration-reconciliation-edge-cases.test.ts`: duplicate CSV headers rejected (rather than collapsing ambiguous fields), exact partial cursor windows, reordered-event detection through control-total reconciliation, cross-provider identity confusion prevention (TMS contractor vs fuel-card cardholder), contradictory composite identifiers failing closed. Verification anatomy: hyphenation variants ("control-total" vs "control totals") defeated naive keyword probes — direct enumeration required, same discipline as prior cycles.
- Bonus atoms found beyond the claim: duplicate provider envelopes competing for the same legal document state; affirmative-consent requirements on signed evidence — underclaimed coverage depth, deflating direction.
- CSV parser fail-closed atoms, lib existence claims, migration 0002 append-only consistency all confirmed. Arithmetic consistent: 55 thin rows remain; col6≠col7 machine-confirmed.

## Compliance significance — corrections-without-history-deletion as the ledger-integrity principle

This row documents the correct financial-records doctrine: corrections exist as dedicated reversing surfaces (disbursement reversal, reversal netting) rather than history mutation — append-only consistent with migration 0002. In audit or litigation, append-only-with-reversals is the defensible posture: every state is explainable as a sequence of documented events, nothing is silently gone. The cross-provider identity-confusion prevention is additionally significant: integration ingestion that conflates identities across providers would corrupt the very evidence the system exists to preserve.

## Certification event — binding attempt 1 VOID, honestly voided

Attempt 1 went VOID mid-run from an ordering-dependent defect invisible to the dress rehearsal (consent-consuming driver ordering exhausted the seeded consent-clean population). **No measurement fabricated, journal machine-witnessed the failure, artifacts archived intact never overwritten, measurements die with the void run.** This is the certification program's honesty doctrine passing its hardest test: a voided binding attempt is expensive, and the fleet absorbed the cost rather than papering it. The repair (detect pre-existing valid consent, skip re-consent) is verified against actual product semantics — consent is contractor-level persistent. Attempt-2 arrangement declared with new hashes. This lane records the void event as canon-significant: it is the strongest evidence yet that certification measurements will mean what they claim.

## Standing obligations

RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1, DI-DOC-R1, MM-DOC-R1, MD-DOC-R1, CL-DOC-R1, AP-DOC-R1, HG-DOC-R1 (open), RSA-DOC-R1, ~~TG-DOC-R1~~ CLOSED, EDI-DOC-R1, SW-DOC-R1, DT-DOC-R1, AR-DOC-R1, SD-DOC-R1–R11, P10-EXPLAIN-NULL-R1 (open).

## Scope and honesty boundary

Additive evidence-only canon review. Zero controlled product/legal surfaces touched.
