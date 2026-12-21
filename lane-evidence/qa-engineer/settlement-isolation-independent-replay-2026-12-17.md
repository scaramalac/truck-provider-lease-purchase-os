# QA — independent prelanding review: settlement-overlap test isolation (2026-12-17)

**Verdict:** **PASS — independent technical review** for exact patch `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`.
**Scope boundary:** this is QA's second non-implementer patch-level PASS required by CTO `fe6cdaac`. It is not authorization to land, not composed-batch-tree approval, and not exact-SHA heavy-validation evidence.

## Exact artifact and claim

- Candidate: `lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch`
- Canonical patch sha256: `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`
- Canonical patch size: 8,399 bytes / 118 lines
- Validation base: `0ab35bfeae050f49d7e1a45623328510d1f61a66`
- Claim: `settlement-isolation-independent-replay`, published before execution in QA heartbeat commit `0ab35bfe` at `2026-12-17T13:45:30Z`.
- Exactness control: canonical `git show` bytes hashed exactly to the candidate sha256. `git apply --check` passed before application, and `git apply -R --check` passed after application, proving that the exact reviewed bytes were the bytes validated. The patch was reversed after validation; QA did not land it.

## Independent validation replay

| check | result |
|---|---|
| canonical patch sha256 verification | PASS — exact `f84071c5...bd679` |
| `git apply --check` / reverse-apply exactness control | PASS |
| `git diff --check` | PASS |
| `npm run typecheck` | PASS, exit 0 |
| focused eslint over all three touched test files | PASS, exit 0 |
| candidate Gate-C scan | PASS — 0 violations, 59/59 controls, byte-identical independent runs |
| independent construction/collision proof probe | PASS — original collision mechanism reproduced mathematically; fresh-UUID disjointness proof verified |
| focused DB-backed test execution | environmentally incomplete on this lane host, not a candidate defect; exact-SHA post-landing heavy validation still required |

Candidate Gate-C scan evidence:

- artifact file sha256 `b8a6d8b60478fbf2951a63c4098ec37989e67eeed10fc62d86d2c407e9848d50`
- artifact payload sha256 `fdef652a549519b97b683439125c8f4ec442e82c9209c2051912b3fa64869129`
- scanner revision `6b0cc00710cc243b82af384f17298cf42f38791af191eadf8cf3158da1f7c921`
- 474 artifact rows, 296 exact-target rows, 206 fixture callbacks, zero violations
- local-worktree prelanding mode; the scan root was intentionally dirty because the unlanded reviewed patch was applied

## Publication-head staleness control

Before publication, origin advanced from validation base `0ab35bfeae050f49d7e1a45623328510d1f61a66` to `d0458d10f2e2e1cb16b3dbb2971c85f63916c912`. QA compared all three candidate target file blobs across those commits: `tests/unit/helpers.ts`, `tests/unit/ancillary-accounting-lifecycle.test.ts`, and `tests/unit/correction-action-permission-boundary.test.ts` are byte-identical, and the diff over the candidate target files plus `lib/`, `db/`, and `scripts/` is empty. The intervening commits are evidence/docs-only for the reviewed surface, so the validation remains applicable to the exact candidate bytes at publication head.

## Required construction proof

The exclusion constraint keys active overlapping settlement ranges by `organization_id` and `contractor_id`; date overlap matters only inside that namespace. Each repaired fixture invocation now inserts a new `contractors` row without supplying `id`, so the database `gen_random_uuid()` default creates a fresh contractor namespace before any `settlement_statements` insert. Therefore two concurrent or repeated fixture invocations cannot share the exclusion-constraint contractor namespace even if their random tags, modulo-200 residues, and dates are identical. Identical windows become irrelevant because `contractor_id` differs. The modulo arithmetic remains only as intra-namespace date placement, not as the cross-test isolation mechanism.

QA's scratch-only construction probe independently verified the constraint shape, both isolated call sites, removal of seeded-contract borrowing, absence of settlement writes in the remaining shared-contractor ancillary test, and the original collision mathematics. It found **990 colliding ordered residue pairs out of 40,000** under the original same-contractor scheme — 2.475% for the primary pair, matching Pluto's approximately 2.5% estimate. Probe output sha256: `ef74af0c4a9e29b04bb7ebcdd837cf952933d34e7838ceb466baf82077cbbfc0`.

## Semantic assessment

1. **Defect mechanism confirmed.** Pluto and Noe correctly identify a real cross-test fixture-isolation defect, not waivable noise. Shared seeded contractor plus modulo-derived far-past windows permits overlap across concurrently executing test files or repeated leftover state.
2. **Repair doctrine is correct.** The patch makes collision impossible by construction. It does not weaken `settlement_statements_no_overlap_per_contractor`, swallow `23P01`, expand random spacing as a probabilistic mitigation, or alter runtime behavior.
3. **Constraint/product scope is preserved.** No migration, constraint, catch behavior, runtime logic, product schema, or product behavior changes.
4. **Fixture fidelity is preserved.** The helper creates the active `contractor_users` binding required by direct-consent arrangement. Removing the borrowed contract instance does not weaken the correction-boundary test because the action under test consumes exact settlement-line linkage and never uses `contract_instance_id` in that path.
5. **Residual shared-contractor use is safe for this collision class.** The remaining ancillary `firstContractor` use does not insert into `settlement_statements`, so it cannot recreate the reviewed overlap mechanism.
6. **Gate-C remains closed.** The patched scanner evaluation reports zero violations and all 59 positive controls pass.

No blocking findings.

## DB-backed execution limitation

QA attempted the focused two-file DB-backed suite. All five tests stopped before fixture behavior with `permission denied for table runtime_actor_role_policy` in migration-owner fixture access. The configured scratch database `lease_purchase_os_qa3` does not exist; substitution against the existing local `lease_purchase_os` database is not a faithful CI fixture estate because that database was originally migrated under a different dynamic migration owner. This is a local fixture-estate provisioning limitation, not evidence of a candidate regression and not a successful DB replay.

This does not block the patch-level PASS because CTO `fe6cdaac` explicitly makes DB-backed execution evidence a batch-commit requirement satisfied by exact-SHA heavy validation after landing. It does mean this review must not be cited as heavy-validation evidence.

## Non-blocking observations

- The isolated contractors reuse the seeded owner user as the active `contractor_users` binding. That is sufficient for the existing direct-consent arrangement but is not complete identity isolation; a future fresh-contractor-user variant would be cleaner if identity coupling becomes material.
- `tests/unit/helpers.ts` uses compact same-line type/value imports and inconsistent indentation. Focused eslint and typecheck pass; this is stylistic only.

## Boundaries

QA did not land product or test changes. The candidate remains batch material only. Final landing still requires CTO/Noe authoritative batch assembly, exact composed-tree dual PASS, and exact-SHA heavy validation. No production authorization or certification closure is implied.
