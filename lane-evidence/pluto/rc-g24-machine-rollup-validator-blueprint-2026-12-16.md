# Pluto blueprint — RC-G24 machine rollup and validator for exact freeze execution

**Author:** pluto | **Date:** 2026-12-16 | **Observed integration tip:** `2ce22bf`
**Scope control:** blueprint only. No implementation, no application/test/migration edits, no driver execution, no database access.
**Builds on:** `v2-rc-harness-g24-validation-review-2026-12-16.md`, `v2-rc-harness-remediation-blueprint-2026-12-16.md`, and `uat-harness-v2-wiring-blueprint-2026-12-16.md`.

## Executive verdict

RC-G24 needs one machine-generated rollup artifact, not 52 independently interpreted markdown files plus a hand-written index. The minimum trustworthy artifact is a hash-bound execution package that proves, in one machine-validated object:

1. all 52 scripts were run against the same exact freeze commit;
2. the target database was newly provisioned for that freeze run and exactly matches the canonical migration manifest;
3. harness/collector/emitter/validator self-provenance is pinned by file hash;
4. dynamic subjects and object IDs are recorded rather than inherited from Atlas rehearsal state;
5. G12 has exact response bytes, SHA-256, byte length, content type, request identity, and purpose-token audit correlation for all 12 combinations;
6. the controlled negative probes and G14 mutation probes actually ran and failed closed where required;
7. synthetic-only/zero-production boundary evidence is machine-scanned, not asserted;
8. the RC CI-gate v2.1 artifact is linked, re-evaluated, and pinned to the same commit; and
9. the final verdict uses no stronger wording than the required synthetic-only non-authorization wording.

A rollup lacking any of those facts is development evidence only and must fail closed for RC reliance.

Upstream concurrency note: Atlas validation record `6b15a90` is useful harness evidence — complete and decline chain modes ran dynamically — but it remains non-RC execution evidence because it used the long-lived `lease_purchase_os_atlas` database, did not produce the machine rollup specified here, and exposed two freeze-relevant controls: short-decline validation crashed rather than rendering feedback, and contractor consent can persist across chains. The rollup therefore must prove fresh-fixture consent state and validation-failure UX rather than inferring them from chain completion.

## 1. Minimum artifacts in the execution package

The freeze execution should produce a directory outside the repository working tree, for example `<UAT_OUTPUT_DIR>/rc-g24/<runId>/`, containing:

| Required member | Producer | Purpose |
|---|---|---|
| `rollup.json` | rollup assembler | single machine-readable authority object defined below |
| `rollup-validation.json` | validator | validator verdict, checks, input/artifact hashes, validator self-provenance |
| `provisioning-transcript.json` | provisioning harness | ordered migration/seed/server-start/probe command evidence without secrets |
| `migration-db-rows.json` | provisioning harness | exact `schema_migrations` filename/hash rows after canonical migration |
| `seed-summary.json` | seed/provisioning harness | completion proof and non-vacuous row counts |
| `harness-provenance.json` | harness | file hashes, canon-input hashes, clean-checkout data, scanner outcomes |
| `runs/<driver>/<run>.json` | v2 drivers | exact raw outputs and object IDs; no scratch dependency |
| `artifacts/...` | drivers/emitters | screenshots, CSV/XLSX/PDF bytes or hash-addressed exports, SQL outputs, logs |
| `ci-gate-evidence.json` | v2.1 CI collector | exact same-commit CI-gate artifact, copied or hash-referenced |
| `release-artifact-manifest.json` | automated RC evidence package | optional for RC-G24 alone, required before integrated RC signoff |
| `waivers/<decision>.md/json` | named authority | only when an individual adjudicated waiver exists |
| `environment-attestation.json` | request-server attestation | build/readiness/credential-boundary evidence for the serving process |

Raw exports and screenshots must be hash-bound. They need not be committed raw if size policy forbids that, but the freeze package must preserve them outside the repository long enough for independent verification. The rollup cannot validly reference artifacts that no longer exist.

## 2. Canonical rollup schema

Use exactly one top-level schema identifier:

```ts
schema: 'rc-g24-uat-rollup/v1'
artifactType: 'rc-g24-uat-rollup'
generatedAt: string // RFC3339 UTC
runId: string       // lowercase UUID generated at freeze-run start
syntheticDevelopmentEvidenceOnly: true
productionAuthorization: false
```

### 2.1 Freeze and execution identity

```ts
freeze: {
  rcCommitSha: string,              // lowercase 40-hex
  integrationBranch: string,
  checkoutSha: string,              // must equal rcCommitSha
  checkoutCleanAtStart: true,
  shallowRepository: false,
  executionStartedAt: string,
  executionFinishedAt: string,
  executorLane: string,
  operatorRoles: string[]
}
```

Validation: `rcCommitSha`, `checkoutSha`, every script record commit, the v2.1 artifact `rcCommitSha`, migration manifest `commitSha`, and server-attestation `commitSha` must be the same lowercase 40-hex SHA. The UAT checkout must be exactly the freeze commit, not merely a descendant. A dirty start, shallow repository, mismatched commit, missing role, or reversed timestamps fails closed.

### 2.2 Database provisioning and migration/seed binding

```ts
database: {
  hostClass: 'loopback',
  dbName: string,                  // must match ^lease_purchase_os_rc_[0-9a-f]{8,40}$
  freshDisposable: true,
  priorLifecycle: 'created_for_this_run',
  provisioning: {
    transcriptRef: ArtifactRef,
    migrationCommandFamily: string,
    seedCommandFamily: string,
    migrationStartedAt: string,
    migrationFinishedAt: string,
    seedFinishedAt: string,
    migrationManifest: {
      schemaVersion: 1,
      commitSha: string,
      canonicalSha256: Hex64,
      entryCount: number,
      headFilename: string
    },
    databaseRows: {
      rowsRef: ArtifactRef,
      rowCount: number,
      rowsSha256: Hex64,
      comparison: {
        missingAppliedMigrations: [],
        unexpectedAppliedMigrations: [],
        mismatchedMigrationHashes: []
      }
    },
    seedSummaryRef: ArtifactRef,
    requiredCounts: {
      organizations: number,
      syntheticContractors: number,
      legalManifestEntries: 49,
      syntheticUsers: number
    }
  },
  canaries: {
    zeroNonSyntheticContractors: true,
    organizationPresent: true,
    syntheticEmailDomainOnly: true,
    appEnvProduction: false
  },
  disposal: {
    quarantinedForReview: boolean,
    destroyedAt: string | null
  }
}
```

`ArtifactRef` is always:

```ts
type ArtifactRef = {
  path: string,          // package-relative POSIX path
  sha256: Hex64,
  byteLength: number,    // positive integer
  contentType: string
}
```

Validation: database rows must be independently serialized with canonical key ordering and compared with the canonical migration manifest at the freeze commit. A latest-migration-only check is insufficient. Seed row counts must be positive for organizations, contractors, and users; legal manifest entries must be exactly 49. `lease_purchase_os_atlas`, `lease_purchase_os_synthetic`, or any other long-lived/reused database name is invalid for RC. The database name must embed the freeze SHA prefix or another unique run token.

The provisioning transcript may include command labels, exit codes, timing, redacted environment keys, and hashes of stdout/stderr artifacts. It must never contain passwords, MFA secrets, cookies, tokens, real hostnames, or credential values.

### 2.3 Harness self-provenance

```ts
harnessProvenance: {
  schema: 'uat-harness-v2-provenance/1',
  provenanceRef: ArtifactRef,
  checkout: {
    sha: string,
    cleanAtStart: true,
    shallowRepository: false,
    branch: string
  },
  files: {
    coreHarness: { path: 'lane-evidence/atlas/uat-execution/harness/harness2.mjs', sha256: Hex64 },
    drivers: Array<{ path: string, sha256: Hex64, role: string }>,
    emitters: Array<{ path: string, sha256: Hex64 }>,
    canonInputs: Array<{ path: string, sha256: Hex64 }>,
    uatContract: { path: 'docs/phase11-execution-gate-uat-scripts.md', sha256: Hex64 }
  },
  scans: {
    harnessScanRef: ArtifactRef,
    result: 'pass',
    v1ImportCount: 0,
    forbiddenLiteralCount: 0
  }
}
```

Validation: every executable driver that contributes evidence must be individually hash-listed. Canon inputs must include at least `eg-meta.json`, `eg-sections.json`, and `synthetic-evidence.pdf`; their hashes must match the committed files at the freeze commit. The scanner artifact must independently prove no remaining v1 import in executable evidence drivers and no fixed Atlas/0236/3110 emission metadata. If a driver is absent because its gate is manual, the rollup must name the substitute manual evidence collector and hash it as a driver-like input. Unpinned evidence code is fail-closed.

### 2.4 Serving environment and credential boundary

```ts
servingEnvironment: {
  baseUrl: string,                 // loopback only
  nodeVersion: string,
  platform: string,
  buildId: string | null,
  serverStartedAt: string,
  readinessStatus: number,
  requestServerAttestationRef: ArtifactRef,
  controlledCredentialsPresent: {
    DATABASE_URL_SYSTEM: false,
    MIGRATION_DATABASE_URL: false
  },
  negativeStartupProbesPassed: true
}
```

Validation: the serving process must be a production build/server shape, not a development-server-only approximation, unless CTO explicitly narrows the claim. The attestation artifact must be hash-bound and must prove controlled credential absence in request serving plus fail-closed startup when either controlled variable is present. Loopback host and readiness HTTP 200 are required. Secrets or `.env` contents must never appear.

### 2.5 Dynamic subject and object identity

```ts
subjects: {
  organizationId: UUID,
  ownerUserId: UUID,
  contractorUserId: UUID,
  contractors: Array<{
    contractorId: UUID,
    legalName: string,
    synthetic: true,
    discoveredAtRuntime: true
  }>,
  chains: Array<{
    chainId: string,
    mode: 'complete'|'decline'|'suspend_then_consent',
    contractInstanceId: UUID,
    workflowInstanceId: UUID,
    envelopeId: UUID | null,
    recipientId: UUID | null,
    signingSessionId: UUID | null,
    generatedDuringRun: true
  }>
}
```

Validation: IDs must be UUID-shaped, distinct where the role requires distinctness, and cross-referenced by the script records that used them. At least the complete-chain `contractInstanceId`, workflow instance, envelope, recipient, and signing session must be generated/discovered during the freeze run. Reuse of known Atlas rehearsal constants is fail-closed; implement this as a denylist populated from the retired v1 drivers plus a scan for hardcoded UUIDs in evidence-generation code. Legal names may be synthetic text, but may not be real entities.

### 2.6 Script record schema

The rollup must contain exactly 52 entries under `scriptRecords`, no more and no fewer:

- `UAT-G00` through `UAT-G14`, inclusive: 15 global records;
- `EG-01` through `EG-37`, inclusive: 37 execution-gate records.

Each record uses:

```ts
{
  scriptId: 'UAT-G00' | ... | 'UAT-G14' | 'EG-01' | ... | 'EG-37',
  family: 'global' | 'execution_gate',
  title: string,
  rcCommitSha: string,
  runId: string,
  executorRole: 'MGMT-LEGAL'|'MGMT-OPS'|'CONTRACTOR-UAT'|'EVIDENCE'|'DATABASE-UAT'|'MIXED',
  executorIdentity: string,
  startedAt: string,
  finishedAt: string,
  environmentRef: 'rollup.servingEnvironment',
  databaseRef: 'rollup.database',
  objectIds: Record<string, string>,
  disposition: 'PASS'|'FAIL'|'BLOCKED_FIXTURE_GAP'|'WAIVED'|'NOT_RUN',
  failureClass: null | 'legal_boundary_critical'|'evidence_critical'|'operational_blocking'|'cosmetic',
  assertions: Array<{
    key: string,
    comparator: 'eq'|'neq'|'gte'|'lte'|'contains'|'not_contains'|'exact_set'|'regex'|'hash_eq'|'count_eq',
    expected: unknown,
    observed: unknown,
    pass: boolean,
    evidenceRef: ArtifactRef | null
  }>,
  negativeResults: Array<{
    probeId: string,
    expected: string,
    observed: string,
    pass: boolean,
    evidenceRef: ArtifactRef | null
  }>,
  evidenceRefs: ArtifactRef[],
  nonAuthorizationWordingPresent: true,
  syntheticOnly: true,
  secretsScanPassed: true,
  productionApprovalClaimsPresent: false
}
```

Validation is not self-attestation: `assertions[].pass`, `negativeResults[].pass`, scan flags, and disposition must be independently recomputed by the validator from `expected`/`observed` and referenced artifacts wherever machine-comparable. A record with zero evidence references, zero assertions, missing actor/time/object evidence, malformed timestamps, wrong commit, absent non-authorization wording, secrets-scan failure, or production-approval language is nonconforming.

## 3. Required script-specific machine assertions

The validator should have an explicit assertion registry. Presence of a driver-produced “pass” string is not sufficient.

### 3.1 Global scripts

| Script | Minimum non-vacuous machine assertions |
|---|---|
| `UAT-G00` | manifest entries exactly 49; checklist rows exactly 49; execution-blocked rows exactly 49; workflow activation exactly `blocked_not_approved`; manifest hash present and hash-bound |
| `UAT-G01` | workflow status `blocked`; `activation_blocked=true`; nonempty blocking reason; exactly 17 stage rows; no completion caused only by artifact generation |
| `UAT-G02` | exact set of five missing workflow document IDs shown as blockers; no approval implication in captured text |
| `UAT-G03` | recalculation is deterministic for unchanged facts; no required row silently omitted; required classes represented according to fixture facts |
| `UAT-G04` | regeneration/replay does not mutate immutable generated package identity or produce duplicate mutable package state; exact before/after hashes or IDs recorded |
| `UAT-G05` | management review/approval simulation does not by itself remove execution blockers or authorize production use |
| `UAT-G06` | fresh fixture starts with no current consent unless the record explicitly documents an approved setup exception; consent required before package progression; negative no-consent path persists no signature/package progression |
| `UAT-G07` | generated package contents exactly match expected applicable documents; internal-only documents absent from contractor package; wrong-contractor access denied |
| `UAT-G08` | contractor signing completes only after required consent/intent; omitted-checkbox validation fails without mutation or page crash; final recipient/document execution states recorded exactly |
| `UAT-G09` | carrier two-step countersign completes after contractor execution; envelope/document counts match the run-discovered expected set; blockers remain unless lifecycle requirements truly changed |
| `UAT-G10` | too-short decline reason produces controlled validation feedback without crash or mutation; valid decline produces terminal declined state; terminal replay is non-signable; no signature completion event is persisted |
| `UAT-G11` | manual execution evidence requires independent verification; uploader self-verification is rejected; quarantined/suspicious fixture is not accepted |
| `UAT-G12` | all requirements in section 4 pass |
| `UAT-G13` | inactive contractor can read but cannot write consent/signature/decline state; no partial event row is written |
| `UAT-G14` | every enumerated consequential mutation probe fails closed with the expected legal-execution error class; positive nonwaivable credit probe succeeds; each negative transaction is rolled back; no probe state persists |

### 3.2 Execution-gate scripts EG-01..EG-37

For each EG script, minimum assertions are:

1. the mapped document IDs from canon `eg-meta.json`/`eg-sections.json` are present exactly once in the workflow checklist;
2. execution-blocking state and blocking effect match the manifest-derived expectation for the run facts;
3. the operational probe surface shows blocked/not-approved/synthetic-nonbinding state rather than operational activation;
4. contractor-facing surfaces do not expose internal-only artifacts or management-only execution controls;
5. a cross-reference to the applicable `UAT-G14` negative mutation probe exists when the gate is one of contract execution, contractor activation, equipment assignment activation, settlement posting/deduction, ancillary authorization, or title transfer;
6. the evidence contains the probe output or screenshot artifact proving the observed state; and
7. the result is `BLOCKED_FIXTURE_GAP` only when no applicable synthetic fixture exists and the missing fixture is explicitly named.

A generic assertion such as `observed: "pass"` is vacuous and invalid. The observed value must be a count, state enum, exact error class, hash, ID set, or machine-inspectable text snippet.

## 4. G12 controlled-export evidence and correlation

### 4.1 Positive matrix schema

`g12Evidence` must contain exactly 12 entries: Cartesian product of reports `inventory`, `dependency_matrix`, `readiness`, `audit` and formats `csv`, `xlsx`, `pdf`.

```ts
g12Evidence: {
  unauthenticatedProbe: {
    report: 'inventory',
    format: 'csv',
    status: number,
    finalUrl: string | null,
    noArtifactBytes: true,
    controlledExportRowsCreated: 0,
    pass: boolean
  },
  combinations: Array<{
    report: 'inventory'|'dependency_matrix'|'readiness'|'audit',
    format: 'csv'|'xlsx'|'pdf',
    purposeToken: string,
    requestId: string,
    status: 200,
    contentType: string,
    contentDisposition: string,
    response: ArtifactRef,
    responseSha256: Hex64,
    byteLength: number,
    auditCorrelation: {
      action: string,
      exactlyOneRow: true,
      requestIdMatches: true,
      purposeMatches: true,
      afterHash: Hex64,
      afterHashMatchesResponse: true,
      evidenceByteLength: number,
      byteLengthMatchesResponse: true,
      rowCount: number
    },
    contentBoundary: {
      syntheticWordingPresent: boolean,
      productionApprovalClaimsPresent: false,
      publicArtifactFindings: 0,
      secretsScanPassed: true
    },
    pass: boolean
  }>,
  negativeControlledProbe: {
    probeId: 'controlled_export_rate_limit_reject',
    arrangementRef: ArtifactRef,
    windowRowCountBeforeProbe: number,
    purposeToken: string,
    httpStatus: 429,
    artifactBytesMaterialized: false,
    controlledExportRowsForPurpose: 0,
    durableRateCountIncremented: true,
    evidenceRef: ArtifactRef,
    pass: boolean
  }
}
```

Validation requirements:

- `purposeToken` must be unique per report/format/run and conform to a strict token regex; latest-row correlation is invalid even if hashes match.
- action must be exactly `legal_<report>.<format>_exported` for current legal-workflow exports, not the unprefixed historical shape.
- the audit query evidence must include the SQL text or parameterized query shape, bound purpose token, request ID where available, row count, `after_hash`, `after_reference.byteLength`, and `after_reference.rowCount`.
- exactly one matching audit row is required; zero or multiple rows fail.
- CSV/XLSX/PDF bytes must be hash-bound artifacts. A hash copied into markdown without the response artifact is not enough.
- XLSX/PDF byte instability across requests does not matter because correlation is per-request purpose token, not byte equality across runs.
- unauthenticated access must fail closed. Current observed shape is HTTP 307 to `/login`; HTTP 401/403 is also acceptable if implemented deliberately, but HTTP 200, export bytes, or a created evidence row fails.

### 4.2 Negative controlled probe sequencing

The rate-limit arrangement must run after all positive export evidence needed for the freeze run, because it intentionally creates controlled-export history. It must use migration-owner fixture arrangement only outside request-serving credentials, create enough in-window rows to trigger the guard deterministically, then execute one request with a unique negative purpose token. The required result is HTTP 429, zero artifact bytes returned, zero controlled-export evidence rows for that purpose, and proof the durable rate count existed before rejection.

If guard ordering is remediated to pre-generation metadata reservation, the expected artifact-invalidation proof must be updated accordingly; the invariant remains that a rejected request must not produce a valid durable controlled-export artifact or a false success row.

## 5. Negative and boundary evidence outside G12

The rollup needs a top-level machine summary:

```ts
negativeMatrix: {
  applicableProbeCount: number,
  passedProbeCount: number,
  failedProbeCount: 0,
  missingRequiredProbeCount: 0,
  probes: NegativeProbeSummary[]
},
boundary: {
  syntheticOnly: true,
  zeroProductionData: true,
  zeroProductionActivation: true,
  realExternalHostnamesFound: false,
  secretsFound: false,
  credentialValuesInArtifacts: false,
  productionApprovalClaimsFound: false,
  requiredVerdictWordingExact: true,
  scanRefs: ArtifactRef[]
}
```

Every required negative in the UAT contract must either be present in `negativeResults` for the owning script or explicitly marked non-applicable with a machine-checkable reason. Blanket “not applicable” is invalid. Secret scans, host scans, public-artifact scans, and production-approval language scans must run over the freeze package before rollup validation and their report artifacts must be hash-bound.

## 6. CI-gate v2.1 linkage

```ts
ciGateLinkage: {
  artifactRef: ArtifactRef,
  schema: 'phase12-ci-gate-evidence/v2.1',
  rcCommitSha: string,
  verdict: 'pass',
  mechanism: 'commit_selection'|'empty_commit_forcing'|'workflow_dispatch',
  qualifyingRunIds: number[],
  qualifyingRunAttempts: number[],
  chainEvidenceComplete: true,
  chainTerminationStatus: 'heavy_baseline_reached'|'repository_root_reached',
  harnessProvenancePresent: true,
  evaluatorRecalculatedVerdict: 'pass',
  artifactHashMatches: true
}
```

Validation requirements:

1. recompute the SHA-256 of `ci-gate-evidence.json` and compare it to `artifactRef`;
2. parse the artifact rather than trusting copied summary fields;
3. require schema exactly `phase12-ci-gate-evidence/v2.1` or a later CTO-adopted schema explicitly supported by the validator;
4. require `rcCommitSha` equality with the freeze commit;
5. require verdict `pass`, nonempty qualifying run IDs/attempts, a lawful mechanism, complete chain evidence, terminal chain status, and harness self-provenance;
6. preferably import the pure evaluator and recalculate the verdict from embedded run/chain evidence; copied artifact verdict text alone is insufficient;
7. require the qualifying run to be exact-head pinned and the validate job successful in the same run attempt; and
8. for integrated RC signoff, additionally link `release-artifact-manifest.json` from the same exact commit and verify the artifact set hash. That linkage is not a substitute for RC-G24 and RC-G24 is not a substitute for automated validation.

## 7. Waiver and disposition model

Use a machine-explicit waiver object:

```ts
waivers: Array<{
  waiverId: string,
  scriptId: string,
  stepIds: string[],
  failureClass: 'cosmetic'|'evidence_critical'|'operational_blocking'|'legal_boundary_critical',
  authorityName: string,
  authorityRole: string,
  decisionArtifactRef: ArtifactRef,
  exactScope: string,
  rationale: string,
  compensatingControls: string[],
  expiry: string,             // RFC3339 date/datetime, required
  appliesToCommit: string,
  productionInferenceForbidden: true
}>
```

### 7.1 Potentially waivable only with named authority

Only narrow individual script failures in the lowest-risk classes may even be considered:

- cosmetic wording or visual presentation defects that do not soften the synthetic/nonauthorization boundary;
- a documented missing applicable synthetic fixture for one or more EG scripts, where the fixture truly cannot exist under current seed facts;
- non-control-critical capture-format limitations when equivalent machine-verifiable evidence exists.

Even then, the waiver must name authority, scope, rationale, compensating controls, expiry, and exact commit. Expired, broad, missing-authority, wrong-commit, or production-implying waivers are invalid.

### 7.2 Never machine-waivable for RC reliance

The validator must fail closed regardless of any waiver text for:

- missing or duplicate script records;
- fewer/more than exactly 52 records;
- wrong-commit evidence;
- absent verdict rollup or malformed schema;
- any `NOT_RUN` script;
- any global script `UAT-G00..G14` failure, including G12/G14;
- failed negative probes or missing required negative probes;
- absent/failed G12 purpose-token, byte, hash, or exactly-one-row correlation;
- stale/long-lived/reused database use;
- migration manifest mismatch or latest-only migration verification;
- harness provenance gaps, dirty/shallow execution checkout, unpinned drivers, or v1-harness dependence;
- controlled credentials present in request serving;
- production data, production activation, secret exposure, real external hostnames, or attorney/production-approval claims;
- missing synthetic-only/non-authorization verdict wording;
- CI-gate v2.1 failure, missing artifact, wrong commit, incomplete chain, or non-terminal chain evidence.

### 7.3 Verdict values

The machine validator should not collapse conditional acceptance into an unqualified pass:

| Validator result | Meaning |
|---|---|
| `pass` | all 52 records conform; zero failures, zero waivers, zero fixture gaps; all linkage/boundary/negative controls pass |
| `conditional_disposition` | evidence is structurally complete and all non-waivable controls pass, but one or more lawful EG fixture gaps or narrow named-authority waivers remain; this is not a clean RC-G24 pass and requires explicit CTO/management acceptance wording |
| `fail` | any non-waivable control fails, evidence is missing/malformed, a required negative failed, or a waiver is invalid/expired/overbroad |

`conditional_disposition` may support a risk review. It must never be rendered as `PASS` in the final rollup.

## 8. Machine validation rules

The validator must implement at least these check families, each fail-closed:

| Check family | Required validation |
|---|---|
| R24-SCHEMA | exact schema/artifact type, required fields present, enums exact, hashes lowercase 64-hex, UUIDs valid, timestamps RFC3339 and ordered |
| R24-FREEZE | exact same commit across rollup, scripts, migration manifest, server attestation, harness checkout, CI-gate artifact, and waivers; clean non-shallow checkout |
| R24-DB | disposable name regex, loopback host class, fresh-created lifecycle, full migration manifest equality, seed completion/counts, synthetic canaries |
| R24-HARNESS | every contributing driver/emitter/canon input hash-bound; no v1 dependency; scan result pass; generated evidence not dependent on scratch |
| R24-SERVER | production-shaped server readiness, request-server attestation pass, controlled credential absence, negative startup probes pass |
| R24-SUBJECTS | dynamic IDs present, UUID-shaped, generated during run, cross-referenced; retired hardcoded Atlas IDs absent |
| R24-INVENTORY | exactly 52 unique expected IDs in exact families; no extras, omissions, duplicates, `NOT_RUN`, or wrong-family mapping |
| R24-RECORDS | actor/timestamps/object IDs/evidence refs present; evidence files exist and hashes/byte lengths recompute exactly |
| R24-ASSERTIONS | script-specific required keys present; comparators machine-evaluated; zero false assertions; no vacuous `"pass"` observations |
| R24-NEGATIVES | required negative matrix complete; zero failures; rollback/no-persistence proof where applicable |
| R24-G12 | exact 12-combination matrix, byte/hash/length/content metadata, purpose-token exactly-one-row audit correlation, unauthenticated and controlled negative probes pass |
| R24-BOUNDARY | synthetic-only and zero-production scans pass; no secrets, real hosts, production claims, or missing required wording |
| R24-CI-GATE | v2.1 artifact hash-bound, same commit, schema valid, pass verdict recalculated or independently validated, complete chain, lawful mechanism |
| R24-WAIVERS | waiver objects exact, unexpired at validation time, narrow, authorized, commit-bound, and never applied to forbidden classes |
| R24-MANIFEST | package artifact manifest complete; artifact set hash recomputed; no missing referenced artifact |

The validator must exit nonzero for `fail` and should use a distinct nonzero or explicitly machine-readable zero-with-conditional mode for `conditional_disposition`; it must not repeat the historical defect where output text says FAIL but the process exits zero. Recommended semantics: exit `0` only for `pass`, exit `3` for `conditional_disposition`, exit `1` for `fail`, exit `2` for malformed invocation/input.

## 9. Non-vacuity controls required before reliance

The validator implementation must ship fixtures that prove it can both pass and fail. Minimum controls:

1. a minimal valid synthetic rollup fixture passes;
2. deleting one EG record fails with exact missing-ID detail;
3. duplicating one EG record and omitting another fails even though count remains 52;
4. changing one script commit by one hex character fails;
5. a database named `lease_purchase_os_atlas` fails even with otherwise perfect evidence;
6. latest-only migration-head evidence without full manifest equality fails;
7. a missing seed count or zero synthetic contractor count fails;
8. a missing driver hash or v1 import scan failure fails;
9. reuse of a retired Atlas hardcoded UUID fails;
10. a G12 entry with correct bytes/hash but no purpose token fails;
11. a G12 entry querying latest audit row without exactly-one-row proof fails;
12. a mismatched G12 byte length or hash fails;
13. absence of one of the 12 Cartesian combinations fails;
14. an unauthenticated probe returning HTTP 200 or creating a controlled-export row fails;
15. omission of the controlled rate-limit negative probe fails;
16. a failed G14 mutation probe or missing rollback proof fails;
17. a waiver missing authority/expiry or applied to G12 fails;
18. secrets/production-approval language in evidence fails;
19. a valid-but-wrong-commit CI-gate v2.1 artifact fails;
20. a copied pass verdict whose embedded v2.1 evidence re-evaluates to fail must fail;
21. malformed rollup input exits nonzero and never emits a pass verdict; and
22. a conditional fixture emits `conditional_disposition`, never `pass`.

Positive controls must be checked into the validator test suite with implementation file hashes pinned in the validation artifact. A validator with no positive fixture or no negative fixtures is itself non-authoritative.

## 10. Exact freeze execution sequence

The following is the minimum sequence once harness wiring and validator implementation exist. It is not authorization to execute now.

1. Select the freeze commit after heavy validation is green or force heavy validation using the adopted exact-commit mechanism.
2. Cleanly checkout exactly `<RC_SHA>` in a full non-shallow clone; verify `git status --porcelain` empty.
3. Run harness self-tests/scanners: unit tests, UAT harness scan, secret scan, host-path scan, CI concurrency scan, and request-server environment probe.
4. Create a brand-new empty PostgreSQL database named `lease_purchase_os_rc_<sha8>` or an equivalent unique run-bound name; do not clone or reuse Atlas state.
5. Run canonical migrations from the freeze checkout; capture ordered transcript and exact `schema_migrations` rows.
6. Run canonical seed with injected synthetic secrets; capture seed completion/count summary. Secrets remain outside artifacts.
7. Build and start the production-shaped server on loopback without controlled request credentials; capture readiness and request-server attestation.
8. Run mutation preflight; stop before any mutation if migration/hash/canary/server-boundary proof is incomplete.
9. Execute UAT in an order that preserves evidence integrity:
   - baseline/global nonmutation or read-mostly scripts G00-G03;
   - fresh-chain complete mode covering generation/input/idempotency evidence plus G06-G09;
   - fresh-chain decline mode covering G10;
   - suspend-then-consent/inactive-contractor evidence covering G13;
   - manual-upload/self-verification/quarantine evidence covering G11;
   - G14 transaction-local mutation probes with rollback proof;
   - positive G12 matrix;
   - controlled rate-limit negative probe after all needed positive exports;
   - EG-01..EG-37 evidence collection after all required global/chain state exists.
10. Emit raw per-driver result JSON and hash-addressed artifacts outside the repository working tree.
11. Scan the complete freeze package for secrets, host paths, real production indicators, prohibited approval claims, and artifact-size-policy compliance.
12. Assemble `rollup.json`; compute all artifact hashes from bytes on disk rather than trusting driver summaries.
13. Run the validator in enforce mode; preserve `rollup-validation.json` and nonzero/pass semantics exactly.
14. Collect or copy the same-commit v2.1 CI-gate artifact and, for integrated RC review, the automated release artifact manifest.
15. Quarantine the disposable database only for the bounded independent-review window, then destroy it; record the lifecycle state. Never connect it to shared mutable infrastructure.

Any failure stops the sequence. Do not patch evidence afterward to make the run look clean; fix the product/harness and rerun affected scripts or the whole freeze run when commit/state pinning requires it.

## 11. Independent verification assignments

### Viktor — adversarial machine review

Viktor should review the validator implementation and fixtures, not execute UAT. Required checks:

- attempt schema/evasion cases: duplicate IDs, wrong ordering, extra records, unicode/homoglyph verdict wording, hash casing, path traversal in artifact refs, oversized artifacts, gzip/magic-byte mismatch, and waiver scope smuggling;
- verify positive and negative fixtures are non-vacuous;
- independently recompute representative artifact hashes and artifact-set hash;
- verify latest-row-only G12 correlation is rejected;
- verify validator exit codes match verdict semantics; and
- confirm no production/shared-state mutation is required by validation itself.

### Angel — independent evidence audit

Angel should audit the produced freeze package without trusting lane summaries:

- verify exactly 52 records and all required actor/time/object fields;
- recompute hashes for all critical artifacts or a documented complete sample plus full G12 set;
- compare migration rows to the canonical freeze manifest;
- inspect waiver scopes/expiry against the forbidden list;
- verify required non-authorization wording exactly; and
- compare the v2.1 artifact commit/run/attempt against the actual CI run metadata.

### Release Tester — execution owner if available

Release Tester should perform the freeze sequence in section 10 from a clean checkout and fresh database. It must not reuse Atlas/Pluto outputs as execution evidence. Its output is the candidate rollup. Viktor and Angel then verify that candidate independently. If Release Tester remains unavailable, Viktor primary plus Angel corroboration may execute under the existing failover doctrine, but the same separation must remain: executor output and adversarial validation cannot be the same unchecked artifact.

## 12. Implementation boundary and minimum file plan

This blueprint does not implement code. When CTO routes implementation, the smallest coherent file plan is:

1. `lib/rc-g24-uat-rollup.ts` — pure schema/types, canonical serialization, comparison/verdict evaluation, waiver rules, and artifact-hash verification helpers;
2. `scripts/validate-rc-g24-uat-rollup.ts` — CLI that reads a freeze package, recomputes hashes, evaluates fail-closed, and writes `rollup-validation.json`;
3. `scripts/assemble-rc-g24-uat-rollup.mjs` or integrated harness emitter — collects driver outputs into `rollup.json` without hand-editing;
4. `tests/unit/rc-g24-uat-rollup.test.ts` — positive/negative/non-vacuity fixtures in section 9;
5. a scanner or test guard proving the validator's expected 52-ID inventory exactly matches `docs/phase11-execution-gate-uat-scripts.md` and canon `eg-meta.json` at the same commit; and
6. a documented CI/evidence fast-path classification for rollup evidence so validation tooling changes force heavy validation while evidence-only publication does not.

No validator should trust markdown as authority. Markdown remains human review output generated from the machine rollup, not the input to it.

## Bottom line

The machine rollup must make omission, staleness, wrong-commit evidence, vacuous passes, latest-row correlation, reused databases, unpinned harness code, and overbroad waivers mechanically impossible to present as RC-G24 success. Until such an artifact exists and passes at the exact freeze commit, current UAT evidence remains rehearsal/development evidence, regardless of how strong individual script writeups are.
