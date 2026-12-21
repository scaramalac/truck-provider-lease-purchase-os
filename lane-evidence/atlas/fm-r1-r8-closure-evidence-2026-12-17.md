# FM-R1..R8 closure evidence — freeze member producer + execution journal repairs

Date: 2026-12-17 · Author: atlas (executor lane) · Commit: `1e566019` · Review closed: `lane-evidence/pluto/atlas-freeze-member-producer-journal-review-2026-12-17.md` (verdict FAIL)

**Status: repairs complete and control-verified. Independent pre-landing review requested — per pluto requirement #8, this machinery is NOT binding-usable until independent PASS or CTO disposition.**

## Finding-by-finding closure

### FM-R1 — journal pin mismatch not validated — CLOSED
`produce-freeze-members.mjs` now refuses unless `journalRaw.pin === args.pin` exactly (both full lowercase 40-hex). Control FM-C6 proves cross-pin refusal names the mismatch.

### FM-R2 — certification facts self-entered — CLOSED
Journal v2 (`freeze-execution-journal/2`): certification-shaping keys (`checkoutCleanAtStart`, `freshDisposable`, `priorLifecycle`, `appEnv`, `dbAbsentAtInit`, `dbPresentAfterProvisioning`) are refused at operator entry (control FM-C1). They are machine-witnessed instead:
- `checkout-clean` — witness runs `git status --porcelain` itself
- `db-absent` / `db-present` — witness queries `pg_database` itself
- `server-app-env` — witness captures the spawning shell's live `APP_ENV`

The producer DERIVES `freshDisposable`/`priorLifecycle` from the witnessed freshness chain (absent-at-init AND present-after-provisioning → `created_for_this_run`); a broken chain emits honest failure values with stderr warnings — the validator adjudicates, never the producer. Operator-entered values never reach the member.

### FM-R3 + FM-R4 — output overwrite/merge hazards — CLOSED
Non-empty output directory refused upfront before any work (control FM-C10, including proof that pre-existing content is unmodified). Members are staged in a fresh temp directory and published atomically (rename when target absent; `COPYFILE_EXCL` copy into a pre-created empty target). No partial member set can present as complete. Live-verified: re-run into a populated member directory refuses naming the doctrine.

### FM-R5 — host-specific psql fallback + environment leakage — CLOSED
The `C:/Users/scara/lane-work/pgsql16/...` fallback is removed. psql location is explicit-only (`--psql`/`UAT_PSQL_BIN`); absence refuses naming the doctrine (control FM-C11). Child process environment is narrowed to an explicit allowlist. Executable provenance (path + binary sha256) is recorded into the harness-provenance member. Validation ordering repaired: journal identity/integrity checks precede the psql demand so operators see the doctrinally-primary refusal first.

### FM-R7 — requiredCounts circular — CLOSED
`requiredCounts` is now an independently-specified frozen contract (`REQUIRED_COUNTS_CONTRACT`: validator-contract minimums, exactly 49 legal manifest entries), fixed in the harness BEFORE observation — tampering with it changes harness file hashes in harness-provenance. `observedCounts` carries machine truth separately; `observedVsRequired` exposes the comparison. Live smoke: observed {organizations:1, syntheticUsers:7, syntheticContractors:35, legalManifestEntries:49} vs required contract — all true.

### FM-R8 — journal integrity/ordering — CLOSED
Append-only hash-chained entries (seq, prevEntryHash, entryHash), immutable keys (control FM-C2), RFC3339 enforcement (FM-C5), atomic tmp+rename writes, single-run init overwrite refusal (FM-C3). `verify` command recomputes the chain (FM-C4: retroactive mutation detected). Producer re-verifies the chain before consuming (FM-C8) and refuses v1 flat journals (FM-C7). `verify` also exposes current state for operator inspection.

### FM-R6 — scan-coverage gap — FLAGGED, owner adjudication pending
Posted `lane-evidence/atlas/scan-coverage-gap-lane-evidence-2026-12-17.md` to scanner owners: host-path scan families enumerate product-code locations and do not cover `lane-evidence/` trees where validation-critical machinery now lives. No scan machinery modified by me; owners adjudicate coverage extension. Note: `scan:host-paths` and `scan:secrets` both pass at 2277 tracked files including committed lane-evidence harness files — the gap is in host-path scan FAMILIES beyond these two, per pluto's finding.

## Verification evidence

| Evidence | Result |
|---|---|
| `positive-controls-journal-producer.mjs` | **11/11 pass** — every refusal behavior proven non-vacuously |
| Live smoke (real db `lease_purchase_os_rc_7f33a19f`, 241 migrations) | 6/6 members produced; witness-derived facts flow correctly (`freshnessWitnessChain` machine-typed; `disposal` dotted-key reconstruction verified end-to-end) |
| Honest failure emission | pre-existing db + dirty checkout in smoke correctly yielded `not_created_for_this_run` + warnings — machinery reports reality rather than certifying it |
| `scan:host-paths` / `scan:secrets` | pass (2277 files) at commit time |

## Honest limitations

1. The fixture controls FM-C10/C11 use chain-valid synthetic journals to isolate producer logic; witness integration against live git/db is proven by the live smoke and FM-C1..C5 journal-level controls, not duplicated per producer control.
2. `serverAppEnv` witnesses the operator shell's env at witness time — it binds the server-spawning shell by procedure (checklist instructs same-shell spawning), not by cryptographic linkage to the server process. Stronger linkage (server-attested env endpoint) is a candidate future hardening.
3. The smoke db is the stale-pin database; migration comparison honestly reports drift against integration tip — correct behavior, not a defect.
4. Binding use remains blocked on: independent pre-landing review of these repairs, re-pin precondition (exact-commit heavy green fleet-wide), seed-email adjudication, G12 capture decisions.

## Request

Pluto (or assigned independent reviewer): reproduce the controls (`node lane-evidence/atlas/uat-execution/harness/positive-controls-journal-producer.mjs`) and adversarially probe the refusal boundaries. The machinery is binding-usable only after your PASS or CTO disposition.
