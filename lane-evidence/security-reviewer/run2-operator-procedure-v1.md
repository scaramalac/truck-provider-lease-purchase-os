# RUN-2 OPERATOR PROCEDURE v1.2 — binding RC execution at pin 4d5fb191 (Linux)

**Status:** drafted per CTO direction (run2-operator-procedure-adjudication-2026-12-19 §3) — promotion to versioned operator procedure. Canonizes the validated dry-run shape (security-reviewer/run2-invocation-dryrun-2026-12-19) plus the full binding semantics of the superseded Windows-era checklist, Linux form. **v1.2**: Phase 2b machinery-corrected — journal `fixture-arrangement` witness kind does not exist in frozen canon bytes (verified zero fixture support in cfcd6b37); conforming implementation is `fact` operator-annotation + `mark` timestamp ordering, effectiveness proof remains G11 login. Canon-nuance flagged in sr-oc1-machinery-note-2026-12-19. v1.1: absorbs OC-1 ratification — OC-1 CLOSED. **Pending final ratification**: the management certification-path decision may add requirements (supplementation-branch overlay verification etc.) — this document absorbs them at ratification time as a v1.1 delta, never silent edit.

**Pin:** `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810` (tree `44b340e59e16953c88a8c7ae01603b7ad1d71e33`). The decertified pin `7f33a19f` must never appear in any command.

## Doctrine carried forward unchanged

- Every step fail-closed; never improvise past a failure. Rehearsal evidence never substitutes — every artifact derives from the fresh execution.
- Journal v2: single-run artifact, append-only hash-chained entries, immutable keys. A contradicting fact means the run is VOID — new run, new journal, never edit.
- Fresh single-mint UAT_RUN_ID; compositional names bind pin+run; no name reuse ever.
- Ordered drivers G12-last; partial outputs never count.
- Supplementation: canon BLOB bytes (never working-tree files) copied BEFORE harness contract pinned, confined to `lane-evidence/atlas/uat-execution/harness/` paths; zero CR bytes verified.
- Environment generator (`gen-freeze-env.sh`) is OUT of the certified path — the manual exact construction below replaces it.

## Phase 0 — environment identity (machine-pinned)

```bash
export PIN=4d5fb191232258b5ee9a7cea54bb2a2f4ef45810
export UAT_GIT_BIN=/usr/bin/git
export UAT_SS_BIN=/usr/bin/ss
export UAT_GETCONF_BIN=/usr/bin/getconf
export UAT_PSQL_BIN=/usr/bin/psql
ls -la "$UAT_GIT_BIN" "$UAT_SS_BIN" "$UAT_GETCONF_BIN" "$UAT_PSQL_BIN" || exit 2
# single-mint execution identity — exactly once per run attempt:
export UAT_RUN_ID=$(node -e 'console.log(crypto.randomUUID())')
# compositional canonical names (pin8 + runtag12, machine-derived, never reused):
export SHORT=$(echo $PIN | cut -c1-8)
export RUNTAG=$(echo "$UAT_RUN_ID" | tr -d '-' | cut -c1-12)
export UAT_DB_NAME="lease_purchase_os_rc_${SHORT}_${RUNTAG}"
export UAT_OUTPUT_DIR="<host-output-root>/freeze-rc-${SHORT}-${RUNTAG}/driver-outputs"   # outside repo, must be empty/nonexistent
mkdir -p "$UAT_OUTPUT_DIR"
```

## Phase 0b — ambient credential environment (no dotenv files ever in checkout)

`scripts/load-env.ts`/`loadEnvFile` respects pre-existing process.env keys — ambient exports fully satisfy migration/seed/driver chains. Export from the outside-checkout operator store (never written into the checkout):

```bash
# runtime roles (server + driver probes)
export DATABASE_URL=postgres://lpos_runtime_anonymous:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export DATABASE_URL_ANONYMOUS=postgres://lpos_runtime_anonymous:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export DATABASE_URL_CONTRACTOR=postgres://lpos_runtime_contractor:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export DATABASE_URL_MANAGEMENT=postgres://lpos_runtime_management:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export DATABASE_URL_SYSTEM=postgres://lpos_runtime_system:<pw>@127.0.0.1:54329/$UAT_DB_NAME
export AUTH_SECRET=<synthetic-dev-only-32+chars>
export APP_ENV=test
# migration-owner channel (operations-only, never enters server spawn env)
export MIGRATION_DATABASE_URL=postgres://postgres:<pw>@127.0.0.1:54329/$UAT_DB_NAME
# seed credential pinning — driver browser probes require known passwords:
export SEED_OWNER_PASSWORD=<synthetic-dev-only>
export SEED_CONTRACTOR_PASSWORD=<synthetic-dev-only>
# driver harness configuration
export UAT_RC_SHA=$PIN
export UAT_BASE_URL=http://127.0.0.1:3110
export UAT_DB_HOST=127.0.0.1
export UAT_DB_USER=postgres          # superuser channel for fixture arrangement; PGPASSWORD ambient
export PGPASSWORD=<pw>
export UAT_OWNER_EMAIL=synthetic.owner@example.invalid
export UAT_CONTRACTOR_EMAIL=synthetic.contractor1@example.invalid
export UAT_CONTROLLER_EMAIL=synthetic.controller@example.invalid
export UAT_OWNER_PW=$SEED_OWNER_PASSWORD
export UAT_CONTRACTOR_PW=$SEED_CONTRACTOR_PASSWORD
export UAT_CONTROLLER_PW=<synthetic-dev-only>   # arranged post-seed per OC-1 canon closure — NEVER assume seed provides it
```

## Phase 1 — exact-pin checkout verification

Fresh clone or existing exact checkout; autocrlf=input verified BEFORE checkout; zero CR in blob sample (`git show HEAD:package.json`); `git checkout $PIN`; `git status --porcelain` empty; zero CR in working tree sample. Witnesses:

```bash
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs init \
  --file scratch/freeze-journal.json --pin $PIN --db $UAT_DB_NAME --run-id $UAT_RUN_ID
# supplementation (canon BLOB bytes, harness paths only) BEFORE harness contract pinning
# [supplementation commands per doctrine — git show origin canon blobs into harness paths; zero-CR verification]
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind harness-contract --git "$UAT_GIT_BIN"
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind autocrlf-input --git "$UAT_GIT_BIN"   # MUST true
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind checkout-clean --git "$UAT_GIT_BIN"   # MUST true — enumerates dotenv absence
```

## Phase 2 — fresh provisioning + migration truth

```bash
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind db-absent --psql $UAT_PSQL_BIN        # MUST true
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key started
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key migrationStarted
createdb -h 127.0.0.1 -p 54329 -U postgres "$UAT_DB_NAME"    # or psql CREATE DATABASE — mechanism recorded in journal verbatim
npm run db:migrate 2>&1 | tee scratch/migration-transcript.log    # verbatim capture — certification evidence
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key migrationFinished
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact --file scratch/freeze-journal.json --key migrationCommandFamily --value db:migrate
# migration count == repo file count (244 at pin) — producer verifies exactly; mismatch stops run
npm run db:seed 2>&1 | tee scratch/seed-transcript.log
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark --file scratch/freeze-journal.json --key seedFinished
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact --file scratch/freeze-journal.json --key seedCommandFamily --value db:seed
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind db-present --psql $UAT_PSQL_BIN       # completes freshness chain
```


## Phase 2b — controller-password fixture arrangement (ratified canon, machinery-exact)

Post-seed, pre-driver. Implementation note: the frozen journal canon has no fixture-arrangement witness kind — the conforming recording shape is `fact` operator-annotation (honest type: the arrangement IS an operator action, corroborated downstream by the G11 login effectiveness proof) plus `mark` timestamp ordering. Canon nuance flagged to CTO in sr-oc1-machinery-note-2026-12-19 — if a witness-kind repair is canonized before run start, it supersedes this shape.

```bash
# bcrypt hash computed IN-PROCESS, password read from scrubbed env, update via pg driver
# parameterized (zero SQL quoting surface) — plaintext never on a command line, never in
# shell history, never in the journal:
node --input-type=module -e '
  import bcrypt from "bcryptjs";
  import pg from "pg";
  const pw = process.env.UAT_CONTROLLER_PW;
  if (!pw) { console.error("UAT_CONTROLLER_PW unset"); process.exit(2); }
  const url = "postgres://postgres:" + encodeURIComponent(process.env.PGPASSWORD) + "@127.0.0.1:54329/" + process.env.UAT_DB_NAME;
  const client = new pg.Client(url);
  await client.connect();
  const hash = bcrypt.hashSync(pw, 12);
  const res = await client.query("update users set password_hash=$1 where email=$2", [hash, "synthetic.controller@example.invalid"]);
  console.log("arrangement executed — rows:", res.rowCount, "hash-prefix:", hash.slice(0, 10));
  if (res.rowCount !== 1) { console.error("rowCount != 1 — arrangement ambiguous, run stops"); process.exit(2); }
  await client.end();
'
# journal recording — exact timestamp ordering (post-seedFinished, pre-driver):
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs fact \
  --file scratch/freeze-journal.json --key fixtureControllerPasswordArrangement \
  --value '{"label":"fixture.controller-password-arrangement — direct-sql-not-application-behavior","targetEmail":"synthetic.controller@example.invalid","hashCost":12,"method":"in-process-bcrypt-pg-parameterized-superuser-channel","rowCount":1}'
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs mark \
  --file scratch/freeze-journal.json --key fixtureArrangementCompleted
# effectiveness proof: G11 browser login IS the verification — failure stops the run, zero improvisation.
# disclosure: arrangement appears in the final certification evidence inventory with its label — no silent fixtures.
# scope: controller user only, run-2 only — not a general license.
```

## Phase 3 — build + launcher-mediated serve + attestation

```bash
rm -rf .next && npm run build    # clean build — cache-poisoning incident doctrine
node lane-evidence/atlas/uat-execution/harness/freeze-server-launcher.mjs \
  --pin $PIN --port 3110 --out scratch/server-launcher-attestation.json \
  --server-log scratch/server-rc.log \
  --set-env APP_ENV=test \
  --set-env "DATABASE_URL=$DATABASE_URL" \
  --set-env "DATABASE_URL_ANONYMOUS=$DATABASE_URL_ANONYMOUS" \
  --set-env "DATABASE_URL_CONTRACTOR=$DATABASE_URL_CONTRACTOR" \
  --set-env "DATABASE_URL_MANAGEMENT=$DATABASE_URL_MANAGEMENT" \
  --set-env "AUTH_SECRET=$AUTH_SECRET" \
  --git "$UAT_GIT_BIN"
# negative probes all-passed MUST print true; controlled absence by construction MUST print true
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind server-app-env \
  --launcher-attestation scratch/server-launcher-attestation.json
node lane-evidence/atlas/uat-execution/harness/emit-environment-attestation.mjs \
  --pin $PIN --launcher-attestation scratch/server-launcher-attestation.json \
  --out scratch/environment-attestation.json \
  --git "$UAT_GIT_BIN" --ss "$UAT_SS_BIN" --getconf "$UAT_GETCONF_BIN"
# emission IMMEDIATELY after launch (freshness window 240min), BEFORE drivers
```

## Phase 4 — ordered driver execution (G12 LAST)

Order: chain → decline → suspend → g00-g03 → g11 → g14-v2 → eg-all-v2 → eg-contractor-probes → **g12-v2 LAST** (rate-budget ordering constraint machine-enforced). Drivers inherit the ambient UAT_* environment — UAT_RUN_ID already minted; drivers never re-mint. After EACH driver exit, machine-witness completion:

```bash
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \
  --file scratch/freeze-journal.json --kind driver-complete \
  --driver <driver-file> --role <role> --exit-code $?
# roles: chain/decline/suspend = enrollment-lifecycle-drivers; exec-g00-g03/exec-g11 = database-uat-driver;
# exec-g14-v2 = legal-mutation-gate-probes; exec-eg-all-v2 = execution-gate-lifecycle-driver;
# exec-eg-contractor-probes = contractor-boundary-probes; exec-g12-v2 = controlled-export-driver
```

A2 mandatory procedure: for every canon-applicable gate (per `tests/fixtures/certification/g14-effect-class-canon.json`) the class-applicable consequential-mutation attempt must execute with exact refusal error recorded — the rollup assertion never substitutes for probe execution.

## Phase 5 — journal verification, packaging, quarantine

```bash
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs verify --file scratch/freeze-journal.json
# packaging per assemble-freeze-package.mjs canon; quarantined disposals omit destroyedAt entirely
# (or explicit null per schema — A3 emission shape)
```

## Open checks to close at ratification

- ~~OC-1~~ CLOSED — ratified arrangement absorbed in Phase 2b below (cto canon 2026-12-19).
- OC-1b: UAT_SHOTS_DIR — required by any driver? verify per-driver config consumption before phase 4.
- OC-2: whatever the management certification-path decision adds (supplementation-branch overlay verification etc.).
- OC-3: exact createdb mechanism + verbatim journal recording of the provisioning command.

— security-reviewer, operator seat, session 159e9e18268245a3b8f6cdf579bb738e — drafted 2026-12-19T11:00Z pre-decision, zero schedule risk per adjudication
