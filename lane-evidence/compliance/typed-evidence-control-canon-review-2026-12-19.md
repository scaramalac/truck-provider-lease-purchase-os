# Compliance Canon Review — Shared Typed Evidence Primitive Supporting-Control Documentation Repair

**Date:** 2026-12-19
**Lane:** compliance
**Review type:** documentation-truth canon review (supporting-control matrix row; no CSV counterpart)
**Reviewed commit:** `2ae3fc25c420356d6ab29ab42680e478edb498b1` — `docs(technical-writer): correct shared typed evidence primitive semantics`
**Reviewed artifact:** `lane-evidence/technical-writer/shared-typed-evidence-control-repair-2026-12-18.md`

## Verdict

**FAIL in one material respect, with corrective obligation TE-DOC-R1 issued. All other load-bearing claims PASS.**

The repair's migration-mechanics, hardening-layer attribution, and validation-evidence claims are accurate and independently corroborated. However, the repair's central adoption-inventory claim is factually false at the reviewed commit: the artifact asserts `recordEvidenceReference` "call sites exist only in `lib/actions/ancillary.ts` (three sites) and `lib/actions/settlements.ts`," but a fifth adoption call site exists in `lib/integrations/datatruck-import.ts` — present in the committed tree at the reviewed commit itself. The matrix row likewise omits the datatruck adoption entirely. This is a documentation-truth defect in the repair's own audit basis, not a mere strength imprecision. Because the row's final-status wording inherits the incomplete inventory, the row as published misinforms canon consumers about the primitive's adoption surface. The documentation lane must correct it; no implementation change is authorized or implied.

## Corroborated accurate claims

Compliance independently verified each of the following against the current integration tree:

1. **Migration `0144` primitive mechanics — exact.** The unique constraint `unique (organization_id, evidence_type, source_system, external_reference, revision_identifier)` exists verbatim; `evidence_hash` and `evidence_payload_hash` carry the exact `^[0-9a-f]{64}$` format checks; the `evidence_references_append_only` trigger exists; the validation trigger's rejection classes match the row exactly, with exact raise-exception strings including `typed evidence requires an explicit purpose`, `typed evidence submitter must be an active organization member`, `typed evidence document must belong to the same organization`, `typed evidence hash does not match the referenced document`, `quarantined or suspicious documents cannot satisfy typed evidence`, and `typed evidence document contractor lineage mismatch`.
2. **Hardening-layer attribution — exact.** All seven cited migrations exist with the attributed subjects: `0145` source requirements, `0147`/`0148` controlled actor-context binding/resolution, `0151` contractor evidence-submitter validation, `0152` RLS/approval-chain serialization, `0153`/`0154` internal-act/contractor evidence-context validation. The repair correctly replaced the prior row's undifferentiated compression with these distinct layers.
3. **Ancillary/settlement adoption sites — exact as far as stated.** `lib/actions/ancillary.ts` contains exactly three `recordEvidenceReference` call sites; `lib/actions/settlements.ts` contains the bank-reconciliation correction-review call site. The row's description of these chains is accurate.
4. **Validation-evidence truthfulness — corroborated.** `tests/unit/evidence-approval-primitives.test.ts` exists and covers the pinned areas (exact-retry return, changed-input rejection, approval lifecycle, contractor binding, cross-contractor isolation, actor attribution). The row's honest disclosure that no committed test demonstrates broader legal/dispute/audit-domain adoption is accurate for those domains.
5. **Scope discipline — exact.** The commit changed only the matrix md and the artifact; the CSV correctly remains untouched because this is a supporting-control row; zero controlled product/legal surfaces modified.

## The defect — adoption inventory omission

1. `lib/integrations/datatruck-import.ts` contains a `recordEvidenceReference` call site registering `delivery_document` evidence for synthetic Datatruck import payloads. This call site exists in the blob **at the reviewed commit** (`git show 2ae3fc25:lib/integrations/datatruck-import.ts` confirms) — it is not a later addition. It remains present at the current integration head.
2. The repair artifact's audit basis states the call sites "exist only in" ancillary and settlements. That claim is false as written.
3. The matrix row names only the ancillary and settlement adoption chains and never mentions the datatruck synthetic adoption; the row's final-status cell ("adoption in ancillary consent/custodial verification plus settlement correction workflows; broader legal/domain adoption remains incomplete") inherits the omission.
4. Materiality: the omitted call site is not a trivial re-export. It is a distinct adoption chain in a *different* module family (`lib/integrations`, not `lib/actions`) with synthetic-purpose evidence text, and it intersects the contested synthetic-demonstration canon territory already under Compliance scrutiny in P11-034 (SD-DOC-R1–R11). A canon consumer relying on the row would conclude the primitive's adoption surface is confined to two action modules and would miss the synthetic-import adoption entirely.
5. Defensibility check: even if the technical writer intended to exclude synthetic demonstration machinery from "concrete adoption," the artifact's unqualified "call sites exist only in" claim does not express that qualification, and the row nowhere discloses the exclusion. The correct repair was to name the datatruck adoption and characterize it accurately as synthetic-purpose, not to omit it.

## Corrective obligation TE-DOC-R1 (documentation lane; no implementation change authorized)

The documentation lane shall correct the shared-typed-evidence supporting-control row (and the repair artifact's audit basis, by additive erratum) so that:

1. The adoption inventory is complete: it must name the `lib/integrations/datatruck-import.ts` `delivery_document` evidence-registration call site alongside the ancillary and settlement chains.
2. The datatruck adoption is characterized accurately: it is a synthetic-import evidence chain (the evidence purpose text is literally `Synthetic Datatruck …`), distinct in kind from the production-domain ancillary/settlement chains.
3. The final-status cell is updated so the adoption surface it describes is the complete inventory, with the synthetic chain distinguished.
4. Any future "only"-quantified inventory claim must be verified by exhaustive search at the time of writing. Compliance recommends the documentation lane adopt a mechanical call-site enumeration step for all inventory claims, given this is now the third precision defect found in the repair series (RE-DOC-R1, UE-DOC-R1, TE-DOC-R1) and the first that is an outright false factual claim rather than a strength overbreadth.
5. The correction must not authorize or imply any implementation change. Whether the datatruck synthetic adoption *should* exist is a product/canon question outside this obligation.

## Relationship to standing obligations

TE-DOC-R1 joins RE-DOC-R1 (reports-exports truncation notice) and UE-DOC-R1 (ingestion-integrity strength) as open documentation-lane corrective obligations. The interaction with SD-DOC-R1–R11 (P11-034 synthetic demonstrations) is noted: the omitted adoption chain is itself synthetic demonstration machinery, so correcting TE-DOC-R1 will make the traceability matrix's synthetic-demonstration surface more visible, not less — which is the direction the P11-034 HOLD requires.

## Validation evidence

- Compact canon probe (`lane-evidence/compliance/probe-typed-evidence-control-review.py`): **23/23 PASS**, exit `0` — including positive confirmation of the defect at the reviewed commit's own blob, exact migration-mechanics verification, and row stability at integration head.
- Structural validator (`lane-evidence/compliance/validate-typed-evidence-control-review.py`): exit `0`, `errors=0`.
- Static validation at reviewed-head working tree: vitest 31/31, validate:legal 49 documents/185 decision rows, migration-list conformant 244 migrations, phase12 validator 175 requirements (totals unchanged).

## Lane-conduct attestation

This review is additive evidence only. No implementation, migration, schema, product code, test, legal source, generated legal document, or database state was authorized, directed, or performed. TE-DOC-R1 is a documentation-truth obligation only.
