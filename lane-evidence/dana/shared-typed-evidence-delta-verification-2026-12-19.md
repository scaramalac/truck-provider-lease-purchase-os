# DANA — shared-typed-evidence supporting-control delta verification (2026-12-19)

**Lane:** Dana  
**Repository/branch:** `scaramalac/truck-provider-lease-purchase-os`, `devin/phase11-ancillary-election-consent`  
**Evidence HEAD at verification:** `2dffa3351b5fd406f96c2559a058b1873e186f2a`  
**Docs commit under review:** `2ae3fc25c420356d6ab29ab42680e478edb498b1` — `docs(technical-writer): correct shared typed evidence primitive semantics`  
**Canon refresh:** read `vpk-v4-scope-adjudication-2026-12-19.md` and `control-oracle-repin-third-addendum-2026-12-19.md`. These concern binding-run oracle/control-floor machinery and v4/v4.1 scope. They do not change the static/pure facts of this documentation-verification tranche or Dana's freeze posture. Canonical-LF hashing is used.  
**Evidence posture:** additive lane evidence only; no product files modified or committed by Dana  
**Result:** the repaired supporting-control row is **substantially corroborated in bounded static/pure scope, but materially incomplete and imprecise at integration tip**. The migration `0144` primitive, the listed `0145`/`0147`/`0148`/`0151`/`0152`/`0153`/`0154` hardening layers, canonical retry/conflict helper mechanics, ancillary/settlement adoption, declared primitive-test inventory, and bounded absence of legal-workflow/dispute/audit adoption are corroborated. However, the row is materially incomplete and imprecise at integration tip: it omits the production Datatruck import adoption in `lib/integrations/datatruck-import.ts`; it omits primitive schema/hardening migrations `0167` and `0185` even though the claimed ancillary exact-terms and custodial-reconciliation adoption depends on them; and its validation-trigger wording is compressed because it describes the initial `0144` shape without expressly saying that later migrations add a bound active contractor-user path and a stricter scan boundary. Database runtime behavior remains locally **INCONCLUSIVE**. This is traceability verification only and causes **no CO01–CO20 matrix upgrade**.  
**Binding-use boundary:** Windows-produced Dana evidence is development/fast-follow evidence only and is non-certifying under the CTO Linux pivot.

## 1. Purpose and scope

This tranche verifies the repaired `Shared typed evidence primitive` supporting-control row in `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`. It does not certify production evidence security, does not execute a live deployment, and does not re-open the full CO01–CO20 matrix. The verification question is whether the row's implementation, validation-evidence, caveat, and absence claims accurately describe the repository surface at integration tip.

Exact row identity at evidence HEAD:

- row text bytes: **1,861** canonical-LF bytes
- row SHA-256: `cbd1aaa1ee96a25d6d5797c10bae0f719dcdf4b8a2502298f381fa0878700b7b`
- row occurrence count: exactly one
- matrix cells: four non-empty table cells
- CSV counterpart: none; this is a supporting-control row, and `docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv` correctly remained untouched

## 2. Evidence-semantics controls applied

- **Static probe PASS** means the exact enumerated source/test-content controls passed. In this probe several controls deliberately measure documentation defects; probe PASS therefore means the measurement machinery succeeded, not that the row is fully truthful.
- **Pure Vitest PASS** means pure/static adjacent scope only.
- **DB environment failure** is **INCONCLUSIVE**, not a product failure, because tests failed before database assertions for missing local migration/runtime credentials.
- **Zero-hit absence scan** means zero hits under the declared exact invocation/path needles; it is bounded evidence, not mathematical proof under every indirect alias.
- **Traceability corroboration** is not implementation certification and not production authorization.

## 3. Executed evidence

| Evidence item | Result | Scope boundary |
|---|---|---|
| Positive/static probe `probe-shared-typed-evidence-delta-positive.mjs` | **PASS — 9/9 groups, 47/47 boolean controls** | Static development evidence only. Covers row identity, migration `0144`, listed hardening layers, helper semantics, adoption inventory, later dependency migrations, validation wording precision, test inventory, and bounded broader-domain absence. |
| Pure adjacent Vitest: `datatruck-csv.test.ts`, `ancillary-terms.test.ts` | **PASS — 2/2 files, 16/16 tests** | Pure CSV validation and ancillary terms/canonicalization scope only; does not execute typed-evidence database behavior. |
| DB-attempt Vitest: `evidence-approval-primitives`, `ancillary-database-controls`, `ancillary-settlement-cycle`, `correction-action-permission-boundary` | **27/27 environment-failed before DB assertions** | Local `MIGRATION_DATABASE_URL`/database estate absent. Database retry, uniqueness, validation, RLS, approval-chain, and adoption behavior remain INCONCLUSIVE, not product failures. |
| Traceability Vitest: `phase11-legal-manifest`, `phase12-traceability` | **PASS — 2/2 files, 31/31 tests** | Static traceability consistency only. |
| `npm run typecheck` | **PASS** | Compile-time type consistency only. |
| `node scripts/sync-migration-list.mjs --check` | **PASS — 244 migrations synchronized** | Inventory consistency only; not migration execution. |
| `npx tsx scripts/validate-phase12-traceability.ts` | **PASS — 175 requirements** | Structural validator only; totals unchanged because no CSV counterpart exists. |
| `npm run validate:legal` | **PASS — 49 documents, 185 decision rows, execution blockers preserved** | Static legal-package validation only. |

## 4. Positive corroboration findings

### 4.1 Migration `0144` primitive surface

Migration `0144` statically corroborates the core primitive:

- creates `evidence_references` with a typed evidence enum;
- enforces SHA-256-shaped `evidence_hash` and `evidence_payload_hash` format checks;
- includes unique constraint `(organization_id, evidence_type, source_system, external_reference, revision_identifier)`;
- includes partial unique index `(organization_id, evidence_type, idempotency_key)` where the key is non-null;
- installs append-only update/delete prevention;
- validates explicit purpose, submitter membership, same-organization document references, document hash equality, scan state, and contractor/contract lineage;
- enables and forces row-level security with initial tenant/contractor boundaries.

This corroborates the existence of a real database-backed typed evidence primitive. Runtime enforcement remains locally INCONCLUSIVE.

### 4.2 Listed hardening migrations exist

The migrations expressly listed in the row are present and materially match their compressed descriptions:

- `0145` requires idempotency or source lineage;
- `0147`/`0148` bind controlled actor attribution to authenticated database context and resolve the helper explicitly through `public`;
- `0151` permits bound active contractor submitters and tightens scan acceptance;
- `0152` replaces the contractor OR-bypass-prone policies with actor isolation and serializes approval roots/chain consumption;
- `0153` adjusts documentless internal affirmative-act evidence validation;
- `0154` requires contractor evidence to be submitted by the authenticated user for the same contractor.

These are positive static corroborations only.

### 4.3 Canonical record helper mechanics

`lib/evidence/approval-primitives.ts` statically corroborates:

- local key-format/source validation and SHA-256 format validation;
- canonical typed payload construction including subject-content and related-evidence lineage fields;
- `on conflict do nothing` insertion;
- duplicate lookup by organization/type/idempotency key or organization/type/source/external-reference/revision;
- payload-hash equality for exact retry;
- distinct `evidence.reference_duplicate_retry` and `evidence.reference_idempotency_conflict` audit actions;
- `evidence.reference_created` audit for created rows.

This corroborates canonical retry/conflict helper mechanics in static source scope.

### 4.4 Ancillary and settlement adoption exists

Production-source adoption exists as claimed in:

- `lib/actions/ancillary.ts` — three call sites: management consent evidence, custodial external reconciliation, and contractor affirmative charge election;
- `lib/actions/settlements.ts` — one call site for bank-reconciliation correction-review evidence.

These call sites use typed evidence for consent/reconciliation/correction workflows. Runtime execution is DB-inconclusive locally.

### 4.5 Declared primitive-test inventory is truthful as written

`tests/unit/evidence-approval-primitives.test.ts` statically contains the claimed coverage:

- document-backed typed evidence exact retry;
- changed-input key rejection without a second row;
- database negative tests for document hash, scan state, typed metadata, and append-only controls;
- approval lifecycle ordering, actor independence, high-impact evidence, correction lineage, and idempotent retry;
- contractor-authored submitter binding;
- cross-contractor read/write isolation;
- management actor-attribution binding.

The row's test-inventory sentence is materially accurate. All of these tests are DB-dependent and locally INCONCLUSIVE.

### 4.6 Broader legal/dispute/audit adoption absence is bounded-corroborated

A bounded exact invocation scan found no `recordEvidenceReference(db` production adoption in legal-workflow, dispute, or audit-named surfaces, and no committed legal/dispute/audit-named test file directly invoking the helper. This corroborates the row's narrower absence sentence under those exact needles. It does not prove that no indirect future or aliased integration could exist.

## 5. Material documentation-truth defects

### 5.1 Production Datatruck import adoption is omitted

`lib/integrations/datatruck-import.ts` contains a production-source `recordEvidenceReference` adoption for `delivery_document` evidence with `sourceSystem: 'datatruck_csv'`. The row names only ancillary and settlement modules in its concrete-adoption sentence and the final status names only ancillary consent/custodial verification plus settlement correction workflows. The technical-writer artifact goes further and expressly claims call sites exist “only” in ancillary and settlements; that artifact statement is false.

The row itself is existential rather than explicitly exhaustive — it does not use the literal word “only” — but its header is “Actual implementation at integration tip” and its concrete adoption inventory omits an actual production integration adoption. A canon consumer would undercount the implementing surface and miss the Datatruck import security/evidence path. This is a material completeness defect even though it is not a false adoption sentence.

### 5.2 Migration `0185` is necessary for the claimed custodial-reconciliation adoption but is not cited

Migration `0144`'s evidence-type enum does **not** include `external_reconciliation`. Migration `0185` adds that type, adds `related_evidence_reference_id`, and requires external reconciliation evidence to reference the exact evidence subject. The claimed custodial-reconciliation adoption in `lib/actions/ancillary.ts` uses exactly:

- `evidenceType: 'external_reconciliation'`
- `relatedEvidenceReferenceId`

Therefore the primitive/hardening migrations cited in the row do not account for a schema layer without which one of the row's own claimed adoption chains cannot exist. Omitting `0185` is material.

### 5.3 Migration `0167` is necessary for exact-terms evidence binding but is not cited

Migration `0167` adds `subject_content_hash` to `evidence_references` and binds evidence to exact disclosed terms. The ancillary adoption call sites pass `subjectContentHash`, and election-validation machinery compares that field to `terms_disclosure_hash`. The row does not mention `0167`, even though it is part of the primitive schema surface on which the claimed ancillary consent/custodial verification adoption depends. Omitting it is material to actual-integration-tip traceability.

### 5.4 Active-organization-member submitter wording is compressed

The row says the validation trigger requires “an active organization-member submitter.” That was the initial `0144` shape, but it is not the current necessary condition at integration tip. Since `0151`/`0154`, the current validation logic permits a bound active contractor user, and the contractor path requires same-contractor authenticated context rather than organization membership.

Because the sentence is attached to the `0144` primitive description and the row separately lists `0151` as contractor evidence-submitter validation, this is not an outright false statement about the initial migration. It is nevertheless compressed and easy to misread as the current necessary condition. A precise row would say the initial trigger required an active organization member and later hardening added the bound active contractor-user path.

### 5.5 Scan-rejection wording is underinclusive

The row says the validation trigger rejects suspicious/infected documents. That is accurate for the initial `0144` trigger and remains true as far as it goes. Current validation is stronger: it rejects any referenced document whose `malware_scan_status` is not `clean` or `not_required` — including pending, failed, suspicious, and infected states. The row underreports the fail-closed scan boundary but does not falsely deny it.

### 5.6 Uniqueness and hash-check wording need strength qualification

Two smaller precision boundaries remain:

- The row names revision-scoped uniqueness but omits the separate partial unique index on `(organization_id, evidence_type, idempotency_key)`, even though that index is central to exact retry behavior. Also, SQL unique constraints do not constrain rows when `external_reference` is null; null-external rows rely on the idempotency/source constraints and partial key index.
- The database hash checks are format constraints, plus trigger equality to a referenced document where applicable. `evidence_payload_hash` canonical correctness is helper-computed and used for exact retry comparison; the database does not independently recompute canonical payload content because the payload itself is not stored. The row's compressed “exact-hash/payload-hash checks” wording should not be read as a full database proof of payload canonicalization.

These do not negate the primitive, but they bound its strength.

## 6. Matrix impact

**No CO01–CO20 matrix impact.**

The final consolidated classification remains:

- **0 satisfied**
- **9 verified-gap:** CO01–CO04, CO06–CO10
- **1 current-horizon-inapplicable:** CO05
- **10 blocked:** CO11–CO20

This supporting-control row does not itself close any objective. It does affect documentation-truth quality for shared evidence primitives relied on by financial/legal controls, but it does not upgrade implementation completeness.

### 6.1 Compliance-lane concordance

Compliance published `typed-evidence-control-canon-review-2026-12-19.md` with verdict **FAIL in one material respect** and corrective obligation **TE-DOC-R1**, centered on the same Datatruck adoption omission Dana independently identified. Dana concurs with that obligation. Dana's report is additive rather than contradictory: it additionally records the `0167`/`0185` dependency omissions and the compressed validation/scan/hash wording boundaries. Compliance correctly notes that the Datatruck chain is synthetic-purpose evidence machinery; that characterization does not remove it from the actual implementation inventory.

## 7. Canonical-LF artifact index

Hashes below are SHA-256 over artifact bytes after CRLF-to-LF normalization. They are content hashes, not claims of certification. The report itself is not included in this table to avoid self-reference; its post-push canonical hash is recorded in Dana heartbeat evidence.

| Artifact | Canonical-LF SHA-256 | Bytes |
|---|---:|---:|
| `lane-evidence/dana/probe-shared-typed-evidence-delta-positive.mjs` | `6ce363cefbce00f587c5b216ed023e0b87a70d1ed6df6b6b8150c0d75c63dac5` | 14777 |
| `lane-evidence/dana/probe-shared-typed-evidence-delta-positive-output.json` | `24755c4a4105969fcfea78ccb7c9ae40a2e59657fb243ac01862c989ccb9f2a1` | 5078 |
| `lane-evidence/dana/probe-shared-typed-evidence-delta-positive-run.txt` | `ca53462063fb86e114f2e6290cf83eb0a7ae8f8ee7009a4c3f16ea0aa47dae08` | 1334 |
| `lane-evidence/dana/shared-evidence-pure-vitest-run.txt` | `de7ba405fbc40df95c42e62821cac9c2474e0fcca535dbb9568d47b87e1e078c` | 191 |
| `lane-evidence/dana/shared-evidence-db-attempt-vitest-run.txt` | `ac481aec5369a05dec61525e03db669e3daca3893e1affedbe22a0eb04fa69a4` | 33712 |
| `lane-evidence/dana/shared-evidence-traceability-vitest-run.txt` | `54518af95a81f80f1108fd500534f500f6292972335cb114e6720818c27b3964` | 192 |
| `lane-evidence/dana/shared-evidence-typecheck-run.txt` | `facc8715c324be6b844c7ce6f212b9a9a094b6e16ba947faf8356f192f01471e` | 68 |
| `lane-evidence/dana/shared-evidence-migration-list-run.txt` | `2fb61fe011986da9a514d8d392f6629419bfb9bd09b30c79ebdf1e62c3ad760f` | 184 |
| `lane-evidence/dana/shared-evidence-phase12-validation-run.txt` | `d855384b092d1d83d1dc0fb77c493f81234ea339a8070c3d1f5b4a23f14109ba` | 262 |
| `lane-evidence/dana/shared-evidence-legal-validation-run.txt` | `f5ec837128755ee1019a1686889727d7ed9c2213116f37ec5ff5c2421013a45f` | 187 |
| `lane-evidence/dana/shared-evidence-delta-artifact-hashes-canonical-lf.json` | `f9f8168b096186a0a1c026c90b7fa56be58792a80bbc42489735f10cae12378e` | 2195 |

## 8. Final verdict

**Shared-typed-evidence supporting-control row: SUBSTANTIALLY CORROBORATED in bounded static/pure scope, but MATERIALLY INCOMPLETE/IMPRECISE at integration tip.**

Dana records:

- **migration `0144` primitive surface:** PASS in static migration scope; runtime INCONCLUSIVE;
- **listed `0145`–`0154` hardening layers:** PASS in static migration scope; runtime INCONCLUSIVE;
- **canonical record helper retry/conflict mechanics:** PASS in static source scope; runtime INCONCLUSIVE;
- **ancillary and settlement adoption:** PASS in static production-source scope; runtime INCONCLUSIVE;
- **declared primitive-test inventory:** PASS in static source scope; execution INCONCLUSIVE locally;
- **broader legal/dispute/audit adoption absence:** corroborated under bounded exact scan;
- **Datatruck integration adoption inventory:** MATERIAL OMISSION — actual production adoption exists outside the row inventory, and the writer artifact's “only” inventory claim is false;
- **migration dependency completeness:** MATERIAL OMISSION — `0167` and `0185` are required primitive schema/hardening layers for the claimed ancillary exact-terms and custodial-reconciliation adoption but are absent from the row;
- **validation-trigger submitter wording:** compressed/imprecise — the initial `0144` condition is real, but the row does not expressly state the later bound active contractor-user path;
- **CO01–CO20 matrix classification:** unchanged.
