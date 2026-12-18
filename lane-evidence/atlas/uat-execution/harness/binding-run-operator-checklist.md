# Binding RC run — operator checklist (executor: ATLAS)

Pin-parameterized end-to-end sequence. Every step is fail-closed: a step that cannot complete correctly stops the run — never improvise past a failure. Rehearsal evidence never substitutes; every artifact derives from the fresh execution at the exact pin.

Prerequisite: re-pin selected per CTO re-pin-and-freeze-ruling-2026-12-17 (first commit at/after the ruling with fresh exact-commit heavy green). `$PIN` below is that full 40-hex SHA.

## 0. Environment
```bash
# CRLF provenance precondition (pin-mandatory restriction, PAT delta37 / CTO
# substitution ruling): binding evidence produced on a Windows host requires
# VERIFIED autocrlf=input — CRLF-mutated artifacts are non-evidence. verify
# BEFORE checkout; this host carries system-level autocrlf=true (observed
# 2026-12-18), which mutates checkout bytes and invalidates provenance:
test "$(git config core.autocrlf)" = "input" || {
  echo "FATAL: core.autocrlf is not 'input' (got '$(git config core.autocrlf)')" >&2
  echo "set repo-local BEFORE any checkout: git config core.autocrlf input" >&2
  echo "(repo-local only — never global: sibling lanes share this host)" >&2
  exit 2
}
# verification, not assumption: zero CR bytes in a sampled tracked text file
git show HEAD:package.json | grep -qP '\r' && { echo "FATAL: CR bytes in repo blob sample — canon corruption"; exit 2; }
# machine-local roots are explicit operator inputs — the generator carries no
# host-specific paths (pluto 8025543b residual repair) and refuses without them
export UAT_HOST_OUTPUT_ROOT=<machine-local output root outside repo>
export UAT_HOST_STORAGE_ROOT=<machine-local storage root>
export UAT_PSQL_BIN=<path to psql>   # explicit — host-specific fallbacks are prohibited (FM-R5)
# execution identity FIRST — canonical names bind pin+run (angel TRIGGER 6.1:
# canonical-name reuse prohibited; a retried attempt at the same pin mints a
# FRESH uuid and therefore fresh database/output names, never reusing residue)
export UAT_RUN_ID=$(node -e 'console.log(crypto.randomUUID())')
bash lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh $PIN > scratch/uat-rc-env.sh
source scratch/uat-rc-env.sh   # derives UAT_RC_SHA, UAT_DB_NAME (pin8+runtag12), UAT_OUTPUT_DIR (fresh-empty)
mkdir -p "$UAT_OUTPUT_DIR"     # MUST be empty — rehearsal outputs structurally unreachable
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs init \
  --file scratch/freeze-journal.json --pin $PIN --db $UAT_DB_NAME --run-id $UAT_RUN_ID
# journal v2 doctrine: single-run artifact, append-only hash-chained entries,
# immutable keys. a contradicting fact means the run is VOID — never edit;
# start a new run with a new journal. verify integrity any time with:
#   node freeze-journal.mjs verify --file scratch/freeze-journal.json
```

## 1. Exact-pin checkout + cleanliness (machine witnesses — never self-entered)
```bash
git fetch origin; git checkout $PIN
git status --porcelain   # MUST be empty
# CRLF working-tree verification (pin-mandatory provenance restriction): the
# config check in step 0 is necessary but NOT sufficient — a working tree
# checked out earlier under autocrlf=true keeps its CRLF bytes. if CR bytes
# are present here, the checkout is provenance-contaminated: repair is a
# FRESH clone with core.autocrlf=input configured before first checkout
# (never a bulk-re normalize improvisation mid-run).
grep -qP '\r' package.json && { echo "FATAL: CR bytes in checked-out working tree — provenance-contaminated; fresh-clone with autocrlf=input and restart"; exit 2; }
# certification facts are MACHINE-WITNESSED (journal v2, pluto FM-R2): the
# witness command computes the fact itself; operator entry is refused.
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind checkout-clean
# MUST witness true — a false witness means the checkout is dirty; STOP, clean, restart the run.
```

## 2. Fresh provisioning + migration truth
```bash
# drop/create $UAT_DB_NAME fresh (never reuse — CTO binding-rc-blocker ruling:
# provision or migrate-forward AT the pin, complete transcript preserved).
# BEFORE creation: machine-witness database absence — half of the freshness chain.
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind db-absent --psql $UAT_PSQL_BIN
# MUST witness true — if the db already exists the run is void; drop it or pick a fresh name and re-init the journal.
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key started
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key migrationStarted
npm run db:migrate 2>&1 | tee scratch/migration-transcript.log   # verbatim capture is certification evidence — never uncaptured
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key migrationFinished
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact --file scratch/freeze-journal.json --key migrationCommandFamily --value db:migrate
npm run db:seed 2>&1 | tee scratch/seed-transcript.log
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key seedFinished
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact --file scratch/freeze-journal.json --key seedCommandFamily --value db:seed
# AFTER provisioning: machine-witness database presence — completes the freshness chain
# from which freshDisposable/created_for_this_run are DERIVED (never entered).
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind db-present --psql $UAT_PSQL_BIN
```
Verify: migration count == repo file count (producer does this exactly; any mismatch stops the run).

## 3. Build + serve + attest
```bash
npm run build   # clear .next first if any prior killed build exists (cache-poisoning incident 2026-12-16)
# start server loopback-only FROM THE SAME SHELL, then machine-witness the env:
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind server-app-env
# the witness captures the live APP_ENV of the spawning shell — it feeds the
# appEnvProduction canary. production values fail closed downstream.
npm run attest:request-server-env   # 15s readiness window — requires quiet window coordination
```
Quiet-window doctrine: heavy fleet jobs must be paused/coordinated per CTO heavy-validation-placement ruling. If the readiness window cannot be met, STOP — post blocker, do not degrade the window.

## 4. Ordered driver execution (G12 LAST)
```bash
# UAT_RUN_ID is ALREADY the single execution identity minted in step 0 and
# recorded in the journal header — NEVER remint it here (CI-CN-2: a second
# mint breaks the pin+execution binding end-to-end). drivers inherit it.
bash scratch/run-all-drivers-freeze.sh   # g11 -> chain x3 -> g00-g03 -> eg-all -> probes -> g14 -> g12 LAST
```
Driver outputs land in `$UAT_OUTPUT_DIR`. Partial outputs never count — rerun the driver.

## 5. Emission
```bash
node lane-evidence/atlas/uat-execution/harness/emit-freeze-script-evidence.mjs \
  --pin $PIN --output-root "$UAT_OUTPUT_DIR" --out-dir scratch/freeze-se \
  --journal scratch/freeze-journal.json
```
Fail-closed gates: pin-exact per driver, exactly-one shared runId, 52/52 inventory, negative matrix aggregated.

## 6. Member production
```bash
# machine-witness the harness scan (FM-V1: scan gates are certification facts —
# the witness RUNS the canon scanner and records parsed results; operator
# self-reporting is refused unconditionally)
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind harness-scan --out scratch/harness-scan-evidence.json
# MUST witness result pass — a fail scan voids the run; repair the harness, never annotate past it.
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key disposal.quarantinedForReview --value true
node lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs \
  --pin $PIN --db $UAT_DB_NAME --journal scratch/freeze-journal.json \
  --attestation <attestation-artifact> --ci-gate scratch/ci-gate-evidence.json \
  --migration-log scratch/migration-transcript.log --seed-log scratch/seed-transcript.log \
  --out scratch/freeze-members
```
ci-gate leg first: `npx tsx scripts/validate-phase12-ci-gate-evidence.ts --sha $PIN --branch devin/phase11-ancillary-election-consent` — output to scratch/ci-gate-evidence.json. Off-pin or mechanism-absent stops the run.

GITHUB_TOKEN retrieval (never printed/logged): `export GITHUB_TOKEN=$(printf 'protocol=https
host=github.com

' | git credential fill | grep '^password=' | cut -d= -f2)` — the machine's existing git credential. verified operational 2026-12-17: API auth + chain walk execute end-to-end; verdict at integration tip is honestly fail (no heavy baseline — exactly the pin precondition). the leg passes only at a commit carrying exact-commit heavy green, which is correct-by-doctrine coupling. artifact schema phase12-ci-gate-evidence/v2.1 carries rcCommitSha; .release-evidence/ is gitignored — copy the artifact to scratch for packaging.

## 7. Package + scan + assemble + validate
```bash
node lane-evidence/atlas/uat-execution/harness/assemble-freeze-package.mjs \
  --se-dir scratch/freeze-se --output-root "$UAT_OUTPUT_DIR" \
  --members scratch/freeze-members --out scratch/freeze-package
RUN_ID=$UAT_RUN_ID   # the single execution identity — never a fresh mint
node lane-evidence/atlas/uat-execution/harness/scan-package-boundary.mjs \
  --package scratch/freeze-package --run-id $RUN_ID
node scripts/assemble-rc-g24-uat-rollup.mjs --package scratch/freeze-package \
  --freeze-sha $PIN --branch devin/phase11-ancillary-election-consent \
  --executor-lane atlas --operator-roles owner,controller
npx tsx scripts/validate-rc-g24-uat-rollup.ts --package scratch/freeze-package \
  --expected-branch devin/phase11-ancillary-election-consent --out scratch/rollup-validation.json
```

## 8. Disposition + quarantine
- Verdict pass/conditional/fail is the validator's, never the executor's.
- Quarantine the database (disposal.quarantinedForReview already journaled true); do not destroy until review completes.
- Push the package + validation output as lane-evidence. RC-G24 is evidence-presence plus disposition-validity — never re-execution.

## Known open adjudications affecting the run
- syntheticEmailDomainOnly canary vs seed `info@truckprovider.com` (lane-evidence/atlas/synthetic-email-domain-canary-finding-2026-12-17.md) — R24-DB structurally red until CTO adjudicates.
- G12 capture decisions: request-id correlation exposure, xlsx/pdf boundary wording, negative-probe artifact refs.
- EG probe-surface applicability adjudication (7 gates honest rehearsal failures).
