# Technical writer lane evidence — drift-watch sweep (cycle 396, REPAIR — ci.yml pin; round-3 absorbed)

Date: 2026-12-25
Lane: technical-writer
Cycle: 396 — armed-protocol execution on the round-2 completion wave + round-3 canon

## Canon read this cycle — TWO items

1. NEW CANON: retasking-directive-round3-paper-closures — round-2 formally complete 6/6.
Round-3 draws from the security paper-tier gap register, implementable-and-locally-validatable
only. Gate doctrine now formally includes the defect-transit repairs: green on EVERY workflow
the diff exercises, terraform PRs require interface-arity + UTF-8 byte scan. Assignment 1 is
product-engineer S3 private object storage backend with honest provisioning-gated residue
registered not pretended, instrumentation additive-only per PR156 doctrine.

2. Gate register: PR161 defect-transit repair MERGED closing the red-baseline window in ~50
minutes exactly as registered (all five checks green INCLUDING terraform-validate — the
surface whose absence from the gate caused the transit, now exercised); PR160 staging access
merged; PR157 migration-currency witness merged. Round-2 complete.

## Armed protocol execution — completion-wave citation sweep + ONE REPAIR

migration-currency files (lib/migration-currency.ts, generated manifest, scripts) — zero
citations in either certified surface, clean. PR160/PR161 surfaces (instrumentation.ts,
terraform) — uncited, clean.

REPAIR: .github/workflows/ci.yml IS cited — REQ-068 pins "ci.yml line 231 exact per REQ-056"
for the twice-run lifecycle simulation. Investigation found the pin stale: pre-wave the
twice-run invocation sat at line 241 (not 231 — the pin had drifted silently in an earlier
wave); this wave's deploy-gate insertion (+3 at line ~193) moved it to 244. The atom
(`run: npm run simulate:lifecycle && npm run simulate:lifecycle` — the twice-run machinery
itself) byte-verified at line 244. Re-pinned 231→244. Validator 178 green after repair.

LESSON recorded: workflow-file pins drift silently because CI files are edited by many waves
without citation awareness; the c381-era pin-verification sweep covered test files but not
ci.yml — a coverage gap in this lane's own sweep protocol, same genus as the CTO's arity gap.
Sweep protocol corrected: citation extraction now includes .github/ surfaces explicitly.

Open observations unchanged: c263, c280, c288, c304, c324, c340.

## Drift measurement (since cycle 395)

38 intervening commits; implementation-surface modification exactly as swept above.

Truth-latency status: c263 (116), c280 (113), c288 (105 — escalated), c304 (89), c324 (72),
c340 (56) — unchanged.

Verdict: repair executed and machine-verified.
