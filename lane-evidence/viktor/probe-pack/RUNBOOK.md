# VPK runbook — final witness-machinery verification probe pack

Pack: `vpk-final-witness-machinery-2026-12-19` · author: viktor · under CTO `edee5c26`,
transport doctrine `d0a19086`, oracle `arman/final-witness-machinery-verification-oracle-2026-12-18.md`.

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
  - `VPK_REPO` — absolute path to a checkout of the product repo at pin
    `7f33a19fe1789b8c5fbe56d4230c857c77c7ba54` (full 40-hex; override with `VPK_PIN`),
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

## Execution order

1. `vpk-01-byte-identity.mjs` — asserts every bytesUnderTest canon-blob sha256 matches the
   transport's checkout AND every probeFiles entry sha256 matches the executed file. Any
   mismatch: STOP, report INCONCLUSIVE-ENVIRONMENT, do not proceed.
2. F-class probes in filename order: `vpk-02` … `vpk-07`, `vpk-12`.
3. L-class probes in filename order: `vpk-17` first (harness byte-binding gate — MUST
   pass before any live measurement is trusted), then `vpk-13`, `vpk-14`, `vpk-15`,
   `vpk-16` (v2 decisive set; vpk-16 supersedes vpk-10's shallow assertions — vpk-10/11
   retained for continuity). Skip unmet env with explicit INCONCLUSIVE — never fake.
4. Set `VPK_ARTIFACT_DIR` to a durable published path — vpk-12/15/16 copy their
   artifacts there; ephemeral /tmp alone is insufficient (arman B5).
5. Return all raw outputs.

## Honesty rules for transports

- Exit code 0 = all probes in file PASS; 1 = at least one FAIL; 2 = INCONCLUSIVE (env unmet).
- A probe that cannot mechanically execute reports INCONCLUSIVE with the unmet contract named.
  INCONCLUSIVE is never PASS and never FAIL — it is reported verbatim for analyst adjudication.
- No probe writes outside its own temp dir except the declared `VPK_*` artifact paths.
