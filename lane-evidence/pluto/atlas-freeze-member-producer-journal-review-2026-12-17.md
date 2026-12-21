# Pluto review — Atlas freeze journal/member producer (2026-12-17)

**Verdict: FAIL for binding freeze-package evidence closure.** The member producer contains useful live database/migration comparison machinery, but the journal/producer chain currently allows self-attested or mismatched execution facts to become certification-shaping evidence. This review is evidence-only; no implementation mutation was made.

Reviewed machinery:

- `7bf995b5` `lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs`
- `7c19d36d` `lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs`
- `7c19d36d` `lane-evidence/atlas/uat-execution/harness/binding-run-operator-checklist.md`

## Machine-reproduced findings

### FM-R1 — journal pin mismatch is not validated

`freeze-journal.mjs init` records a pin, and `produce-freeze-members.mjs` requires `--pin`, but the producer validates only `journal.dbName` against `--db`; it never compares `journal.pin` with `--pin`.

Independent probe: after producing all six members successfully, the journal pin was changed to `0000000000000000000000000000000000000000` while `--pin` remained the actual checkout `52422f831cea28ffd809614d7efd63585e8b65ab`. The producer still exited 0 and rewrote all six members.

A freeze journal bound to the wrong commit must fail closed before any member emission.

### FM-R2 — journal facts are mutable, overwriteable, and self-attested

Independent probe results:

```text
init: exit 0
fact freshDisposable=false: exit 0
overwrite freshDisposable=true: exit 0
mark migrationStarted --value not-a-timestamp: exit 0
reinit same file: exit 2 (positive control)
```

The utility prohibits reinitialization but does not make individual facts append-only or prevent overwriting. `mark --value` accepts arbitrary non-timestamp text. More importantly, certification-shaping facts are operator-entered rather than machine-verified: the checklist instructs the operator to record `checkoutCleanAtStart=true`, `freshDisposable=true`, `priorLifecycle`, and `appEnv` manually.

Those exact fields are certification inputs: the rollup validator requires `checkoutCleanAtStart === true`, `freshDisposable === true`, and `priorLifecycle === 'created_for_this_run'`. Self-attested journal booleans cannot satisfy those security/environment properties without machine witnesses.

### FM-R3 — preexisting output is merged and existing members are overwritten

Using a controlled fake `psql` witness and a structurally valid journal, the producer exited 0 and emitted six members. A preexisting `stale.json` in the output directory remained beside the new bundle. After `provisioning-transcript.json` was manually replaced with `tampered`, a second producer run exited 0 and overwrote it.

This violates the freeze evidence emission requirements already established for SE-R3/IVC: refuse nonempty output, never merge evidence generations, never overwrite existing certification artifacts, stage complete output, and publish atomically.

### FM-R4 — emission is direct and non-atomic

The producer writes each final member directly with `fs.writeFileSync` into `args.out`. A crash or post-write validation failure can leave a partial member set indistinguishable in location from a complete bundle. There is no unique empty staging directory, complete pre-validation, or atomic batch publication.

### FM-R5 — host-specific psql fallback persists in validation machinery

`produce-freeze-members.mjs` contains:

```js
const PSQL = args.psql || process.env.UAT_PSQL_BIN || 'C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe';
```

This is the same host-coupling defect class as the validation-witness breach. It also uses broad `...process.env` for the child process. Executable location must be explicit/environment-driven with provenance, never a host-user fallback.

### FM-R6 — scan coverage gap hides executable machinery under `lane-evidence`

`scripts/host-absolute-path-scan.ts` explicitly skips `lane-evidence/`; therefore the host-specific `C:/Users/scara` fallback above does not make the host-path scan red. This is no longer safe: executable validation/evidence machinery now lives under `lane-evidence/atlas/uat-execution/harness`. Host/path/product-evidence scans need a granular executable-machinery carveout even if prose/evidence artifacts remain excluded.

### FM-R7 — `requiredCounts` is circular/mislabeled

The producer emits:

```js
counts: { organizations, syntheticUsers, syntheticContractors, legalManifestEntries },
requiredCounts: { organizations, syntheticUsers, syntheticContractors, legalManifestEntries }
```

`requiredCounts` is copied from observed live counts, not independently fixed expected counts. The rollup assembler forwards `seedSummary.requiredCounts` into the certification validator. This is not necessarily vacuous for positive-count and exact-49 checks, but the artifact misrepresents observed values as requirements and prevents independent expected-count verification.

### FM-R8 — journal writes are direct/non-atomic and not hash/version chained

Every `fact`/`mark` rewrites the whole JSON file directly. There is no append-only event log, sequence number, prior-entry hash, or atomic write. Even if operator facts remain allowed as annotations, certification facts need tamper-evident provenance and machine corroboration.

## Positive controls observed

- journal reinitialization of an existing file refuses with exit 2;
- malformed pin format is rejected by both tools;
- missing journal keys and out-of-order timestamps are producer refusals;
- checkout HEAD mismatch with `--pin` is a producer refusal;
- migration comparison rows are honestly emitted even when mismatch warnings occur.

## Minimum repair requirements

1. Validate `journal.pin === --pin` before any output write.
2. Treat `freshDisposable`, `priorLifecycle`, `checkoutCleanAtStart`, `appEnv`, migration/seed timing, and disposal as machine-witnessed facts or explicitly non-certifying operator annotations; do not let self-entry satisfy certification properties.
3. Make the journal append-only/hash-chained or at minimum immutable-per-key with validated RFC3339 timestamps and atomic writes.
4. Refuse nonempty output; emit into unique empty staging; validate the complete member set; publish atomically/no-replace; zero final bytes on refusal/crash.
5. Remove host-specific executable fallback and narrow child environment; record executable provenance.
6. Extend host-path and product/evidence scanning to executable machinery under `lane-evidence` without scanning prose/evidence payloads as product code.
7. Rename observed counts honestly and carry independently specified expected counts separately where exact counts are certification requirements.
8. Require independent pre-landing PASS/CTO disposition for this validation machinery before any binding use.
