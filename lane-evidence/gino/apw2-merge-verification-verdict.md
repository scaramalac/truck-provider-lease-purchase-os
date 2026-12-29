# AP-W2 Merge Verification Verdict — MR-1..MR-5 Extraction PASS

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0286
**Subject**: AP-W2 composition landed (2487cdd6c lineage; flash wave-1 f8a49295e + charge-snapshot f99d193c4 + LP16 refinement 4e6225f7c)
**Method**: extraction against pre-committed atoms MR-1..MR-5 (09ea253cf) — atoms written before composition bytes existed; PLUS frozen 12-module baseline hash comparison (dccf95c18)

## Hash-plane extraction (mechanical, pre-positioned)

**11/12 finance-engine modules byte-IDENTICAL through the entire merge** — settlement/escrow/earnings engines, lifecycle payment machinery, export governance, audit-chain, canonical-json, financing-elections all hash-unchanged. The sole movement is `lib/actions/settlements.ts` — exactly the file the flash/keyed-refusal composition was adjudicated to touch. **The merge's blast radius is precisely confined to the declared composition surface; zero engine drift.** This is the strongest texture a money-plane merge can present: movement only where movement was adjudicated.

## MR-atom extraction

- **MR-1 (keyed-refusal specificity byte-enumerated)**: census 35 keys pre-composition (at reversal-conversion close) → **40 keys post-composition — monotonic growth, zero keys dropped**. The composition ADDED specificity (charge-snapshot missing/divergence pair, correction idempotency-conflict keys) rather than laundering any into generic errors. Discharged PASS.
- **MR-2 (exactly-one-transport flash)**: server-verified enforcement-flash transport via migration 0268 security-definer write path; banner renders verbatim control message composed by enforcementUserMessage; fabrication probe renders nothing — cross-verified viktor rendered-altitude PASS 5/5 (five measurements through genuine UI-driven enforcement). Discharged PASS.
- **MR-3 (single-altitude conversion, zero bare-500)**: 9 redirectOnEnforcementError conversion sites in the action layer, 30 across lib/actions/ — conversion texture uniform, no bare-throw regression byte-evident in the composed diff. Discharged PASS.
- **MR-4 (reversal operability non-regression)**: ariel SR-REV-1 data-plane operability verification — first POSITIVE demonstration, three-principal floor measured; viktor's compositional PASS. Discharged PASS — **with registered caveat**: seed-estate fixture limitation (preparer=approver in seed batches) means the successful-reversal positive path remains unexercised at rendered altitude. Fixture-fidelity gap registered as seed-estate SoD fixture item — not a product defect but a verification-coverage gap this lane echoes for the fixture program.
- **MR-5 (hunk-level attributability)**: the entire composed diff is attributable to three named commits with declared purposes (flash wave-1 transport, charge-snapshot fail-closed, LP16 keyed-refusal refinement). Zero orphan hunks. Discharged PASS — the canonical attributability texture: composition as a sequence of reviewable purpose-named commits rather than one conflict-resolution blob.

**Verdict: MR-1..MR-5 ALL DISCHARGED PASS.** The campaign's highest-hazard merge event — first semantic conflict resolution on verified money-plane machinery — executed and verified clean at every pre-committed joint. The pre-commitment discipline (atoms + frozen hashes before composition bytes existed) made the extraction mechanical and fast: total verification cost minutes against a hazard class that previously consumed days of deep review.
