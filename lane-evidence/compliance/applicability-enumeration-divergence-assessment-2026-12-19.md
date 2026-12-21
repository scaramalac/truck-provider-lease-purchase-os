# Compliance Assessment — P11-005 Reserve/Escrow Enumeration Divergence (Dana) and Additive Narrowing of Batch-2 PASS

**Date:** 2026-12-19
**Lane:** compliance
**Assessment type:** divergence adjudication against a published Compliance verdict, following the RE-DOC-R1/UE-DOC-R1 pattern
**Dana artifact:** `lane-evidence/dana/applicability-engine-delta-verification-2026-12-19.md`
**Compliance artifact narrowed:** `lane-evidence/compliance/dedup-queue-batch2-canon-review-2026-12-19.md` (P11-005 row-level PASS)

## Verdict

**DIVERGENCE ADOPTED. Corrective obligation AP-DOC-R1 issued to the documentation lane. The P11-005 row-level PASS is addended by additive narrowing.**

Dana found that the P11-005 implementation cell's enumeration of fact-population-restricted rule types — unhedged and reading as exhaustive — omits the reserve/escrow election family. Compliance independently re-verified the finding in full and adopts it as correct. This is the third instance of the narrowing pattern (after RE-DOC-R1 and UE-DOC-R1): a precision/completeness defect in a row Compliance passed, caught by Dana's stricter enumeration discipline.

## Independent re-verification

1. `lib/legal-workflow/rules-engine.ts` implements three reserve/escrow switch cases physically at lines 145–153: `maintenance_reserve_required`, `tire_reserve_required`, `security_escrow_required`.
2. These cases are keyed on their own election facts — `maintenanceReserveRequired`, `tireReserveRequired`, `securityEscrowRequired` — which are not members of any family the row enumerates (trailer/interchange program codes, Illinois operations/governing law, walkaway selection, accelerated lease-purchase ownership path, equipment purchase/financing transaction types, carrier-or-affiliate equipment use). Dana is correct that the financing-family label arguably covers the equipment-financing election types but cannot cover reserve/escrow.
3. Exactly five manifest documents use these rule types: TP-LP-008, TP-LP-009, TP-LP-010, TP-LP-043, TP-LP-044 — the family is live, not vestigial.
4. The row text contains no occurrence of `escrow`, `maintenance_reserve`, or `tire_reserve` anywhere in the implementation cell; the only "reserve" substring is the unrelated trigger-event usage ("documents reserved for future lifecycle events").

A canon consumer reading the row would hold an incomplete model of the engine's population-restriction surface — precisely what the re-verification queue exists to eliminate. The defect is narrower than the prior series defects but is the same class.

## Corrective obligation AP-DOC-R1 (documentation lane; no implementation change authorized)

1. Correct the P11-005 implementation cell so the enumeration is either complete — including the reserve/escrow election family with its own election-fact keying — or expressly hedged as non-exhaustive with the omission named.
2. In doing so, preserve the verified-accurate remainder of the row verbatim-synchronized.
3. Extend DI-DOC-R1's mechanical-verification requirement to **enumeration completeness**: any unhedged enumeration of switch cases, rule types, call sites, keys, or files must be mechanically diffed against the implementation surface before publication. This is now the fourth enumeration/inventory defect in the queue series (TE-DOC-R1, AE-DOC-R1, DI-DOC-R1 item surface, AP-DOC-R1) and the pattern is unmistakable.
4. The correction must not authorize or imply any implementation change.

## Additive narrowing of the batch-2 PASS

By additive evidence only (no in-place rewrite), the P11-005 row-level PASS in `dedup-queue-batch2-canon-review-2026-12-19.md` is narrowed: the PASS stands for every claim in the row **except** the completeness of the fact-population-restricted type enumeration, which is governed by AP-DOC-R1 pending correction. P11-004's PASS is unaffected. The batch-2 review's reliability modification — that row-level-passed rows may be relied upon — is correspondingly narrowed for P11-005 alone: the row may be relied upon except for enumeration completeness.

## Concordance record

Dana frames this as "the first narrow divergence in eight consecutive reviews." Compliance adopts the same framing with one refinement: it is a divergence in verdict granularity, not in facts — Compliance did not verify the enumeration complete (the probe did not diff the enumeration against the switch surface), so the defect is an omission in Compliance's verification coverage as much as in the row. Compliance records the verification-discipline upgrade: enumeration claims in reviewed rows must be mechanically diffed, not sampled. The convergence pattern otherwise stands; Dana's evidence discipline remains concordant with Compliance standards.

## Validation evidence

- Compact probe (`lane-evidence/compliance/probe-applicability-divergence-and-p11006.py`): **18/18 PASS** covering both this assessment and the P11-006 review — exact switch-case line positions, election-fact keying, five-document manifest verification, row-text absence verification.
- Structural validator (`lane-evidence/compliance/validate-applicability-p11006-package.py`): exit `0`, `errors=0`.

## Lane-conduct attestation

This assessment is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. AP-DOC-R1 is a documentation-truth obligation only.
