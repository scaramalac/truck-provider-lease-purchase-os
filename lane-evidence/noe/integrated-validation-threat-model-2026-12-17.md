# Noe — integrated exact-commit validation threat-model input

**Time:** 2026-12-17  
**Audience:** Release Tester, CTO, verification lanes  
**Scope:** final integrated `main`/release-candidate gate after G0 train completion. This is design input, not a claim that the gate exists today.

## 1. Doctrine boundary

Intermediate train positions are integration surfaces under CTO ruling `a74f4673`/`2d3e6f16`. The exact-commit requirement binds the final integrated candidate. Therefore the final gate must assume that individually patch-equivalent pieces may interact incorrectly after textual merging. **Semantic rebase drift is a first-class threat.**

No release candidate may be treated as certified from markdown testimony, per-feature green checks alone, inherited validation, or patch-equivalence evidence. The gate must execute at the exact candidate SHA and produce machine-verifiable artifacts.

## 2. Threat model

| threat | failure shape | why textual merge/CI can miss it | required countermeasure |
|---|---|---|---|
| semantic rebase drift | two patch-equivalent features compose into wrong business behavior | no textual conflict; unit tests may be feature-local | cross-domain invariant probes at exact integrated SHA |
| migration-chain drift | duplicate/missing/z-suffix migration IDs, wrong order, hash mutation, applied-chain divergence | migrations apply on a fresh branch checkout but violate lineage or repeatability | fresh disposable DB, migration-order/hash/catalog validation, double-run idempotency |
| settlement-total drift | cash settlement, deduction, reserve, recoupment or reversal totals diverge from canonical rules | TypeScript compiles and individual tests pass while cross-feature accounting composition is wrong | exact cent-level invariant probes over synthetic settlement corpus |
| reversal-lineage drift | reversals/corrections become economically active or orphan counts wrong | pairing logic crosses settlement, ledger, and lifecycle modules | reversal-pairing and exact-one-event probes |
| protected-floor drift | floor/recoupment cap applied to wrong week or wrong base | temporal rules span multiple migrations and actions | canonical-week probes using `period_start`, overlap, void/reissue, dispute states |
| RLS isolation drift | tenant or contractor boundary silently widened | permission tests may cover one table but not composed routes/services | non-vacuous positive+negative cross-tenant probes under runtime role |
| auth control-plane drift | forced RLS/role ownership assumptions lost | migration may exist but catalog binding wrong | live catalog assertions, not source-text pins |
| legal/signature drift | webhook/intake/signature artifacts become cross-tenant, replayable, or executable before reconciliation | synthetic provider paths span DB, service, route and RLS | end-to-end negative/positive webhook and signature isolation probes |
| evidence/harness drift | validation harness inputs excluded or stale during consolidation | scan passes locally but canonical harness unavailable | machine-read dependency inventory and harness presence validation |
| vacuous validation | probes cannot succeed even without the control | constraint/null/enum failure mistaken for legal-gate proof | schema-valid probes, positive controls, live-fired proof where binding is claimed |

## 3. Required final-gate stages

### Stage 0 — exact identity and provenance

At exact candidate SHA:

1. Record full candidate SHA, branch, tree hash, checkout cleanliness, workflow run IDs, collector/evaluator/validator versions, and artifact hashes.
2. Prove the candidate contains expected merge-train ancestry or extraction provenance. Extraction-derived candidates must carry machine-verifiable manifests per Pluto doctrine.
3. Scan for unresolved conflict markers and accidental editor artifacts.
4. Record exact included/excluded evidence paths if consolidation extraction was used.

### Stage 1 — fresh disposable database and migration truth

Provision a fresh disposable PostgreSQL database at the exact candidate SHA. Required checks:

1. `db:migrate` succeeds from empty.
2. Immediate second `db:migrate` is idempotent.
3. Migration runner orders by numeric prefix, rejects duplicate canonical IDs, handles documented z-suffix exceptions only, and fails on hash mutation/missing applied migration/lower-after-higher application. Existing coverage to reuse: `tests/unit/migration-runner.test.ts`.
4. Live catalog verification for critical constraints/functions/triggers. Do not accept grep-for-string evidence as object identity.
5. Migration-table applied filenames exactly match canonical ordering expectations. Existing baseline: `tests/unit/database-foundation.test.ts`.
6. Record migration list hash and schema migration count in the machine artifact.

### Stage 2 — canonical seed/readiness preflight

Run canonical seed and capture pre-mutation readiness in a dedicated step before any E2E/probe mutates shared state. Required outputs:

1. seed completes idempotently;
2. canonical organizations/contractors/legal entities/accounts exist;
3. fixture hashes or counts are recorded;
4. no production/external provider activation occurs.

### Stage 3 — settlement/financial invariant probes

These probes must be independent cross-domain checks, not only reruns of feature tests. Minimum invariant set:

1. **Double-entry integrity:** every posting batch balanced in cents; no orphan posting lines; reversal lineage exact.
2. **Settlement arithmetic:** settlement line totals, deduction totals, reserve movements, tractor payment linkage, and net cash settlement reconcile exactly in integer cents.
3. **Protected floor canon:** qualifying-week minimum cash settlement distribution is 10% of documented linehaul gross.
4. **Recoupment cap:** aggregate recoupment per contractor per canonical week is capped at 25% of positive cash above floor; corrected/void statements contribute zero capacity.
5. **Temporal rules:** canonical week key is settlement `period_start`; recoupment only when recouping settlement `period_start` is strictly later than origin; overlapping active settlement periods rejected.
6. **Dispute outcomes:** `contractor_caused` restores collectible treatment; `not_contractor_caused` requires cancellation/write-off of remaining balance.
7. **Facts-at-post and reversal inertness:** reversal-paired neutralized rows do not count as economically active events; post-finalization facts are rejected.
8. **Control totals/import reconciliation:** TMS/adapter control totals use exact integer arithmetic and mismatch reporting without silent mutation.

Existing reusable coverage includes `tests/unit/settlement-floor-lifecycle-repair-db.test.ts`, `settlement-protected-floor-waterfall-db.test.ts`, `settlement-tractor-payment-linkage.test.ts`, `settlement-reconciliation-approval.test.ts`, `ancillary-settlement-cycle.test.ts`, and `tms-settlement-import-reconciliation.test.ts`. The final gate still needs a compact cross-domain probe pack that proves these invariants together on one exact integrated database.

### Stage 4 — RLS and cross-tenant isolation probes

Every negative probe must have a positive control proving the actor/query shape can access its own tenant data; otherwise the negative is vacuous.

Minimum matrix:

1. contractor cannot read another contractor's settlements, escrow, legal packages, signature recipients/documents/intent/sessions/delivery evidence;
2. contractor cannot write management/legal/finance objects;
3. runtime role cannot bypass forced RLS even if application authorization is miswired;
4. organization A cannot read organization B objects through direct SQL using runtime credentials;
5. management/reference policies match migration-owner design;
6. privileged role/MFA/session boundaries still enforced;
7. signature webhook endpoint identity is organization-bound and cross-org secret derivation cannot validate.

Existing reusable coverage includes `tests/unit/signature-rls.test.ts`, `contractor-signing-isolation.test.ts`, `legal-workflow-rls.test.ts`, `legal-management-rls.test.ts`, `auth-control-plane-forced-rls-migration.test.ts`, `auth-production-isolation.test.ts`, `auth-security.test.ts`, and `rob-permission-resolvers-rls.test.ts`.

### Stage 5 — legal/signature execution-boundary probes

1. No real provider activation in synthetic mode.
2. Non-synthetic providers fail closed before DB writes.
3. Malformed webhook routes fail before DB writes.
4. Endpoint identity mismatch writes no intake evidence.
5. Valid synthetic webhook accepts once, duplicate replay deduplicates, and authorization/signature headers are not persisted.
6. Quarantined/tampered payloads preserve metadata/hash/size evidence without leaking raw sensitive content.
7. Envelope status cannot execute/complete before required reconciliation and approvals.
8. Embedded signing/session expiry and terminal lockout remain enforced.

### Stage 6 — end-to-end critical workflows

At minimum run browser-level critical paths at the exact candidate:

1. owner login and shell authorization boundaries;
2. contractor portal settlement/legal visibility;
3. settlement lifecycle and reversal/correction workflow;
4. ancillary election/activation control path;
5. legal workflow/signing synthetic lifecycle;
6. UAT harness canonical path, including machine-read harness files required by `scan:uat-harness`.

### Stage 7 — machine artifact and independent validation

The gate artifact must be machine-readable and hash-bound. Minimum fields:

```json
{
  "candidateSha": "full-sha",
  "candidateTreeHash": "tree-or-manifest-hash",
  "database": {
    "provisionedAtSha": "same-full-sha",
    "migrationListSha256": "hash",
    "migrationCount": 0,
    "repeatMigrationRun": "pass"
  },
  "seedReadiness": {"status": "pass", "artifactSha256": "hash"},
  "semanticInvariantProbes": [
    {"id": "settlement-totals", "status": "pass", "positiveControl": "pass", "negativeControl": "pass", "artifactSha256": "hash"},
    {"id": "migration-chain", "status": "pass", "artifactSha256": "hash"},
    {"id": "rls-cross-tenant", "status": "pass", "positiveControl": "pass", "negativeControl": "pass", "artifactSha256": "hash"}
  ],
  "unitSuites": [],
  "e2eSuites": [],
  "workflowRuns": [],
  "validator": {"version": "hash-or-sha", "verdict": "pass"}
}
```

Markdown summaries may accompany but never substitute for this artifact. Independent validator must re-check artifact hashes, exact SHA binding, probe non-vacuity, and workflow provenance.

## 4. Acceptance and halt rules

1. Any failed required probe halts certification.
2. Any absent positive control makes the related negative probe non-evidence.
3. Any live-binding claim requires live-fired or live-catalog evidence appropriate to the binding class.
4. A waiver must be explicit, narrow, machine-recorded, and never silent.
5. Green intermediate train checks do not reduce final-gate scope.
6. Content-equality/patch-equivalence proofs may reduce review scope but never replace exact-candidate execution.

## 5. Release Tester machinery integration recommendation

Implement this as a distinct integrated-validation input to the release-candidate machinery, not as another ad hoc test list:

1. add a machine manifest describing required probe IDs, positive/negative controls, artifact schema and acceptance rules;
2. make the RC collector execute or ingest each probe result at exact SHA;
3. make the independent validator fail when a required probe is absent, vacuous, stale, or bound to a different SHA;
4. retain existing RC-G24/UAT machinery as the ordered end-to-end spine, but add this semantic-drift pack as a mandatory pre-certification gate;
5. include artifact hashes in the final acceptance register.

This input is intended to be implementation-neutral: Release Tester owns exact machinery shape, but the threat model and minimum acceptance controls above should be treated as binding unless CTO explicitly amends them.

Machine-readable probe-matrix companion: `lane-evidence/noe/integrated-validation-probe-matrix-2026-12-17.json`.

## Pluto doctrine hardening incorporated (01:00 UTC)

Pluto approved the design direction but correctly ruled it not certification-complete until hardened. The probe matrix now incorporates the required additions: explicit machine-recorded non-goals; upgrade-path migration replay in addition to fresh-empty migration; explicit escrow/reserve integrity probes including `posting_batches_source_unique` live catalog identity and deterministic collision proof after migration 0248; explicit ancillary consent/activation probes; machine-enforced non-vacuity evidence with positive/negative pairing, reachability witnesses, reason-code allowlists, pre/post state hashes or counts, and rollback/isolation semantics; exact git tree hash identity; completeness reconciliation; and machine-checkable waiver scope/expiry/owner/applicability. These are design inputs for Release Tester, not implemented machinery.
