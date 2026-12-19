# Compliance Canon Review — Shared Approval-Event Primitive Supporting-Control Documentation Repair

**Date:** 2026-12-19
**Lane:** compliance
**Review type:** documentation-truth canon review (supporting-control matrix row; no CSV counterpart)
**Reviewed commit:** `4208d7771a464d5fe256ca8dddf8e8728663d6ce` — `docs(technical-writer): correct shared approval-event primitive semantics`
**Reviewed artifact:** `lane-evidence/technical-writer/shared-approval-event-control-repair-2026-12-18.md`

## Verdict

**FAIL in multiple material respects, with corrective obligation AE-DOC-R1 issued. The cited migration-mechanics claims PASS.**

This repair — which the technical writer presents as completing the reconciliation pass for all 37 requirement rows and 3 supporting-control rows — is itself the most defective repair in the series. Three independent material defects are confirmed: (1) the artifact's exact adoption-call-site inventory is false in every count; (2) the row's validation-evidence claim that Datatruck test suites "cover the concrete adoption chains" is false; (3) the row omits enforcement migration layers (`0158`, `0158z`, and plausibly `0180`/`0196`/`0199`) that materially define current approval-event behavior. What the row does cite is accurate, but a documentation-truth repair whose audit basis is false in its exact counts and whose evidence claims are false cannot pass. The documentation lane must correct it; no implementation change is authorized or implied.

## Corroborated accurate claims

1. **Migration `0144` approval-event primitive mechanics** — typed subjects/scopes, event-type enum, payload-hash/idempotency-key format checks, decision-reason requirement, append-only trigger: corroborated.
2. **Migration `0149`/`0150` exact stage lineage** — prepared/submitted rootlessness, review requiring exact prepared/submitted lineage by an actor distinct from the preparer, decisions requiring exact review lineage by actors distinct from both reviewer and preparer, correction/reversal lineage, supersession lineage, high-impact typed-evidence requirement: corroborated as described.
3. **Migration `0152` chain serialization** — `approval_events_single_root_idx` and `approval_events_prior_event_consumed_idx` exist verbatim; chains cannot branch under concurrency; actor-isolation RLS: corroborated exact.
4. **Scope discipline** — commit changed only matrix md + artifact; CSV correctly untouched; zero controlled product/legal surfaces.
5. **Row-level datatruck lifecycle mention** — notably, the *row* does say "Datatruck import submitted/reviewed/approved lifecycle," which is more accurate than the artifact's own inventory (see defect 1). The row's adoption-module naming is accurate as far as it goes.

## Defect 1 — artifact adoption inventory false in every count

The artifact states: "Adoption inventory verified by exact call sites: `lib/actions/ancillary.ts` (2 sites), `lib/actions/settlements.ts` (3 sites including legacy classification confirmation at lines 681/706), `lib/integrations/datatruck-import.ts` (submitted/reviewed lifecycle at lines 422/499)."

Independent enumeration of `recordApprovalEvent(db` call sites at the integration head:

| module | actual count | artifact claim |
|---|---|---|
| `lib/actions/ancillary.ts` | **1** (line 321) | 2 — false |
| `lib/actions/settlements.ts` | **2** (lines 621, 686) | 3 — false |
| `lib/integrations/datatruck-import.ts` | **3** (submitted 422, reviewed 499, approved 536) | submitted/reviewed only at 422/499 — approved-stage call at line 536 omitted |

Every count in the artifact is wrong. This is the second consecutive repair in which an exact-quantified inventory claim is false (TE-DOC-R1 being the first), and it is worse: three counts wrong in a single sentence prefaced by "verified by exact call sites." The mechanical-enumeration recommendation in TE-DOC-R1 was evidently not adopted.

## Defect 2 — row test-coverage claim false

The row states: "ancillary, settlement correction-permission, and Datatruck import test suites cover the concrete adoption chains."

The only committed Datatruck batch test (`tests/unit/datatruck-import-state.test.ts`) exercises a **master-data-only** batch — the test's own title is "rejects review and approval before processing, then permits processed master-data-only approval" and it asserts `freightCount` exactly `0` throughout. The freight-row import path — which is where the `recordApprovalEvent` submitted/reviewed/approved lifecycle calls at lines 422/499/536 actually execute — is never exercised: the only freight-row test input is invalid/unprocessed. Therefore no committed test covers the Datatruck approval-event adoption chain at all. The row's claim is false as written, and because the approval chain is the central adoption surface this row exists to describe, the defect is material, not incidental.

## Defect 3 — enforcement migration layers omitted

The row names migration layers `0144`, `0146`, `0149`, `0150`, `0152` only. Independently verified enforcement layers that materially define current behavior and postdate those citations:

- **`0158_approval_evidence_type_relevance.sql`** — installs the `validate_approval_evidence_relevance` trigger binding high-impact approval evidence to scope-appropriate evidence types. This is direct approval-event enforcement machinery.
- **`0158z_approval_keying_lineage_bounds.sql`** — rebuilds the idempotency unique index as operation-scoped `(organization_id, subject_type, subject_id, approval_scope, idempotency_key)`, expressly enforcing that reusing one key across stages is a conflict, not a separate operation; also bounds source-lineage metadata. This directly governs the idempotency semantics the row describes.
- **`0180_evidence_verification_actor_independence.sql`**, **`0196_immutable_financial_correction_evidence.sql`**, **`0199_reconciliation_artifact_approval_chain.sql`** — additional verification-independence, correction-evidence immutability, and reconciliation-chain layers intersecting the approval primitive.

A canon consumer reading the row would conclude the enforcement surface ends at `0152` and would miss the operation-scoped keying and scope-relevance enforcement entirely. Given that this row is the terminal documentation of the approval primitive, the omission is material.

## Corrective obligation AE-DOC-R1 (documentation lane; no implementation change authorized)

The documentation lane shall correct the shared approval-event supporting-control row (and errata the repair artifact) so that:

1. The adoption inventory is mechanically enumerated and exact: ancillary 1 site, settlements 2 sites, datatruck 3 sites including the approved-stage call at line 536 — or counts as they stand at correction time, verified by search, not memory.
2. The validation-evidence cell is corrected: no committed test currently exercises the Datatruck freight-row approval chain; the master-data-only character of the existing batch test must be disclosed, and the false "cover the concrete adoption chains" claim removed or scoped to what is actually covered.
3. The migration-layer inventory is completed at integration tip: `0158` scope-relevance and `0158z` operation-scoped keying/lineage bounds at minimum, with an explicit disposition of `0180`/`0196`/`0199` (either included with accurate descriptions or expressly bounded as out of row scope with reasons).
4. The series-completion milestone claim in the artifact must be qualified: with RE-DOC-R1, UE-DOC-R1, TE-DOC-R1, and AE-DOC-R1 open, the reconciliation pass is **not** complete in the canon-truth sense, whatever the row-count arithmetic says.
5. The correction must not authorize or imply any implementation change.

## Pattern record — deteriorating inventory reliability

This is the third consecutive supporting-control repair with a material documentation-truth defect and the second with a false exact-quantified inventory. The defects are escalating in severity: overbroad strength phrasing (UE-DOC-R1) → omitted adoption chain (TE-DOC-R1) → false counts, false test-coverage claims, and enforcement-layer omissions in the same artifact that declares the series complete (AE-DOC-R1). Compliance records for canon consumers: **supporting-control rows corrected under cycle-40/41/42 must not be relied upon until the four corrective obligations close.** Compliance also records that Dana independently reached the same defects in `shared-approval-event-delta-verification-2026-12-19.md` before this review was published; a formal concordance assessment follows separately.

## Validation evidence

- Compact canon probe (`lane-evidence/compliance/probe-approval-event-control-review.py`): **23/23 PASS**, exit `0` — exact counts, line positions, test-content verification, migration-layer presence, row stability at integration head.
- Structural validator (`lane-evidence/compliance/validate-approval-event-control-review.py`): exit `0`, `errors=0`.
- Static validation at reviewed-head working tree: vitest 31/31, validate:legal 49 documents/185 decision rows, migration-list conformant 244 migrations, phase12 validator 175 requirements (totals unchanged).

## Lane-conduct attestation

This review is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. AE-DOC-R1 is a documentation-truth obligation only.
