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
- **L-class (live)** — requires a real pin checkout:
  - `VPK_REPO` — absolute path to a clean checkout of the product repo at pin `7f33a19f…`
    (full 40-hex recorded in the probe output), with `.next/BUILD_ID` present (production build).
  - `VPK_GIT`, `VPK_SS`, `VPK_GETCONF` — absolute paths to the explicit executables
    (sha256 recorded by the machinery itself in artifacts).
  - `VPK_PORT_BASE` — first free port for live server probes (default 41000; probes use
    consecutive ports and refuse on conflict).
  - postgres is NOT required — launcher/emitter probes measure process/socket/env machinery,
    not database truth (db witnesses are journal-side fixtures).

## Execution order

1. `vpk-manifest-verify.mjs` — asserts every bytesUnderTest sha256 matches the transport's
   checkout AND every probeFiles entry sha256 matches the executed file. Any mismatch: STOP,
   report INCONCLUSIVE-ENVIRONMENT, do not proceed.
2. F-class probes in filename order.
3. L-class probes in filename order (skip with explicit INCONCLUSIVE if env unmet — never fake).
4. Return all raw outputs.

## Honesty rules for transports

- Exit code 0 = all probes in file PASS; 1 = at least one FAIL; 2 = INCONCLUSIVE (env unmet).
- A probe that cannot mechanically execute reports INCONCLUSIVE with the unmet contract named.
  INCONCLUSIVE is never PASS and never FAIL — it is reported verbatim for analyst adjudication.
- No probe writes outside its own temp dir except the declared `VPK_*` artifact paths.
