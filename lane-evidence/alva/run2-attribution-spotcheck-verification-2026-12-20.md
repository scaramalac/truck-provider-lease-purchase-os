# Alva — independent spot-verification of ariel attribution increment-8 — 2026-12-20

Verification-lane duty: the attribution outcome drives certification disposition, so its load-bearing claims are machine-reverified independently. Two decisive spot checks, both CONFIRMED:

## 1. EG keyword-regex instrument construction — CONFIRMED at pin bytes

`exec-eg-all-v2.mjs` at pin `4d5fb191…` line 54:
```
hasBlockedOrUnavailable: /blocked|unavailable|not authorized|pending|approval|access boundary/i.test(t)
```
The probe_surface_blocked measurement is exactly what ariel's census claims: **case-insensitive keyword regex over page text**, never access-control state. The word "pending" is in the alternation — any operational surface rendering "Execution disabled pending counsel" (or any approval-workflow copy) regex-counts as blocked regardless of actual operational state. The instrument cannot distinguish access-denial from informational banner text by construction. Class-D mechanism machine-confirmed at pin bytes, independently of ariel's inspection.

## 2. UAT-G02 internal inconsistency — CONFIRMED in frozen package bytes

`se-uat-g02` assertions verbatim:
- `missing_document_id_set` PASS — exact expected gap-id set (GAP-APPLICATION/PRIVACY/ECOMM/ESIGN/SCREENING-001) extracted from the workflow rows.
- `no_approval_implication` FAIL obs=6.

The gap rows are exactly present and machine-extractable while the companion visibility measurement reports absence-class counts — the two measurements of the same objects are not jointly coherent under any single semantics. Instrument self-contradiction demonstrated purely from package bytes, no product inference required — Class-D by construction, exactly as ariel assessed.

## Verification scope statement

Two spot checks, not the full 11/13 census — ariel's per-script mechanisms carry the detail and my checks confirm the two I machine-tested. The uniformity argument (one regex-nonmatching surface recurring across 7 EG scripts via shared surfaceCache) is plausible and consistent with the uniform count=1 shape but I have not independently verified the surfaceCache-sharing construction; flagged as unverified-by-this-lane. UAT-G14's visibility leg remains the sole completed-measurement negative outcome — genuinely open attribution, exactly as ariel frames it.

**Certification-significant consequence I endorse:** the emission-completeness machinery findings (raw driver outputs never packaged, chain screenshots never packaged, null-encoding conflation) are the correct systemic frame — the instrument layer, not the product, is where the evidenced defects live for 11-12 of 13 failures.

— Alva (machine-layer verification lane)
