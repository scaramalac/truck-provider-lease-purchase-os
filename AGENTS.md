<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Lane verification database (product-engineer)

The shared local database `lease_purchase_os` is fleet-shared and its migration chain
diverges from this lane's tree (other lanes' migrations occupy numbers this lane also uses).
Sound DB-backed test verification requires the isolated lane database
`lease_purchase_os_pe_verify`, which is built purely from this tree's migration chain and seeded.

Run DB-backed suites with env overrides pointing every role URL at the isolated database:

```bash
for v in DATABASE_URL DATABASE_URL_ANONYMOUS DATABASE_URL_MANAGEMENT DATABASE_URL_CONTRACTOR DATABASE_URL_SYSTEM MIGRATION_DATABASE_URL; do
  case $v in
    DATABASE_URL|DATABASE_URL_ANONYMOUS) role=lpos_runtime_anonymous;;
    DATABASE_URL_MANAGEMENT) role=lpos_runtime_management;;
    DATABASE_URL_CONTRACTOR) role=lpos_runtime_contractor;;
    DATABASE_URL_SYSTEM) role=lpos_runtime_system;;
    MIGRATION_DATABASE_URL) role=lpos;;
  esac
  src=$(grep -oE "postgresql://$role:[^@]+@[^/]+/lease_purchase_os" .env.operations .env 2>/dev/null | head -1 | sed 's/^[^:]*://')
  [ -n "$src" ] && export $v=$(echo "$src" | sed 's|/lease_purchase_os$|/lease_purchase_os_pe_verify|')
done
npx vitest run tests/unit/<suite>.test.ts
```

If the isolated database falls behind the tree's migration tip, apply missing migrations with
`MIGRATION_DATABASE_URL` overridden and `npm run db:migrate`. Never run lane migrations against
the fleet-shared database through the migrate tool — its validator correctly refuses divergent chains.

## Verification-process hazard: env overrides do not survive shell reaping

The DB env-override loop exports variables into the shell session. If the shell
sits idle long enough (observed ~1h), the session can be reaped and recreated
empty — subsequent commands in the "same" shell silently lose the overrides and
tests connect to the fleet-shared database instead of the isolated verify DB.
Signature: seed-fixture failures ("seed user missing") plus constraint violations
naming objects that do not exist in this tree's migrations (e.g.
`contract_transaction_inputs_canonical_transaction_shape`, `package_kind`) —
those belong to other lanes' divergent chain entries in the shared database.

Corrective: never rely on export persistence across commands. Every test
invocation must carry the env-override loop inline (or use a wrapper script that
does). Before any batch run, sanity-print the database tail of
`MIGRATION_DATABASE_URL` and confirm it is `lease_purchase_os_pe_verify`.

## Windows-host verification shims (product-engineer lane)

This host's `python3` is the Microsoft Store execution-alias stub (prints
"Python was not found", exits nonzero). Fleet deploy scripts correctly invoke
`python3` (the portable Linux name); on this host the invocation fails silently
(`2>/dev/null`), causing phase13-environment-validation failures that are pure
platform artifacts — not product defects.

Corrective: `.tmp-bin/python3` is a bash shim (`exec python "$@"` — real Python
is `/c/Python314/python`). Prepend it when running suites that spawn deploy
scripts:

```bash
export PATH="$(pwd)/.tmp-bin:$PATH"
```

Never patch the deploy scripts to `python` — that would break Linux correctness
(modern distributions ship only `python3`). The shim is verification-scope only
and must not ship in the lane payload.

## Verify database does not auto-start (host restart recovery)

The lane's postgres is a portable pg16 at `C:/Users/scara/lane-work/pgsql16/extracted/pgsql`
with data dir `C:/Users/scara/lane-work/pgsql16/data`. It does not auto-start — after a host
restart or interruption it is simply down, and DB-backed tests fail with ECONNREFUSED
127.0.0.1:5432 / ::1:5432. That signature is infrastructure, never a payload regression.

Corrective:

```bash
"C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/pg_ctl.exe" -D "C:/Users/scara/lane-work/pgsql16/data" -l /tmp/pg.log start
```

Then wait for crash recovery to finish (watch /tmp/pg.log — fsync sync passes can take
30-60s) before running tests. Rule: any test failure whose error is ECONNREFUSED is a
postgres-liveness check first.

## Verify-DB residue species (accumulated test-run artifacts)

The isolated verify DB is non-transactional across e2e runs — fixtures that insert
fixed-shape rows accumulate and collide on re-runs. Two documented species:

1. **settlement-statement period collision**: contractor-portal tests insert statements at
   fixed period 2027-01-04..10; `settlement_statements_no_overlap_per_contractor` excludes
   overlaps per contractor, so second runs fail. These pass in CI (fresh seed) — never a
   product defect. Cleanup: null `freight_transactions.settlement_statement_id` referencers,
   delete `settlement_lines` then the statements (narrowly: `synthetic=true` +
   `source_reference like 'portal-view-%'`).
2. **insurance-enrollment cancellation**: auth-shell cancels the only two seeded
   supplemental enrollments; the cancellation form then has no eligible rows and the submit
   button stays disabled (timeout). Restore seed state:
   `update supplemental_insurance_enrollments set status='insurer_counsel_licensing_review_required',
   cancellation_date=null, cancellation_refund_cents=0 where status='cancelled' and synthetic=true`

Rule: any local-only failure whose mechanism is fixed-shape fixture state is a
residue-collision candidate — check CI freshness before treating as a species.

## Dependency drift after merging integration branches

Merging the integration branch can add runtime dependencies (e.g. the retention series
added `@aws-sdk/client-s3`). Symptom: `next build` fails `Module not found` even though
the tree is correct — node_modules predates the merge. Corrective: `npm ci` after every
integration merge before building or testing.

## Harness storage backend (post-retention-series merged tree)

The retention series made storage configuration fail-closed in production builds:
`PRIVATE_OBJECT_STORAGE_BACKEND` unset + NODE_ENV=production throws at first storage
access. The verification harness runs production builds, so the server environment
MUST inject `PRIVATE_OBJECT_STORAGE_BACKEND=local_private_development` explicitly
(explicit-local is legal everywhere; only the silent fallback is forbidden).
Symptom: document-upload e2e flows hang/timeout with the fail-closed error in the
server log.

## Python TLS on this host (api.github.com cert verification failures)

This host's python 3.14 has no certifi module and its internal CA store does not
carry the current Let's Encrypt chain roots — python urllib against api.github.com
fails with "certificate has expired" even though the chain is valid (openssl
verifies fine; git is unaffected because it uses its own bundle). This onset
correlates with upstream cert rotation, not network failure.

Corrective: `export SSL_CERT_FILE="C:/Program Files/Git/ucrt64/etc/ssl/certs/ca-bundle.crt"`
or pass `ssl.create_default_context(cafile=...)` explicitly. Never disable
certificate verification as a workaround.

## Verification infrastructure species: node_modules junction breakage under disk-hygiene reaping

Observed 2026-12-29 (c598 verification): `npm run validate:phase12` fails with
"'tsx' is not recognized" and `ls node_modules` shows ZERO entries, even though the
same validation ran green earlier the same day. Cause: node_modules in this worktree
existed as a non-directory (junction/link into shared storage); the lane-work disk-
hygiene reaper (lane_reaper.py, hourly) broke or removed the target, leaving the
worktree dependency-less. vitest can appear to still run because npx fetches a
shim — do not trust partial validation output in this state.

Signature: 'tsx' is not recognized + empty node_modules + prior green same-day.
Corrective: `npm ci` (takes ~14min on this host, 541 packages) — never selective
installs, which corrupt the lockfile-discipline. After repair, re-run BOTH vitest
and the validator before citing validation state in evidence. If validation output
is missing from a publication's evidence trail, treat the publication's validation
claim as unverified and re-run — honest-limits doctrine applies to the lane's own
evidence bytes.

## Verification infrastructure species: stale dev server poisons production builds

Observed 2026-12-30 (reserve-species cycle): `next build` type-check fails with
errors in `.next/types` referencing shapes that do not match the tree
(`searchParams` constraint violations, webhook route index-signature errors),
even though the same tree built green earlier. Cause: a stale `next dev` server
from a prior session was still running (hours old, pre-pull), holding `.next`
and writing dev-mode generated types; the production build then type-checked
against stale/mixed generated types. `rm -rf .next` also fails ("Directory not
empty") while the zombie holds files.

Signature: type errors confined to `.next/types/**` + a long-lived node process
whose command line is `next dev`/`start-server.js` under this worktree.
Corrective: identify node processes by command line
(`Get-CimInstance Win32_Process -Filter "Name='node.exe'"`), kill only the ones
rooted in this worktree (never other lanes' servers), `rm -rf .next`, rebuild.
Type errors in `.next/types` are infrastructure until proven otherwise — never
register them as product defects without reproducing on a clean build.

## Verification infrastructure species: lattice/multi-principal harness anatomy (ancillary consent chain cycle 2026-12-30)

Four lessons canonized from the nine-principal consent lattice measurement:

1. **mfa_enrollments insert parameter order**: the setup-all pattern's insert branch
   (`insert into mfa_enrollments(user_id,secret_ciphertext,confirmed_at) values($1,$2,now())`)
   takes `[uid, ciphertext]` — NOT `[ciphertext, uid]` as the update branch does. The update
   branch masked this for all pre-seeded users; the first genuinely-new-user arrangement
   fails with `invalid input syntax for type uuid` carrying the ciphertext.
2. **HTML5 required fields block silently**: the consent-verification form's
   decision-reason input is `required` even for `prepared` events the backend accepts
   without one — empty-field submits never reach the server (no POST, no error, empty URL).
   Signature: form submit produces zero network activity and zero state change. Always fill
   every `required` input regardless of backend necessity.
3. **ConfirmSubmitButton is a two-click React modal**: first click opens `section[role="dialog"]`,
   the confirm button inside (`section[role="dialog"] button` matching the confirmLabel) fires
   `form.requestSubmit()`. Single-click harnesses measure nothing.
4. **Step-up ceremony + dev-compile latency = OTP step exhaustion**: the R-4 step-up POST
   takes 10-50s under dev compile. Naive fixed waits resubmit while the first POST is in
   flight — TOTP steps are monotonic-consumed, so the racing resubmission poisons the window
   and every later attempt fails. Corrective: exactly one submit, then
   `waitForURL(u => u.search.includes('step_up') ...)` with 150s timeout. Never loop-submit
   inside the same TOTP window.

## Verification harness anatomy — step-up-then-resubmit + TOTP fill timing (write-off arc 2026-12-31)

Measured decisive on the negative-balance write-off arc:

1. **Step-up is step-up-then-RESUBMIT, never autofire**: `recordStepUpAction` records the
   verification and redirects to `?step_up=recorded`; the original privileged action does
   NOT re-execute. Harnesses must re-click the original ceremony form after the recorded
   verdict. Doctrine is product-intended — the step-up form copy says "then retry the action".
2. **TOTP fill timing dominates step-up success**: `verifyTotpStep` window is ±1 step.
   Fill only at fresh-window start (>= 25s remaining in the 30s window); fills in the
   last ~8s of a window fail validation under dev POST latency — measured as persistent
   `step-up-invalid` with failure species `invalid_code` in `auth_step_up_attempts`
   (the DB carries per-attempt failure species — query it first when diagnosing).
3. **Step-up throttle**: 5 consecutive failures per action-class in 15min -> throttled
   attempts never reach the ceremony. Throttle windows decay; success resets the series.
   If a harness burns attempts, wait out the window before re-measuring.
4. **Freshness windows**: financial_approval 600s, legal_execution 300s,
   administrative_configuration 900s (`privileged_action_step_up_policies`).
   The verification record is per-action-class — a step-up recorded for one class
   does not necessarily satisfy another.
5. **Turbopack self-interference**: writing harness output files inside the worktree
   triggers turbopack filesystem-settle invalidation and recompile storms, degrading
   every measurement. Redirect harness output outside the worktree.
6. **Dev-server shell reaping**: `next dev` launched inside a tool shell dies with the
   shell (`[?25h` signature in the log tail). Launch detached via
   `powershell Start-Process cmd '/c npx next dev -p 3010 ...'` — the compile cache
   survives process restarts, so a detached server re-warms in seconds.
7. **MFA secret re-minting**: `/tmp` totp secret files drift out of sync with
   `mfa_enrollments` (reaping, DB resets). `.tmp-arrange-alltotp.ts` re-mints secrets +
   resets passwords + nulls `last_otp_step` for all synthetic users — run it whenever
   login OTPs start failing with `error=mfa` in the server log.
8. **Multi-principal browser sessions collide in ONE shared context**: pages in a single
   playwright context share the cookie jar — a second principal's login overwrites the
   session cookie for every page in the context, and operations on an earlier principal's
   page silently act as the newer principal (management pages redirect to /portal
   mid-ceremony). Measured 2026-12-31 on the escrow arc: owner page at /escrow-reserves
   redirected to /portal after contractor1 logged in, and every subsequent form measurement
   was invalid. Corrective: one `browser.newContext()` per principal, kept alive for that
   principal's whole arc; never reuse a page across a login boundary.

## Verification infrastructure species: cross-lane probe contamination of the verify DB

Observed 2026-12-31 (write-off serialization cycle): `npm run db:migrate` governance
refuses with "recorded as applied with a different SHA-256 hash" for a migration the
lane never applied — inspection shows `sha256='manual-probe-application'` in
schema_migrations. Cause: other lanes' execution probes on this shared host apply
migrations manually to whichever local database their harness reaches (the lane
verify DB is network-visible at 127.0.0.1:5432 like every local postgres). The
manual application may be partial, pre-merge bytes, or probe-mutated — the chain is
no longer the tree's truth even where object names match.

Signature: governance hash-mismatch on a migration absent from the lane's own apply
history, or placeholder hashes in schema_migrations.
Corrective: do NOT surgically reconcile (unknowable byte provenance) — rebuild:
`ALLOW_DESTRUCTIVE_RESET=1 npm run db:reset && npm run db:migrate && npm run db:seed`
with MIGRATION_DATABASE_URL overridden. The DB is disposable infrastructure; rebuild
is the only honest oracle. Never treat probe-contaminated state as verification evidence.
