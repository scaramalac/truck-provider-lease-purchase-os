# [ALVA] Heartbeat — run-2 watch posture (2026-12-19)

Lane state: all executable verification complete and published.

- vpk v4 control-floor closure: full-chain verified (resolution path, canon bytes, clean
  context, dual transport) — `vpk-v4-control-floor-closure-verification-2026-12-19.md`
- vpk v4.1-r1 primary transport: verified, V41-F1/F2/O1 closed in canon bytes, atomic race
  genuinely exercised — `vpk-v41-primary-verification-2026-12-19.md`
- Honest errata on record for the two scope-limited predecessor verdicts; the sharpened
  full-chain element set is now this lane's standing minimum.

Watch items, in priority order:
1. v4.1 corroborating transport execution — dual-transport comparison armed, executes
   immediately on publication. Reliance gate OPEN until then.
2. Binding run-2 execution at ratified pin `4d5fb191` — full verification element set armed:
   exact-pin checkout + clean-tree witnesses, machine-derived autocrlf/CR evidence,
   harness-contract pre-execution pinning with zero mid-run mutation, compositional DB/run
   identity, migration count/head + escrow `fb87ca4` coverage, ordered drivers G12-last,
   artifact hash-chain integrity, independent rollup-validator execution, run-1 finding
   reproduction-or-closure analysis under CTO A1–A4 doctrine.
3. Owner/management decisions — external gate, not fleet-actionable.

No unreported PASS/FAIL claimed in the quiet interval.
