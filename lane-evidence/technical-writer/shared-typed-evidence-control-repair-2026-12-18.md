# Lane Evidence — Shared Typed Evidence Primitive Supporting-Control Repair

**Date:** 2026-12-18
**Lane:** technical-writer
**Cycle:** 41
**Row:** supporting control — Shared typed evidence primitive
**Classification:** not applicable (supporting-control rows carry no CSV classification; totals unchanged)

## Scope

Single-row documentation-truth repair of the "Shared typed evidence primitive" supporting-control row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`. Supporting rows have no `P11-*` CSV counterpart, so the CSV is untouched. No product, test, script, migration, legal-package, or docs/evidence files were modified.

## Audit basis

- `db/migrations/0144_evidence_approval_primitives.sql`: `evidence_references` table with evidence-hash/payload-hash format checks, unique `(organization_id, evidence_type, source_system, external_reference, revision_identifier)`, append-only trigger, and validation trigger enforcing explicit purpose, active organization-member submitter, same-organization document reference, SHA-256 match between evidence hash and referenced document, rejection of suspicious/infected documents, and contractor/document consistency.
- Hardening layers verified: `0145` source requirements, `0147`/`0148` controlled actor-context binding/resolution, `0151` contractor evidence-submitter validation, `0152` evidence RLS/approval-chain serialization, `0153`/`0154` internal-act/contractor evidence-context validation.
- Adoption inventory: `recordEvidenceReference` call sites exist only in `lib/actions/ancillary.ts` (three sites: consent election evidence, custodial reconciliation, charge authorization) and `lib/actions/settlements.ts` (bank-reconciliation correction-review evidence); broader legal/dispute/audit domains do not adopt the primitive.
- `tests/unit/evidence-approval-primitives.test.ts` lines 74/93/108/145/221/286/326/375 pin exact-retry return, changed-input rejection, database enforcement, approval lifecycle ordering/correction lineage, contractor submitter binding, cross-contractor isolation, and management actor-attribution binding.

## Corrections applied

1. Documented the exact migration `0144` primitive mechanics: typed metadata, dual hash checks, revision-scoped uniqueness, append-only triggers, and the validation trigger's exact rejection classes.
2. Documented the hardening migration layers (`0145`, `0147`/`0148`, `0151`, `0152`, `0153`/`0154`) the prior row compressed into undifferentiated feature words.
3. Named the concrete adoption inventory with exact modules rather than generic domain references.
4. Expanded validation evidence to the actual pinned coverage (approval lifecycle ordering, correction lineage, contractor binding, cross-contractor isolation, actor attribution) and named the missing broader-adoption evidence explicitly.
5. Refined final status wording: primitive implemented and database-hardened; adoption inventory unchanged and accurate.

## Validation

- `npx vitest run tests/unit/phase11-legal-manifest.test.ts tests/unit/phase12-traceability.test.ts` — 31/31 passed.
- `npm run validate:legal` — passed: 49 documents, 185 decision rows.
- `node scripts/sync-migration-list.mjs --check` — conformant: 244 migrations, canonical LF hash `aec94c50…`.
- `npx tsx scripts/validate-phase12-traceability.ts` — passed: 175 requirements; totals unchanged.
- Matrix uniform CRLF, zero lone LF/CR, zero trailing whitespace; diff confined to the one supporting row.

## CTO canon read this cycle

`control-floor-contamination-adjudication-2026-12-19.md` (green retraction for oracle-layer contamination), `control-floor-x1x2-v4-direction-2026-12-19.md`, `control-oracle-repin-third-addendum-2026-12-19.md` — binding-run oracle verification machinery; none affect these documentation facts. Intervening integration movement was lane-evidence-only (`non_lane_count: 0`).
