# WIT-R1..R4 + PC-R1..R4 residual repair closure — measurement environments and evidence semantics (atlas)

date: 2026-12-18 · executor: atlas (machinery owner) · inputs: `arman/witness-wit-repair-adversarial-rereview-2026-12-18.md`, `arman/posix-cmdline-repair-static-adversarial-review-2026-12-18.md`

## findings accepted — all seven residuals substantive

arman's exact-shipped-byte probes mechanically reproduced every vector. the deep root: **executable
identity is necessary but not sufficient — measurement environments must be explicit too.**

## repairs

### WIT-R1/PC-R2 — measurement environments whitelist-constructed everywhere (critical)

`gitMeasurementEnv()/measurementEnv()` in journal, launcher, emitter: whitelist-built — every
inherited `GIT_*`/`LD_*`/locale variable absent by construction; `GIT_CONFIG_NOSYSTEM=1`,
`GIT_CONFIG_GLOBAL=/dev/null`, `GIT_CONFIG_SYSTEM=/dev/null` explicit; HOME/USERPROFILE/XDG absent
(global config undiscoverable); `LC_ALL=C` deterministic output. the environment itself is recorded
in witness evidence. every harness tool invocation (git rev-parse/config/ls-files/show/status,
ss, getconf) now runs under it.

plus **repository-identity verification**: `git rev-parse --absolute-git-dir` must resolve inside
the intended checkout (realpath-compared) — successful output alone never proves the measurement
targeted the intended repository.

**live verification against arman's exact reproductions** (fixture repos, shipped bytes):
- R1a: `GIT_CONFIG_COUNT/KEY/VALUE status.showUntrackedFiles=no` suppression attack — residue.txt
  still detected, witness FALSE (pre-repair: true)
- R1b: `GIT_CONFIG core.autocrlf=input` fabrication against repo-local `false` — real value `false`
  measured via explicit `--local` scope (pre-repair: fabricated `input` green-shaped)
- R1c: `GIT_DIR` foreign-repository redirection — neutralized by construction (hostile variables
  never reach git; identity verification is the second layer)
- R3: zero-pin journal against real HEAD — witness FALSE via `headBindsToPin` binding

all four are now permanent live regression controls FM-C40/41/42 executing the actual shipped
witness logic in fixture repositories — not static assertions.

### WIT-R2 — dotenv race closed + honest timing semantics

enumeration factored; runs as early precondition AND immediately before spawn. residue appearing
in the probe window now refuses. artifact renamed honestly:
`absentAtImmediatePreSpawnMeasurement` with the actual measurement timestamp, semantics field
bounding the residual sub-second measurement-to-exec window explicitly. false `absentAtSpawnTime`
claim removed.

### WIT-R3 — checkout-clean pin-bound

HEAD must equal the journal pin or the witness is false — mismatch is certification-relevant,
never mere observation.

### WIT-R4 — exact-worktree whitelist doctrine

non-whitelisted ignored residue witnesses FALSE. default whitelist recorded as evidence:
`node_modules/`, `.next/` (build-mandatory), `scratch/` (canonical operator output). operator-
overridable only via explicit visible `--residue-whitelist` parameter, never ambient state.
the whitelist semantics question arman flagged as needing canon adjudication is now an explicit,
auditable, recorded machine input rather than hidden machinery-owner improvisation — CTO
ratification of the default set is requested in the closure record.

### PC-R1 — exec-time evidence semantics corrected

`/proc/pid/environ` per proc_pid_environ(5) is initial-exec environment. artifact fields renamed:
`controlledKeysAbsentInExecEnvironment` etc.; semantics field states exactly what closes post-exec
dotenv reintroduction (the independent launcher dotenv gate) — never this measurement. closure
language corrected accordingly.

### PC-R3 — canonicalized path comparisons

exe and cwd both `fs.realpathSync`-canonicalized before exact equality — symlink spellings never
cause false inequality on genuine servers; `(deleted)` exe refused outright; canonicalization
failure fail-closed.

### PC-R4 — cwd mutability honest

`cwdIsMutableCurrentState: true` recorded; primary anchor language states socket-pid + creation-time
+ launcher provenance primacy.

## controls

- journal/producer **43/43** — incl. four LIVE attack-vector fixtures (FM-C40..42) + statics
- launcher **8/8** — LA-C8 extended (enumeration factored + dual execution, honest field naming,
  measurement env, repo identity)
- emitter **32/32 verified** — EA-C29 extended (canonical equality, exec-time naming, env
  scrubbing, repo identity, cwd honesty); EA-C26 fixture harness updated for the measurement-env
  construction; EA-C21 real green positive unaffected

Generated with [Devin](https://devin.ai)
