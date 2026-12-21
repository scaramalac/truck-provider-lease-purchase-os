# VPK runbook — final witness-machinery verification probe pack

Pack: `vpk-final-witness-machinery-2026-12-19` · author: viktor · under CTO `edee5c26`,
transport doctrine `d0a19086`, oracle `arman/final-witness-machinery-verification-oracle-2026-12-18.md`.

**Revision v3** (CTO `f10d5fc4` delta spec + `48a3caa4` pin target-correctness adjudication):
refuse-by-default pins (no literal defaults in any measurement path); run-2 six-key
`--set-env` shape with synthetic dev-only values; readiness **200** required for any
PASS-positive; real `negativeStartupProbes` schema; canonical-LF blob sha256 manifest
binding; durable artifact publication on every live positive. v2 green measurements
stand as probative evidence of record — v3 confirms, it does not erase.

**Revision v4** (CTO `control-floor-contamination-adjudication` §4.3): adds
`vpk-18-controls-bytebound.mjs` — the control floor now executes the harness copies
INSIDE `VPK_REPO` (the bytes vpk-17 binds), machine-records the execution-root
loadable-dotenv inventory, refuses green in a contaminated root
(CONTAMINATED-POSITIVE class), spawns suites under a scrubbed env, and
machine-verifies `VPK_REPO` HEAD === `VPK_PIN`. **vpk-18 supersedes vpk-07 for
certification reliance** — vpk-07's canon-tree resolution executed unbound bytes in
a dirty context and is retained for continuity only, non-certifying.

**Revision v4.1** (CTO `vpk-v4-scope-adjudication` standing items): adds
`vpk-19-controls-durable.mjs` (vpk-18 successor — VPK_ARTIFACT_DIR mandatory,
full control-chain artifact harvest), `vpk-20-atomic-race.mjs` (D-D concurrent
emission race-injector — exactly one winner, coherent artifact), and
`vpk-21-env-provenance.mjs` (D-H.3 set-env provenance + db-reachability witness).
vpk-19 supersedes vpk-18 for reliance; vpk-18/vpk-07 remain continuity-only.
**v4.1-r1** repairs arman's V41 adversarial design review: vpk-20 recognizes BOTH
never-overwrite refusal layers and machine-evidences race-window entry — an
atomic-layer loser refusal is required for D-D race credit; a precheck-layer
refusal exits INCONCLUSIVE (no-overwrite held, race untested). vpk-19 harvest is
typed (server log + launcher attestation + emitted artifact classes required);
vpk-21 db witness carries a 5s watchdog; vpk-20 spawns under a scrubbed env.

## Transport contract (binding, from d0a19086 §4)

1. Execute each probe file **verbatim**: `node <probe>.mjs` with the env contract it declares.
2. Record per probe: exact command, raw stdout, raw stderr, exit code, wall-clock ms,
   `uname -a`, `node --version`, and the sha256 of the probe file executed.
3. Return bundles **unmodified**. Transports select/filter/truncate nothing.
4. Any disagreement between transports on any probe output is automatic escalation evidence.

## Environment contract

Two probe classes:

- **F-class (fixture/static)** — self-contained: the probe creates its own fixture git repos,
  journals, and artifacts under a temp dir. Requires only `node` ≥ 18 and `git` on PATH
  (probes pin git explicitly where the measurement demands it). Runnable on any host,
  including Windows — but the CERTIFYING execution is the Linux transport.
- **L-class (live)** — requires a prepared disposable pin checkout:
  - `VPK_PIN` — REQUIRED, full 40-hex ratified pin `4d5fb191232258b5ee9a7cea54bb2a2f4ef45810`.
    v3 probes carry NO pin default: unset/invalid `VPK_PIN` refuses (exit 2).
    Before ANY L-class execution the transport MUST machine-verify
    `git -C "$VPK_REPO" rev-parse HEAD` equals `VPK_PIN` (target-correctness atom,
    CTO T2/T3) and record the measured hex in the transcript.
  - `VPK_REPO` — absolute path to a checkout of the product repo at `VPK_PIN`,
    with `node_modules` installed, `.next/BUILD_ID` present (production build), and the
    harness supplemented EXACTLY as run-2 will: copy the canonical-LF blobs of
    `emit-environment-attestation.mjs`, `freeze-server-launcher.mjs`, `freeze-journal.mjs`
    (and checklist/controls as needed) into `VPK_REPO/lane-evidence/atlas/uat-execution/harness/`
    — the probe pack's `bytesUnderTest` hashes define the required bytes; verify with
    `git show <canon>:<path> > <dest>` extraction, never working-tree copies (CRLF).
    VPK_REPO must be DISPOSABLE — vpk-11 mutates it transiently (residue/.env files)
    and restores each case; never point it at the run-2 checkout.
  - `VPK_GIT`, `VPK_SS`, `VPK_GETCONF` — absolute paths to explicit executables
    (posix; on win32 transports L-class reports INCONCLUSIVE — Windows output is
    non-certifying per `f464c08c` anyway).
  - `VPK_PORT` — first port for live probes (default 41100; each probe uses
    consecutive ports and refuses on conflict).
  - `VPK_ARTIFACT_DIR` — REQUIRED durable published path for live-positive
    artifacts (launcher.json/attestation.json/server.log copies). Ephemeral /tmp
    alone is insufficient (CTO R4/S3).
  - `VPK_RUN2_<KEY>` — optional per-key overrides for the six run-2 `--set-env`
    values (APP_ENV, DATABASE_URL, DATABASE_URL_ANONYMOUS, DATABASE_URL_CONTRACTOR,
    DATABASE_URL_MANAGEMENT, AUTH_SECRET). Defaults are embedded synthetic
    dev-only constants — never real credentials; controlled keys
    (DATABASE_URL_SYSTEM, MIGRATION_DATABASE_URL) are launcher-refused and must
    never be supplied.

## Execution order

1. `vpk-01-byte-identity.mjs` — asserts every bytesUnderTest canon-blob sha256 matches the
   transport's checkout AND every probeFiles entry sha256 matches the executed file. Any
   mismatch: STOP, report INCONCLUSIVE-ENVIRONMENT, do not proceed.
2. F-class probes in filename order: `vpk-02` … `vpk-07`, `vpk-12`.
3. L-class probes in filename order: `vpk-17` first (harness byte-binding gate — MUST
   pass before any live measurement is trusted), then `vpk-19` (control floor,
   durable — requires a verified-clean VPK_REPO root AND VPK_ARTIFACT_DIR; run it
   BEFORE the residue-mutating refusal probes or rely on their restore), then
   `vpk-13`, `vpk-14`, `vpk-15`,
   then live positives `vpk-10` and `vpk-16` (vpk-16 is the value-decisive set —
   run-2 env shape, readiness-200, real negative-probe schema, independent negative
   corroboration), `vpk-20` (atomic race — same live env contract), `vpk-21`
   (env provenance witness — F-class, run anytime), then `vpk-11` refusals,
   then `vpk-07`/`vpk-18` last (continuity only — NON-CERTIFYING per v4).
   Skip unmet env with explicit INCONCLUSIVE — never fake.
4. Set `VPK_ARTIFACT_DIR` to a durable published path — every live positive copies
   its decisive artifacts there; ephemeral /tmp alone is insufficient (CTO R4/S3).
5. Return all raw outputs.

## Honesty rules for transports

- Exit code 0 = all probes in file PASS; 1 = at least one FAIL; 2 = INCONCLUSIVE (env unmet).
- A probe that cannot mechanically execute reports INCONCLUSIVE with the unmet contract named.
  INCONCLUSIVE is never PASS and never FAIL — it is reported verbatim for analyst adjudication.
- No probe writes outside its own temp dir except the declared `VPK_*` artifact paths.
