> **SUPERSEDED — DO NOT USE FOR RUN-2.** This checklist is the Windows-era pre-pivot operator procedure. CTO adjudication `run2-operator-procedure-adjudication-2026-12-19` (lane-evidence/cto/) rules: the environment generator is OUT of the certified run-2 path; the certified shape is the manual exact six-key construction machine-witnessed in `security-reviewer/run2-invocation-dryrun-2026-12-19`. This document is retained unmodified as a historical artifact.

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
# machinery supplementation doctrine (security-reviewer OBS-2 adjudication path):
# the pin tree predates the re-run machinery repairs. canon-published harness
# files that postdate the pin are copied into the checkout BEFORE the harness
# contract is pinned — never mid-run. the harness-contract witness then
# machine-classifies every file pin-tree-exact vs canon-supplement and hash-pins
# the exact bytes; member production re-verifies fail-closed. supplementation
# confined to lane-evidence/atlas/uat-execution/harness/ paths only — any product
# surface mutation voids the run.
# CRITICAL: supplementation extracts canon BLOB bytes (canonical LF), never the
# canon lane's working-tree files — those are CRLF-mutated by the host's
# system-level autocrlf=true and copying them would re-introduce the exact
# provenance contamination the run architecture exists to prevent.
CANON_REPO=/c/Users/scara/lane-work/atlas
for f in $(git -C "$CANON_REPO" ls-tree -r --name-only HEAD lane-evidence/atlas/uat-execution/harness/ | grep -E '\.(mjs|sh)$'); do
  git -C "$CANON_REPO" show "HEAD:$f" > "$f"
done
# verify zero CR bytes in supplemented harness files before proceeding:
grep -lP '
' lane-evidence/atlas/uat-execution/harness/*.mjs lane-evidence/atlas/uat-execution/harness/*.sh 2>/dev/null && { echo "FATAL: CR bytes in supplemented harness — extraction defect; STOP"; exit 2; }
# pin the harness contract machine-side — pre-execution, never mid-run:
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind harness-contract \
  --git "$UAT_GIT_BIN"  # WIT-F1: explicit pinned git, sha256-recorded — ambient PATH never trusted for certification witnesses
# autocrlf machine witness (pin-mandatory restriction): machine-records the
# effective config AND scans every tracked text file for CR bytes. narrative
# verification is not evidence — this witness is mandatory.
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind autocrlf-input \
  --git "$UAT_GIT_BIN"  # WIT-F1
# MUST witness true — false means CRLF contamination or wrong config; the run is non-certifying.
# journal v2 doctrine: single-run artifact, append-only hash-chained entries,
# immutable keys. a contradicting fact means the run is VOID — never edit;
# start a new run with a new journal. verify integrity any time with:
#   node freeze-journal.mjs verify --file scratch/freeze-journal.json
```

## 0b. LINUX execution form (CTO binding-host pivot f464c08c — mandatory for binding reliance)

Binding execution is Linux-only. Windows-produced output is non-certifying by construction.
The sequence below is IDENTICAL to the canonical checklist except for the platform
substitutions enumerated here — every doctrine, witness, ordering, and fail-closed
gate applies unchanged.

### Platform substitutions (exact)

```bash
# inspection executables — explicit, sha256-pinnable paths; resolve ONCE and pin:
export UAT_GIT_BIN=$(command -v git)          # typically /usr/bin/git
export UAT_SS_BIN=$(command -v ss)            # iproute2 — typically /usr/bin/ss or /bin/ss
export UAT_GETCONF_BIN=$(command -v getconf)  # clock-tick measurement (PX-F2) — typically /usr/bin/getconf
export UAT_PSQL_BIN=$(command -v psql)        # postgres client — host or docker-provided
# each must be a real file; the emitter/launcher sha256-pin them into provenance.
ls -la "$UAT_GIT_BIN" "$UAT_SS_BIN" "$UAT_PSQL_BIN" "$UAT_GETCONF_BIN" || { echo "FATAL: inspection executable missing"; exit 2; }

# launcher invocation — same arguments, posix git path:
node lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs   --pin $PIN --port 3110 --out scratch/server-launcher-attestation.json   --server-log scratch/server-rc.log   --set-env APP_ENV=test   --git "$UAT_GIT_BIN"

# emitter invocation — posix socket-inspection executable REPLACES --powershell:
node lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs   --pin $PIN --launcher-attestation scratch/server-launcher-attestation.json   --out scratch/environment-attestation.json   --git "$UAT_GIT_BIN"   --ss "$UAT_SS_BIN"   --getconf "$UAT_GETCONF_BIN"
# posix measurement chain (PD-1/PD-2 repaired, controls EA-C26/27): socket ownership
# is tuple-exact per-line ss parsing — the listener's local address must exactly equal
# the attested host; wrong-family/wildcard listeners never satisfy. process creation
# time derives from /proc/<pid>/stat field 22 + /proc/stat btime — the symmetric
# V4-F1 binding is mandatory on posix exactly as on win32; unmeasurable = fail closed.

# CRLF/autocrlf class: does not exist on Linux (LF-native). the autocrlf machine
# witness (A4.3) still executes — it machine-records platform + effective config +
# zero-CR scan honestly; the evidence field certifies the class is structurally absent,
# never operator-asserted.
```

### Provisioning notes (Linux)

- disposable postgres: docker postgres:16 on loopback OR host cluster — either is
  conforming IF the db is created fresh for the run (db-absent/db-present machine
  witnesses unchanged) and trust auth is loopback-only. record the provisioning
  mechanism verbatim in the journal.
- `chmod` caveat: none — no Windows file-attribute classes exist.
- the host must have NO controlled credentials in its ambient shell environment
  beyond what the launcher's construction handles — the launcher builds the spawn
  env key-by-key regardless, but operator shell hygiene remains diligence evidence.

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
  --file scratch/freeze-journal.json --kind checkout-clean \
  --git "$UAT_GIT_BIN"  # WIT-F1 — witness now also enumerates exact dotenv-loadable absence (WIT-F2/F3)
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
# server startup is LAUNCHER-MEDIATED (arman EA-A1..A6 repair architecture):
# the launcher is the binding server's parent process. it executes the pin-tree
# negative startup probes live same-run, constructs the server spawn env
# key-by-key (controlled-credential absence = construction-direct evidence for
# THIS server), and machine-records pid/port/spawn-time at spawn.
node lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs \
  --pin $PIN --port 3110 --out scratch/server-launcher-attestation.json \
  --server-log scratch/server-rc.log \
  --set-env APP_ENV=test \
  --git "C:\Program Files\Git\cmd\git.exe"
# negative probes all-passed MUST print true — false means fail-closed startup
# unproven; the artifact records honestly and the validator fails closed.
# controlled absence by construction MUST print true — construction proof can
# only fail if the launcher itself is defective; STOP.
# the journal server-app-env witness is bound to the launcher measurement chain
# (SAE-1 repair) — it reads the constructor-recorded non-secret APP_ENV from the
# launcher attestation, pin-verified, never the operator shell environment.
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind server-app-env \
  --launcher-attestation scratch/server-launcher-attestation.json
# attestation emission consumes ONLY the launcher artifact — never a deployment
# attestation transplanted from another process:
node lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs \
  --pin $PIN --launcher-attestation scratch/server-launcher-attestation.json \
  --out scratch/environment-attestation.json \
  --git "C:\Program Files\Git\cmd\git.exe" \
  --powershell "C:\Windows\System32\WindowsPowerShell\v1.0\powershell.exe"
# v6 (final CTO-authorized cycle): emission binds exactly ONE network identity —
# the exact connection tuple (family/address/port): socket ownership and readiness
# measure the same literal-IP tuple, hostname forms refuse, exact pid equality with
# the socket-owner, single-pinned git toolchain, symmetric creation/spawn time
# binding. command-line tokens are corroboration, never binding.
# HARNESS FREEZE DISCIPLINE: once the independent re-review of the emitter/launcher
# begins, harness files must not be mutated — the run supplements bytes that must
# be exactly the reviewed bytes; post-review mutation voids the reliance chain.
# emit within minutes of server launch (freshness window default 240 min refuses
# stale/reused artifacts); emission belongs immediately after launch, BEFORE the
# driver sequence, so the attested environment is the one drivers exercise. buildId
# is re-measured live from the checkout .next/BUILD_ID — forged launcher build
# identity refuses. ambient-PATH git/powershell are refused unconditionally.
# machine-witness the emitter use (hash-listing chain for member production):
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind emitter-used --emitter emit-environment-attestation.mjs
```
Quiet-window doctrine: heavy fleet jobs must be paused/coordinated per CTO heavy-validation-placement ruling. If the readiness window cannot be met, STOP — post blocker, do not degrade the window.

## 4. Ordered driver execution (G12 LAST)
```bash
# UAT_RUN_ID is ALREADY the single execution identity minted in step 0 and
# recorded in the journal header — NEVER remint it here (CI-CN-2: a second
# mint breaks the pin+execution binding end-to-end). drivers inherit it.
bash scratch/run-all-drivers-freeze.sh   # chain -> decline -> suspend -> g00-g03 -> g11 -> g14-v2 -> eg-all-v2 -> eg-contractor-probes -> g12-v2 LAST
```
Driver outputs land in `$UAT_OUTPUT_DIR`. Partial outputs never count — rerun the driver.

**CTO-A2 MANDATORY (non-waivable, self-executing)**: for every canon-applicable EG gate
per `tests/fixtures/certification/g14-effect-class-canon.json`, the class-applicable
UAT-G14 negative probe MUST be executed and recorded, and the gate's script assertion
MUST carry the `g14_cross_reference` to the exact refusal/trigger error. The probe
mechanics: transaction-local database mutation attempt per the gate's g14Classes
(contract execution / contractor activation / equipment assignment activation /
settlement posting / settlement deduction / ancillary authorization / title transfer),
`select set_config('app.enforce_synthetic_legal_gates','true',true)` inside the
transaction, exact trigger error captured, rollback always — probe definitions and
expected error shapes are in docs/phase11-execution-gate-uat-scripts.md UAT-G14 + the
gate-script preamble at line ~440. The rollup assertion NEVER substitutes for probe
execution (run-1: 13/20 applicable gates unprobed — findings stand permanently).
Before proceeding to emission, VERIFY completeness: derive applicability fresh
(step 7 derivation inputs) and confirm every applicable gate's evidence references a
probe execution. Any gap = STOP, execute the missing probes, never patch assertions
retroactively onto un-executed probes.
After EACH driver completes, machine-witness its completion (drives the contributing-driver hash-listing in member production — derived, never operator-entered):
```
# per driver, immediately after its exit (example for exec-g11.mjs):
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind driver-complete \
  --driver exec-g11.mjs --role database-uat-driver --exit-code $?
# roles: chain/decline/suspend = enrollment-lifecycle-drivers; exec-g00-g03/exec-g11 = database-uat-driver;
# exec-g14-v2 = legal-mutation-gate-probes; exec-eg-all-v2 = execution-gate-lifecycle-driver;
# exec-eg-contractor-probes = contractor-boundary-probes; exec-g12-v2 = controlled-export-driver
```

## 5. Emission
```bash
node lane-evidence/atlas/uat-execution/harness/emit-freeze-script-evidence.mjs \
  --pin $PIN --output-root "$UAT_OUTPUT_DIR" --out-dir scratch/freeze-se \
  --journal scratch/freeze-journal.json
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind emitter-used --emitter emit-freeze-script-evidence.mjs
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind emitter-used --emitter emit-script-evidence.mjs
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
  --members scratch/freeze-members --out scratch/freeze-package \
  --scan-evidence scratch/harness-scan-evidence.json \
  --launcher-attestation scratch/server-launcher-attestation.json
RUN_ID=$UAT_RUN_ID   # the single execution identity — never a fresh mint
node lane-evidence/atlas/uat-execution/harness/scan-package-boundary.mjs \
  --package scratch/freeze-package --run-id $RUN_ID
node scripts/assemble-rc-g24-uat-rollup.mjs --package scratch/freeze-package \
  --freeze-sha $PIN --branch devin/phase11-ancillary-election-consent \
  --executor-lane atlas --operator-roles owner,controller
# G14 applicability is derived FRESH — the validator requires byte-exactness with
# a fresh derivation (RT-G24V-01); a static fixture input is stale-substitution class.
npx tsx scripts/derive-g14-applicability.ts \
  --eg-meta tests/fixtures/certification/eg-meta.json \
  --canon tests/fixtures/certification/g14-effect-class-canon.json \
  --out scratch/g14-applicability-derived.json
npx tsx scripts/validate-rc-g24-uat-rollup.ts --package scratch/freeze-package \
  --expected-branch devin/phase11-ancillary-election-consent \
  --eg-meta tests/fixtures/certification/eg-meta.json \
  --g14-canon tests/fixtures/certification/g14-effect-class-canon.json \
  --g14-applicability scratch/g14-applicability-derived.json \
  --out scratch/rollup-validation.json
```

## 8. Disposition + quarantine
- Verdict pass/conditional/fail is the validator's, never the executor's.
- Quarantine the database (disposal.quarantinedForReview already journaled true); do not destroy until review completes.
- Push the package + validation output as lane-evidence. RC-G24 is evidence-presence plus disposition-validity — never re-execution.

## CTO-adjudicated dispositions (binding-run1-findings-adjudication-2026-12-18)
- A1 G12 capture decisions (23 findings): STAND permanently as honest run-1 negative evidence — adjudicated evidence-procedure deficiencies of the unhardened machinery state, NOT product defects. Run-2 reproduction test: any G12-class finding reproducing under conforming operator procedure converts to machinery defect requiring repair before further runs.
- A2 EG g14_cross_reference (13 findings): STAND, non-waivable — genuine operator-procedure deficiencies. Run-2 mandatory procedure in the driver section above.
- A3 R24-DB disposal shape: emission defect — run-2 emits omission-form quarantine records (machinery enforced: producer has no null-emitting path). Note: the pin-tree validator's expectation is inverted against canon (accepts null, rejects omission) — calibration is assigned fast-follow; a reproduced R24-DB finding under conforming emission is the pin-validator calibration defect, attributable per A3(b), never operator deficiency.
- A4 run-2 authorization conditions (self-executing, verified at execution time): (1) launcher/emitter repair + fresh independent re-review PASS on exact repaired bytes; (2) fresh single-mint UAT_RUN_ID, compositional canonical db name, no name reuse, ordered drivers G12-last, zero product-surface movement; (3) autocrlf machine-witness in the execution record — machine-derived, never operator assertion; (4) all canon machinery hash-listed BEFORE run start — mid-run introduction disqualifying by construction.
- CIG-004 ci-gate merge-push diff-semantics — adjudicated gate defect, certification-immaterial; the honest FAIL artifact is included as negative evidence; repair assigned post-freeze.
