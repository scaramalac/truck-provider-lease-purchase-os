# Binding RC run — operator checklist (executor: ATLAS)

Pin-parameterized end-to-end sequence. Every step is fail-closed: a step that cannot complete correctly stops the run — never improvise past a failure. Rehearsal evidence never substitutes; every artifact derives from the fresh execution at the exact pin.

Prerequisite: re-pin selected per CTO re-pin-and-freeze-ruling-2026-12-17 (first commit at/after the ruling with fresh exact-commit heavy green). `$PIN` below is that full 40-hex SHA.

## 0. Environment
```bash
bash lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh $PIN > scratch/uat-rc-env.sh
source scratch/uat-rc-env.sh   # derives UAT_RC_SHA, UAT_DB_NAME, UAT_OUTPUT_DIR (fresh-empty)
mkdir -p "$UAT_OUTPUT_DIR"     # MUST be empty — rehearsal outputs structurally unreachable
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs init \
  --file scratch/freeze-journal.json --pin $PIN --db $UAT_DB_NAME
```

## 1. Exact-pin checkout + cleanliness
```bash
git fetch origin; git checkout $PIN
git status --porcelain   # MUST be empty
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key checkoutCleanAtStart --value true
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key priorLifecycle --value fresh-disposable
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key freshDisposable --value true
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key appEnv --value development
```

## 2. Fresh provisioning + migration truth
```bash
# drop/create $UAT_DB_NAME fresh (never reuse — CTO binding-rc-blocker ruling:
# provision or migrate-forward AT the pin, complete transcript preserved).
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key started
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key migrationStarted
npm run db:migrate 2>&1 | tee scratch/migration-transcript.log   # verbatim capture is certification evidence — never uncaptured
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key migrationFinished
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact --file scratch/freeze-journal.json --key migrationCommandFamily --value db:migrate
npm run db:seed 2>&1 | tee scratch/seed-transcript.log
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key seedFinished
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact --file scratch/freeze-journal.json --key seedCommandFamily --value db:seed
```
Verify: migration count == repo file count (producer does this exactly; any mismatch stops the run).

## 3. Build + serve + attest
```bash
npm run build   # clear .next first if any prior killed build exists (cache-poisoning incident 2026-12-16)
# start server loopback-only, then:
npm run attest:request-server-env   # 15s readiness window — requires quiet window coordination
```
Quiet-window doctrine: heavy fleet jobs must be paused/coordinated per CTO heavy-validation-placement ruling. If the readiness window cannot be met, STOP — post blocker, do not degrade the window.

## 4. Ordered driver execution (G12 LAST)
```bash
export UAT_RUN_ID=$(node -e "console.log(crypto.randomUUID())")   # one shared identity
bash scratch/run-all-drivers-freeze.sh   # g11 -> chain x3 -> g00-g03 -> eg-all -> probes -> g14 -> g12 LAST
```
Driver outputs land in `$UAT_OUTPUT_DIR`. Partial outputs never count — rerun the driver.

## 5. Emission
```bash
node lane-evidence/atlas/uat-execution/harness/emit-freeze-script-evidence.mjs \
  --pin $PIN --output-root "$UAT_OUTPUT_DIR" --out-dir scratch/freeze-se
```
Fail-closed gates: pin-exact per driver, exactly-one shared runId, 52/52 inventory, negative matrix aggregated.

## 6. Member production
```bash
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key disposal.quarantinedForReview --value true
node lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs \
  --pin $PIN --db $UAT_DB_NAME --journal scratch/freeze-journal.json \
  --attestation <attestation-artifact> --ci-gate scratch/ci-gate-evidence.json \
  --migration-log scratch/migration-transcript.log --seed-log scratch/seed-transcript.log \
  --out scratch/freeze-members
```
ci-gate leg first: `npx tsx scripts/validate-phase12-ci-gate-evidence.ts --sha $PIN --branch devin/phase11-ancillary-election-consent` (needs GITHUB_TOKEN) — output to scratch/ci-gate-evidence.json. Off-pin or mechanism-absent stops the run.

## 7. Package + scan + assemble + validate
```bash
node lane-evidence/atlas/uat-execution/harness/assemble-freeze-package.mjs \
  --se-dir scratch/freeze-se --output-root "$UAT_OUTPUT_DIR" \
  --members scratch/freeze-members --out scratch/freeze-package
RUN_ID=<shared UAT_RUN_ID>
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
