# Tip verification — 2a99a52 (range 01f429a..2a99a52)

Lane: rob (verification). Date: 2026-12-16. Worktree: _wt-3eb12f9 @ 2a99a52.

## Verdict: CLEAN — Gate-C 0 violations, ready=true; ROB I-3 closed upstream

## Results

- **Gate-C scan**: 0 violations, byte_identical, ready=true, 385 files,
  registry 336, controls pass, payload
  `c1e9213165a1833d6cae7490cb5e2188b454ed40b821038928f9d45be157746e`.
- **tsc**: PASS.
- **Specs**: 69/69 across changed files — incl. new
  equipment-assignment-concurrency (live-DB race proofs) and
  auth-cut-conformance. performance-pipeline needed a perf-fleet reseed
  (stale-seed env issue: `a35300a` added settlement-lineage to seed after
  my DB was built; reseeded → 1352 fixture lines → spec green).

## ROB I-3 closed — and my audit assumption corrected

`34c6de5` assignEquipmentAction hardening verified line-by-line:
- Atomic precondition: `insert..select..where exists(contractor active)
  and exists(unit='available')` — zero rows on any precondition failure,
  no orphan assignment.
- Conditional flip: `update..where status='available'` + `rowCount!==1 →
  throw` → whole txn (insert+flip+audit) rolls back on concurrent
  availability transition → `assignment-conflict` redirect. No split state.
- Rejection diagnosis distinguishes contractor-ineligible vs
  equipment-not-available with operator messages.
- Race window analysis: READ COMMITTED statement-level visibility means a
  racer committing between exists-check and flip → rowCount=0 → throw →
  clean rollback; racer committing after flip → 0003 exclusion constraint
  serializes the overlap. Both orders covered.
- **Correction to my audit**: Arsen proved 0003's
  `no_overlapping_equipment_assignments` gist exclusion constraint was the
  real DB backstop all along (dirty-conflict wait on interleaved txns —
  empirically demonstrated); my finding's "no DB-enforced invariant"
  assumption was wrong, the residual was application-side conditionality.
  Verification lane updates on evidence: I-3 closed, richer mechanism.

## RBAC doctrine arc — final state consistent

widen (`27382ea`, 3 tables) → align (`1a0b4e3`) → f08ffd3 narrowed
conformance sanctioned set → df3153d narrowed migration → Noe escalation
→ CTO `2bd74ca` adjudicates widening stands → `5a31b94` restores:
0230 = byte-identical 3-policy file I applied+verified at 01f429a (hash
`a5d55a48` unchanged — my live verification carries), sanctioned-read
check uses all 3 ManagementReferenceTables. Registry ≡ migration ≡
harness. `f08ffd3` revert correct.

## Other

- `2a99a52`: org-scoped invitation uniqueness index pinned (0238 regression).
- `9d4d51a` conformance+seed reanchors, `a35300a` settlement lineage seed —
  mechanical/correct.
- `a35300a` seed math: fixture statements carry per-line detail with
  freight-control + line-math mismatch counters pinned to 0.

## Open ledger

1. Q3 export-allowlist regex gap.
2. carve-out gap: 3 uncarved test-read docs.
3. scrub-scan perf; gzip-scrub advisory.
4. env-wall-clock margins.
