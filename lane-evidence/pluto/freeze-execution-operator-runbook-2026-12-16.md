# Pluto design — freeze execution operator runbook and machine manifest

**Author:** pluto | **Date:** 2026-12-16 | **Status:** design/runbook contract, not implementation and not Atlas acceptance
**Inputs:** CTO/Security freeze doctrine, `7cad329` validator behavior, remediation contract `199b481`, rolling review `029601e`.
**Scope control:** evidence-only static design. No application code, migrations, tests, drivers, database, or driver execution.

## 1. Non-negotiable execution model

The freeze is valid only when all of the following are true:

1. `<RC_SHA>` is immutable for the entire run. Any commit change invalidates all RC evidence and restarts the freeze.
2. The integration branch used by evidence is externally bound. `--expected-branch` must be supplied from CTO release doctrine, not inferred from the package and not copied uncritically from the assembler operator.
3. The database is newly provisioned for the run, synthetic-only, loopback-only, exactly migrated, seeded, never repaired selectively, and destroyed or bounded-quarantined at the end.
4. Mutating UAT drivers run only after build, request-server attestation, migration truth, and harness preflight pass.
5. Evidence is append-only after capture. Missing or failed evidence is reported, never patched, scrubbed, reordered, overwritten, or replaced by prose.
6. Executor and verifier are separate lanes. No lane closes evidence it alone produced.

## 2. Required externally documented inputs

These inputs must be recorded before any mutating UAT begins. Secret values must never be written to the manifest or evidence package; record only secret reference names and SHA-256 hashes of non-secret configuration files.

| Input | Required authority / shape | Why |
|---|---|---|
| `RC_SHA` | lowercase 40-hex commit selected by CTO freeze decision | exact tree identity |
| `EXPECTED_BRANCH` | exact release ref, externally supplied to validator as `--expected-branch` | BRANCH-AUTH-2 authority |
| `EXPECTED_BRANCH_AUTHORITY` | named human/lane/session plus CTO doctrine commit/path/hash establishing the ref | prevents circular branch proof |
| executor identity | lane, operator/session id, host pseudonym, start timestamp | accountability |
| verifier identities | primary and corroborating independent lanes/session ids | separation of duties |
| freeze window | start/end or explicit open-ended CTO authorization | prevents indefinite stale freeze evidence |
| database name | `lease_purchase_os_rc_<sha8-or-more>` | proves disposable fresh target |
| loopback endpoints | `UAT_BASE_URL`, `UAT_DB_HOST`; both loopback only | synthetic isolation |
| secret reference names | `UAT_OWNER_PW_FILE`, controller/contractor password-file refs, `PGPASSWORD` source label; values prohibited | controlled credential boundary |
| output root | outside repository, run-unique, write-once evidence package path | prevents overwrite/patching |
| waiver authority | none initially; if used, exact CTO/Security authority, scope, expiry, artifact hash | conditional-disposition control |
| quarantine window | bounded duration and owner chosen before execution | prevents indefinite mutable state |

## 3. Exact ordered execution phases

### Phase 0 — freeze authority lock

1. CTO records `RC_SHA`, `EXPECTED_BRANCH`, doctrine source, authorized executor/verifiers, and quarantine window.
2. Executor verifies `git cat-file -e <RC_SHA>` and fetches the integration ref read-only.
3. Executor records remote ref SHA. If the remote release ref does not point at `RC_SHA`, stop unless CTO doctrine explicitly authorizes detached freeze evidence.
4. Create run id `<UTC-date>-<random>` and empty output package outside the repository. No evidence has authority yet.

**Stop-the-line:** missing authority input, ambiguous branch authority, unavailable exact SHA, dirty/unknown provenance, or any production target.

### Phase 1 — clean checkout and dependency/build provenance

1. Checkout detached `RC_SHA` in a clean worktree.
2. Record `git rev-parse HEAD`, `git rev-parse --abbrev-ref HEAD`, `git status --porcelain`, `git diff --exit-code`, `git log -1 --format=%H%x20%ci`.
3. `npm ci` exactly; lockfile mutation or nonzero exit stops the line.
4. Record Node/npm/platform/Playwright versions.
5. `npm run build`; require `.next/BUILD_ID` and record its value plus package lock hash.
6. Start or confirm CI heavy validation for the same exact SHA. CI may run in parallel, but final binding waits for its exact-SHA artifact.

**Stop-the-line:** SHA mismatch, dirty tree, dependency drift, missing build id, wrong tree, or local uncommitted patch.

### Phase 2 — fresh disposable database provisioning

1. Create a new empty database named `lease_purchase_os_rc_<sha8+>` on loopback/local PostgreSQL only.
2. Record database creation transcript, creation timestamp, host shape, role topology, and proof no prior database of that name existed.
3. Run canonical migration using the exact checkout: `npm run db:migrate`; then run the same migration command a second time for idempotence evidence when doctrine requires it.
4. Run canonical seed: `npm run db:seed`.
5. Capture machine-readable migration manifest rows, schema-migration hash comparison, seed summary, synthetic-row canaries, and provisioning transcript into the freeze package.
6. Never select rows into a repaired state. If migration/seed fails or state is ambiguous, destroy and reprovision rather than patch.

**Stop-the-line:** reused/long-lived database, non-loopback host, missing migration hash equality, synthetic canary failure, production-like objects/data, selective repair temptation, or unknown prior state.

### Phase 3 — server start and environment boundary

1. Start the production-shaped server with `npm run start` bound only to loopback.
2. Run the request-server environment probe/attestation required by doctrine, including `npm run attest:request-server-env` when in scope.
3. Confirm `/login` readiness returns the doctrine-approved success status.
4. Capture the attestation artifact bytes and hash in the freeze package.
5. Confirm controlled request credentials are absent from the server environment and absent from harness process environment except approved secret-file references.

**Stop-the-line:** production URL, non-loopback binding, controlled credential presence, readiness failure, missing attestation, attestation/build/SHA mismatch, or leaked secret-shaped output.

### Phase 4 — harness preflight and driver inventory freeze

1. Export required harness configuration using environment variables/files; do not place secrets in command lines or evidence.
2. Require every mutating driver to pass `beginUatRun` preflight before browser mutation.
3. Freeze the canonical driver inventory: script id, driver path, driver SHA-256, mode, expected artifact names/patterns, and owning gate.
4. Confirm remediation-contract implementation status before relying on the inventory: R1 artifact isolation, R2 G14 executable coverage, R3 G13 restoration, R4 G11 suspicious/quarantine probe, R5 G12 exact identity/negative response, R6 machine emitters, R7 scanner coverage.
5. If an R item is incomplete, either stop the freeze or obtain an explicit pre-freeze CTO scope narrowing; do not silently substitute rehearsal evidence.

**Stop-the-line:** v1-only driver path, missing script coverage, missing executable G14, scratch fallback in canonical output path, missing preflight, hardcoded host/credential, or false completion signal.

### Phase 5 — ordered UAT execution

Run drivers in dependency order recorded in the driver inventory. The exact batch decomposition may change as Atlas completes remediation, but these ordering rules are mandatory:

1. provisioning/bootstrap and non-mutating discovery probes first;
2. workflow/document setup and legal/manual execution drivers before dependent verification drivers;
3. EG catalog probes after workflow setup, using dynamically discovered same-run workflow/subject ids;
4. export-probing drivers before G12 whenever they use controlled export endpoints;
5. **G12 runs after all other export-probing drivers in the same database**, because its 60-row append-only rate fixture saturates the actor's one-hour controlled-export window. The alternatives are a fresh actor/database for G12 or a changed fixture design approved pre-freeze;
6. negative controls run in the same run as their positive counterparts, never as later prose assertions;
7. G13 must use real `try/finally` restoration semantics; a crash during mutation/restoration stops the line;
8. G11 quarantine/suspicious evidence must prove non-use/non-download, not merely object existence.

Every driver output must include run id, exact SHA, build id, database identity, dynamic subject/object ids, artifact refs with SHA-256/byteLength, comparator evidence, and negative-control outcomes. Screenshots are supporting evidence only unless hash-bound and run-unique.

**Stop-the-line:** wrong SHA/branch/database, preflight failure, driver crash, unknown UI state, missing artifact, duplicate/overwrite artifact, stale UUID reuse, absent negative control, evidence overwrite, audit immutability bypass attempt, or export-order violation.

### Phase 6 — immediate artifact capture and immutability

1. After each driver, copy bytes exactly once into the run package; never edit in place.
2. Compute SHA-256 and byte length from bytes on disk; do not trust driver-declared hashes.
3. Record artifact path relative to package, content type, producing driver, script ids, capture time, and capture lane.
4. Preserve raw structured driver output, screenshots, export bytes, server logs, migration/seed transcripts, provisioning transcripts, attestation, environment metadata, and negative-probe output.
5. Exclude secret values, credential files, `.env` content, real personal data, and production object references.
6. After capture, treat the package as append-only. Corrections are new superseding artifacts with explicit reason; no deletion or overwriting.

**Stop-the-line:** artifact hash mismatch, unreadable bytes, secret-shaped content, overwrite attempt, manual edit, or evidence outside the package without a captured hash reference.

### Phase 7 — assembler rollup

Assemble only after UAT evidence capture is complete:

```bash
npm run assemble:rc-g24-rollup -- \
  --package <freeze-package-dir> \
  --freeze-sha <RC_SHA> \
  --branch <operator-observed-integration-ref> \
  --executor-lane <executor-lane> \
  --operator-roles <roles>
```

The assembler `--branch` is observational package provenance only. It is **not** branch authority and must not be treated as the source of `--expected-branch`.

The rollup must cover all 52 required script records, required negative controls, dynamic ids, artifact hashes, provisioning/migration/seed evidence, harness self-provenance, CI linkage placeholders, synthetic boundary attestations, and zero-production assertions.

**Stop-the-line:** hand-edited rollup, missing member artifact, assembler crash, wrong SHA, stale/rehearsal UUID, unresolved inventory gap, or assembler output copied from a prior run.

### Phase 8 — independent validator enforce mode

A verifier distinct from the executor validates:

```bash
npm run validate:rc-g24-rollup -- \
  --package <freeze-package-dir> \
  --expected-branch <EXPECTED_BRANCH>
```

`<EXPECTED_BRANCH>` must be copied from the externally documented CTO doctrine input recorded in Phase 0, never from the rollup/assembler output. Record validator version/tree SHA, exact command, invoker identity, timestamp, stdout/stderr hash, `rollup-validation.json` hash, exit code, and verdict.

Exit semantics:

- `0/pass`: machine validation passed with no waivers/fixture gaps;
- `3/conditional_disposition`: structurally complete but lawful fixture gaps or narrow waivers remain; never render or report as pass;
- `1/fail`: release-blocking failure;
- `2/malformed`: invocation/input malformed; no success artifact has meaning.

**Stop-the-line:** any nonzero exit, missing validation artifact, artifact hash mismatch, absent/mismatched expected branch, executor self-validation without independent confirmation, or attempt to relabel conditional as pass.

### Phase 9 — CI artifact binding

1. Locate the heavy CI run for exactly `RC_SHA` and the authoritative integration ref.
2. Capture the v2.1 CI-gate artifact bytes into the package before or during rollup assembly.
3. Ensure qualifying runs are branch/head filtered, per-run metadata is real, terminal status is non-vacuous, and evaluator re-run over embedded evidence agrees with the artifact verdict.
4. Compare artifact branch, qualifying run branch, freeze integration branch, and external `EXPECTED_BRANCH` exactly.
5. Do not use a green checkmark, prose screenshot, or copied conclusion as a substitute for artifact bytes and machine re-evaluation.

**Stop-the-line:** no exact-SHA heavy run, foreign branch, branch absent, copied/unverifiable verdict, shallow/incomplete history ambiguity recorded as pass, null cumulative diff accepted, or artifact/evaluator mismatch.

### Phase 10 — waiver and final disposition decision

1. If validator exit is `0`, no waiver is needed; final artifact review may proceed.
2. If exit is `3`, only the named CTO/Security authority may accept a narrow waiver or fixture-gap disposition. The waiver must identify exact finding ids, exact script/gate scope, reason, expiry, compensating evidence, authority identity, and decision timestamp.
3. If exit is `1` or `2`, the freeze fails. No waiver may transform malformed/missing/non-waivable evidence into pass.
4. Final release acceptance remains outside this runbook; this runbook only produces validated freeze evidence.

**Forbidden:** retroactive waiver broadening, anonymous waiver, waiver by executor alone, waiver pasted into prose without machine linkage, or treating conditional disposition as pass.

### Phase 11 — bounded quarantine or destroy

1. If evidence is clean and final review does not need DB inspection, destroy the disposable database and capture destruction transcript/hash.
2. If defects, disputes, or product non-conformance are under review, quarantine the database read-only/inaccessibly for the predeclared bounded window, then destroy unless CTO explicitly extends with a new recorded decision.
3. Never repair the database selectively. Synthetic governance requires destroy-and-reseed for contamination or drift.
4. Record final action, actor, timestamp, database identity, and destruction/quarantine evidence in the manifest.
5. Preserve the evidence package; destroying the database must not delete captured artifacts.

**Stop-the-line:** inability to prove bounded disposition, unexplained database survival, destroyed evidence package, or selective repair.

## 4. Executor/verifier separation matrix

| Mode | Executor | Primary independent verifier | Corroboration | Final authority | Minimum closure rule |
|---|---|---|---|---|---|
| Baseline Release Tester available | Release Tester executes freeze and captures raw artifacts | Viktor recomputes/validates package and probes high-risk evidence | Angel independently corroborates selected negative/positive controls | CTO/Security disposition | executor + independent verifier + corroborator all referenced; no self-closure |
| Release Tester dead/unavailable failover | Viktor primary executes freeze only after explicit CTO failover record | Angel independent corroboration/verification; a non-executor lane must additionally review validator/package integrity | Angel plus Pluto/CTO-designated static verifier where assigned | CTO/Security disposition | Viktor cannot close Viktor-produced evidence alone; failover must be explicit in manifest |
| Either Viktor or Angel unavailable | Available lane may corroborate, not substitute for every role | CTO names replacement independent verifier before mutation begins | remaining independent lane | CTO/Security disposition | freeze may pause; it may not proceed with zero independent verification |
| Emergency rerun | same authority model as original run | verifier may differ only if recorded | independent corroboration still required | CTO/Security disposition | rerun reason, prior package hash, and supersession linkage mandatory |

Implementation lanes that authored harness/validator code may assist operationally but must not serve as sole verifier of the freeze evidence dependent on their implementation.

## 5. Forbidden evidence patching

The following are categorically forbidden after a phase starts:

- editing driver JSON, screenshots, export bytes, logs, or transcripts;
- rerunning only a failed subsection and overwriting prior output without supersession linkage;
- deleting or updating audit rows to remove fixture effects;
- copying hashes from text instead of recomputing from bytes;
- substituting rehearsal outputs, prior databases, prior workflows, or stale UUIDs;
- changing application behavior merely to make the harness pass;
- suppressing negative-control failures or relabeling them environmental noise without machine evidence;
- using Markdown writeups as authority in place of machine artifacts;
- broadening scope after a failure to avoid rerunning invalidated dependent gates.

A failed artifact remains evidence. Correction means a new artifact plus explicit causal/supersession record, or a full fresh rerun when state dependence makes partial rerun invalid.

## 6. Minimum machine-readable freeze manifest

The freeze package must include `freeze-manifest.json` with at least these fields. Exact nesting may evolve, but removing any semantic field makes the manifest incomplete.

```json
{
  "artifactType": "freeze-execution-manifest",
  "schemaVersion": 1,
  "manifestId": "run-unique-id",
  "generatedAt": "iso8601",
  "rcSha": "40hex",
  "integrationBranch": "observed-ref",
  "expectedBranch": {
    "value": "authoritative-ref",
    "suppliedBy": "lane/person/session",
    "doctrineSource": {"path": "...", "commitSha": "40hex-or-null", "sha256": "64hex-or-null"},
    "recordedAt": "iso8601"
  },
  "freezeWindow": {"openedAt": "iso8601", "closedAt": "iso8601-or-null", "authorizedBy": "cto-authority"},
  "roles": {
    "executor": {"lane": "...", "sessionId": "...", "operatorIdentity": "..."},
    "primaryVerifier": {"lane": "...", "sessionId": "..."},
    "corroborator": {"lane": "...", "sessionId": "..."},
    "failoverRecord": null
  },
  "repository": {
    "headSha": "40hex", "treeState": "clean", "checkoutEvidenceSha256": "64hex",
    "nodeVersion": "...", "npmVersion": "...", "platform": "...", "playwrightVersion": "..."
  },
  "build": {"buildId": "...", "buildArtifactEvidenceSha256": "64hex"},
  "database": {
    "name": "lease_purchase_os_rc_<sha>", "hostClass": "loopback", "createdAt": "iso8601",
    "freshProvisioningProofSha256": "64hex", "migrationManifestSha256": "64hex",
    "seedSummarySha256": "64hex", "syntheticCanaryEvidenceSha256": "64hex", "disposable": true
  },
  "server": {
    "baseUrl": "http://127.0.0.1:<port>", "readinessEvidenceSha256": "64hex",
    "environmentAttestationSha256": "64hex", "controlledCredentialBoundary": "proven-absent"
  },
  "driverInventory": [
    {"driverPath": "...", "sha256": "64hex", "mode": "mutating|evidence", "scriptIds": ["..."], "sequence": 1}
  ],
  "phaseRecords": [
    {"phase": "...", "startedAt": "iso8601", "finishedAt": "iso8601", "status": "pass|fail|stopped", "artifactSha256": ["64hex"]}
  ],
  "uat": {
    "scriptRecordCount": 52, "requiredNegativeControls": ["..."],
    "g12OrderingRule": "after-other-export-probing-drivers-unless-fresh-actor-or-db",
    "dynamicSubjectIdsEvidenceSha256": "64hex"
  },
  "artifacts": [
    {"path": "relative/path", "sha256": "64hex", "byteLength": 0, "contentType": "...", "producedBy": "...", "capturedBy": "..."}
  ],
  "ciGate": {"artifactSha256": "64hex", "runIds": ["..."], "branch": "...", "evaluatorReRun": "pass|fail"},
  "rollup": {"path": "rollup.json", "sha256": "64hex", "assembledBy": "...", "assemblerCommandHash": "64hex"},
  "validation": {
    "path": "rollup-validation.json", "sha256": "64hex", "validatorCommandHash": "64hex",
    "validatorInvoker": "...", "exitCode": 0, "verdict": "pass|conditional_disposition|fail"
  },
  "waivers": [],
  "stopEvents": [],
  "supersededPackages": [],
  "finalDisposition": {
    "databaseAction": "destroyed|quarantined|pending", "quarantineUntil": "iso8601-or-null",
    "evidenceSha256": "64hex-or-null", "recordedAt": "iso8601-or-null"
  },
  "forbiddenPatchingAttestation": "no evidence edits, no selective database repair, no secret values",
  "packageContentSha256": "64hex-or-null-until-finalized"
}
```

`expectedBranch` must be recorded in the manifest even if the validator artifact does not yet record it; omission makes BRANCH-AUTH-2 authority procedural hearsay. If recording the exact branch string is ever considered sensitive, record both a keyed/nonsecret transcript reference and the plain ref in the restricted package; do not silently omit authority.

## 7. Minimum acceptance of this runbook

This design is implementable only after Atlas/Arsen close their respective implementation gaps. During the real freeze, the operator must produce one append-only package, one machine rollup, one validator artifact, one freeze manifest, one CI artifact binding, and one bounded final database disposition. Anything less is rehearsal evidence, not RC-freeze reliance evidence.
