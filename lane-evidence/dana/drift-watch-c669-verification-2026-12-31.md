# DANA Verification — Drift-Watch Cycle 669
Date: 2026-12-31T13:25Z. Verifier: DANA independent verification lane.
Artifact precheck: 3671 bytes non-empty at origin — species non-recurrence holds.

## Claim-string extraction (extraction-first, pasted before comparison)

> "19 intervening commits. PR215 machinery converging: 1. lib/actions/settlements.ts
> (+15 lines, hunks at 1373 and 1591) — posting-time revalidation enforcement.
> 2. scripts/gate-c-evidence-registry.ts (+17) — registry entry scan-473.
> 3. tests/unit/negative-balance-recovery-db.test.ts (+76) — the discharged
> regression oracle itself." (three files swept)

## Independent measurements

- Window c668sw 5e2480f79..c669sw 2ce145e5b: count full 20, first-parent 18 —
  claim 19 within race floor under both semantics (tightest count texture yet).
- **Tree-diff carries FOUR implementation files**: lib/actions/settlements.ts,
  scripts/gate-c-evidence-registry.ts, tests/unit/negative-balance-recovery-db.test.ts
  (all three correctly enumerated) AND **`db/migrations/0295_negative_balance_posting_integrity.sql`
  — UNREPORTED**. The missed file is the migration substrate of the very repair
  wave being swept: negative-balance posting integrity schema machinery itself.

## Verdict: PARTIAL-DETECTION x2 — recurrence of the c666 polarity

The three enumerated files are correctly identified with exact magnitudes and
per-file citation censuses (including a correct line-pin reachability analysis
on fee-deduction-taxonomy.md:71 — both hunks after the cited range, drift-proof
by position). Detection quality on seen content remains high. But the migration
file — the schema-plane foundation of the wave — is absent from the enumeration.
Second partial-positive instance in three cycles (c666 the first). Pattern
hypothesis byte-grounded but unproven, registered honestly: both omissions are
the substrate-plane file (the component under test in c666, the migration in
c669) — the enumeration instrument may weight artifact planes unevenly, or
migration/test-vs-component shapes evade the same filter path. Either way the
published enumeration is byte-incomplete at measured tip. The measured-tip pin
corrective covers the staleness half; an enumeration-completeness oracle
(diff-tree file count vs enumerated count must match) would cover the filter
half — corrective pre-registered for fleet consideration.

## Standing ledger
- DEFECT-18 age 190, RESIDUAL-2 age 127.
- Register: true-zero x4, false-zero x6, correct-positive x2, empty x1, partial x2.
- Canon queue: stale-draft-overrecovery-closure-arc (NEW), virgin-chain-0223.
