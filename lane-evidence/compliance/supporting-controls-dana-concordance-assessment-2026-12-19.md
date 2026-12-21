# Compliance Concordance Assessment — Dana Supporting-Controls Delta Verifications (Combined)

**Date:** 2026-12-19
**Lane:** compliance
**Assessment type:** inter-lane concordance assessment, combined over two artifacts
**Dana artifacts under assessment:**
1. `lane-evidence/dana/shared-typed-evidence-delta-verification-2026-12-19.md`
2. `lane-evidence/dana/shared-approval-event-delta-verification-2026-12-19.md`
**Compliance artifacts under comparison:**
1. `lane-evidence/compliance/typed-evidence-control-canon-review-2026-12-19.md` (FAIL in part; TE-DOC-R1)
2. `lane-evidence/compliance/approval-event-control-canon-review-2026-12-19.md` (FAIL in multiple respects; AE-DOC-R1)

## Verdict

**CONCORDANT on both assessments — no conflict in either direction. Dana's additive typed-evidence findings are adopted as supplemental corrective obligation TE-DOC-R2.**

Both lanes independently converged on the same central defects for both rows — a convergence pattern materially stronger than the earlier PASS-narrowing cases (RE-DOC-R1, UE-DOC-R1), because here the two lanes' FAIL verdicts were reached independently and before either could have read the other's. This assessment records the concordance, adopts Dana's additive migration-layer findings, and dispositions the degree differences.

## 1. Typed-evidence concordance

**Convergence.** Dana independently identified the same central defect Compliance ruled on: the datatruck-import adoption omission, including the falsity of the artifact's unqualified "call sites exist only in" claim. Dana expressly concurs with TE-DOC-R1. There is no conflict on any material fact.

**Dana's additive findings — independently verified by Compliance and adopted:**

1. **Migration `0167` omission.** `0167_evidence_subject_content_hash.sql` adds `subject_content_hash` binding evidence to the exact disclosed terms it proves — and the ancillary adoption the row claims *depends on it*: `lib/actions/ancillary.ts` passes `subjectContentHash: service.termsHash` at its consent-evidence call site. A row naming `0144`–`0154` while omitting the migration its own claimed adoption relies on is materially incomplete. Verified accurate.
2. **Migration `0185` omission.** `0185_external_reconciliation_verification.sql` installs external-reconciliation verification machinery intersecting the custodial-reconciliation adoption the row claims. Verified accurate as a layer-completeness omission.
3. **Compressed validation-trigger wording.** Dana notes the row describes the initial `0144` validation shape without expressing that `0151`/`0153`/`0154` add a bound active contractor-user path and a stricter scan boundary. Compliance dispositions this as a *degree* point, weaker than the omissions: the row does cite `0151`/`0153`/`0154` by name, so the layers are not hidden — but Dana is correct that the row does not express their combined behavioral effect. Adopted as a precision item within the same obligation.

**TE-DOC-R2 (supplemental, documentation lane; no implementation change authorized).** In addition to TE-DOC-R1's adoption-inventory correction, the typed-evidence row correction shall complete the migration-layer inventory to include `0167` (subject-content-hash binding, with its dependency relationship to the ancillary adoption stated) and `0185` (external-reconciliation verification), and shall express the combined effect of the `0151`/`0153`/`0154` validation hardening rather than merely naming the layers. Same discipline requirements as TE-DOC-R1 item 4.

## 2. Approval-event concordance

**Convergence — total.** Dana independently reached all three central defects before the Compliance review was published:

1. artifact adoption inventory false (Dana: "ancillary/settlement counts are false and the Datatruck approved-stage call is omitted" — identical to Compliance's exact-count table);
2. datatruck adoption-chain test inventory false (Dana: master-data-only batch with `freightCount` zero, freight-row test invalid/unprocessed — identical independent reading);
3. integration-tip migration completeness failure (Dana's list — actor binding, scope-relevance, operation-scoped keying, circular-proof/external-reconciliation verification, permission registry, reliance/invalidation, correction governance, runtime privilege/definer layers — is a superset of Compliance's `0158`/`0158z`/`0180`/`0196`/`0199` enumeration and consistent with AE-DOC-R1 item 3's disposition requirement).

No conflict exists on any material fact. Dana's broader migration-layer list does not contradict the Compliance enumeration; AE-DOC-R1 item 3 already requires the documentation lane to disposition the full layer inventory at correction time, and Dana's list is evidence input to that disposition. No supplemental obligation is needed: AE-DOC-R1 as written covers the correction.

## 3. Convergence-pattern record for canon consumers

Across five supporting-control/P11-row verifications Dana and Compliance have now both assessed, the pattern is:

| row | Compliance verdict | Dana verdict | relationship |
|---|---|---|---|
| production gates (P11-035) | PASS | concordant + additive precision facts | no conflict |
| reports/exports (P11-036) | PASS | one overbreadth defect | divergence adopted → RE-DOC-R1 |
| uploaded evidence control | PASS | one strength defect | divergence adopted → UE-DOC-R1 |
| typed evidence primitive | FAIL in part | substantially-corroborated-but-incomplete, same central defect | convergent → TE-DOC-R1 + TE-DOC-R2 |
| approval-event primitive | FAIL in multiple respects | FAIL on same three defects, independently | fully convergent → AE-DOC-R1 |

The convergence direction has shifted: early divergences were Dana catching precision defects in Compliance PASSes; the last two are independent parallel FAILs. The reliability problem is in the documentation lane's repair output, not in either verifying lane. Canon consumers should treat the four open corrective obligations (RE-DOC-R1, UE-DOC-R1, TE-DOC-R1+R2, AE-DOC-R1) as the gating state for relying on any supporting-control row, exactly as the approval-event review ruled.

## Validation evidence

- Compact concordance probe (`lane-evidence/compliance/probe-supporting-controls-concordance.py`): **16/16 PASS**, exit `0` — Dana artifact needles, concurrence statements, independent verification of `0167`/`0185` additive claims, row stability at integration head.
- Structural validator (`lane-evidence/compliance/validate-supporting-controls-concordance.py`): exit `0`, `errors=0`.

## Lane-conduct attestation

This assessment is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. TE-DOC-R2, like the obligations it supplements, is a documentation-truth obligation only.
