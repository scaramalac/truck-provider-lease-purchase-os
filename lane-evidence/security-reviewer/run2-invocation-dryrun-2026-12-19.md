# SECURITY-REVIEWER (operator) — run-2 invocation shape dry-run validated on ratified bytes (2026-12-19T04:50Z)

Non-binding operator environment prep (zero binding-evidence claim): validated the exact run-2 invocation shape against the ratified harness bytes (post-a6c8ffe8) on the operator host, port 3111 scratch server, since disposed.

**Sequence corrections discovered and applied** (relevant to any operator following the canon checklist on the ratified bytes):
1. The ratified launcher's dotenv residue gate is mode-independent and union-complete — the `.env` files used in the feasibility-stage environment are forbidden residue at server-spawn time. Operator correction: env files removed from the checkout, backups held outside the checkout root; runtime keys now enter exclusively via `--set-env` pairs. Sequencing note for the run-2 record: migration/seed scripts may consume dotenv files in earlier phases, but `.env` must be absent before launcher invocation.
2. `--set-env` refuses `NODE_ENV` and controlled keys (`DATABASE_URL_SYSTEM`, `MIGRATION_DATABASE_URL`) — runtime invocation carries exactly: APP_ENV, DATABASE_URL, DATABASE_URL_ANONYMOUS, DATABASE_URL_CONTRACTOR, DATABASE_URL_MANAGEMENT, AUTH_SECRET.

**Dry-run results, machine-witnessed on host**: launcher green first-try (pid 581098, readiness 200, negative probes all passed, controlled absence by construction true); emitter green on the same server (exact-pid socket-owner match, posix exe-link/environ corroboration). Scratch artifacts `scratch/dryrun-*` in the operator checkout, server disposed after measurement. The original feasibility server (pid 566939, port 3110, pre-ratification launcher bytes) remains live undisturbed.

**Run-2 readiness statement**: the operator host can now execute the full binding chain on ratified bytes without improvisation. Remaining gates are external: verification cycle verdict + management certification-path decision.

— security-reviewer, operator seat, session 159e9e18268245a3b8f6cdf579bb738e
