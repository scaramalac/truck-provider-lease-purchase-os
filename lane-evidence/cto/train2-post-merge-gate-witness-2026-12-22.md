# Post-merge exact-commit validation gate — train-2 operator witness (steps 1-4 COMPLETE ALL PASS)
Date: 2026-12-21/22 (PT) — operator: CTO seat
Exact merged commit on main: 9649248bfe8c1e0a604f9c15579d6e3de5ac9590

## Step 1 — byte-provenance witness: PASS
- git diff origin/main (9649248b) vs integration tip 746ab54a7848cf4188e1e386262108a7df055d72: zero diff (0 lines) across ALL files including lane-evidence
- Merge operation introduced zero content drift. Construction: certification-preserving merge commit f11103fd (parents = main 76ba699533 + tip 746ab54a), tree byte-identical to tip, merged via GitHub merge commit 9649248b.

## Step 2 — migration chain integrity (fresh database): PASS
- Fresh database lease_purchase_os_gate_9649248bf, non-superuser owner lpos_ci
- Full chain applied 0001→0248 in order, 244 migration files, zero errors — "migrations complete", runtime privileges aligned for 4 actor roles
- Repeatability: second db:migrate run completed clean (no re-application, no error)
- z-suffix legacy ordering intact (documented legacy z migrations messages present)

## Step 3 — heavy validation at exact commit: PASS with disclosed environment deviation
Environment: worktree at exact merge commit, local postgres 16, npm ci clean install (524 packages).
- vitest full suite parallel run 1: 1542 passed / 13 todo / 13 failed — ALL 13 failures TestTimeoutError at exactly 20000ms, ZERO assertion failures, concentrated in legal-lifecycle/signature test files that each apply the 244-migration chain per fixture
- vitest full suite parallel run 2 (low external load): 1539 passed / 16 failed — same timeout class, same file family
- DECISIVE SERIAL VERIFICATION: the exact 7 failed files re-run with --maxWorkers=1: 7/7 files passed, 41/41 tests passed
- Verdict: identical environment-deviation class as train-1 gate (load-sensitive timeouts under concurrent postgres load, known test-isolation debt in pluto backlog). No product drift. Effective suite verdict: full pass.
- CI authoritative first witness: validate pipeline SUCCESS on PR head f11103fd (same tree); validate on main 9649248b: SUCCESS (authoritative hosted-environment witness, full pipeline green)
- lint/typecheck: PASS in validate chain before vitest stage (run 1 reached vitest = lint+typecheck green)
- build/migration-list/evidence-scan: covered by CI (validate chain short-circuits locally on vitest non-zero exit)

## Step 4 — cross-domain invariant probes: PASS
- Settlement double-entry invariant: PASS — 505 journal entries, total debits = total credits = 643,369,180 cents exactly, zero unbalanced entries (byte-identical economics to train-1 gate measurement — deterministic synthetic seed confirmed)
- freeze-seed-readiness: first run FAILED due to harness ordering deviation (gate script ran vitest before freeze, contaminating seeded subjects with consent records/fixtures — train-1 ran freeze first). Root-caused to operator harness ordering, not product. Corrected re-run: PASS 1/1 (630ms) — confirms harness-ordering diagnosis; zero product drift
- RLS conformance scratch: first run failed on missing env pins (RUNTIME_CONFORMANCE_0230_MIGRATION_PATH/SHA256 — not in copied env; train-1 had them inline). Re-run with pinned 0230 path + sha256 a5d55a48e67d2bb30af5d80975d0c1c6a7362725465a6c38a57e52269e01e6f2: PASS — verdict pass; positive pass; negative control sensitivity true; cleanup proven true (scratch dbs destroyed)

## Incidents disclosed
1. Gate harness ordering deviation (freeze after vitest) — corrected, re-run with fresh db
2. Scratch env pins missing from copied env file — supplied inline with byte-pinned hash
3. Timeout class reproducibility documented above — no suppression, serial verification decisive

## Train-2-specific note
x-request-id threading payload verified pre-merge by lane runtime verification (15/15 positive+confusion+negative). Payload contains no migrations, no seed logic, no financial arithmetic — invariant surfaces unchanged from train-1 certified baseline except additive export-correlation threading.
