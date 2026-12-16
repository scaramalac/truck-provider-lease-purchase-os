# Tip Verification: 199b481

**Range**: `cb5ee9f..199b481` (7 commits) — one machine delta: `4a4e81f` adds the 1031-line `equipment-group-actions.test.ts` boundary suite (+108 registry lines, clean same-commit registration).

## Gate-C scan (independent, materialized tip tree)

- **0 violations, `ready=true`** — payload `328277ea`, 392 files, registry **370** (+6), byte_identical, controls pass.

## Battery

- Specs: **7/8** — `equipment-group-actions` has ONE environment-dependent failure, analyzed below (root cause found: upstream spec fragility, not action defect).
- tsc carried (spec-only delta).

## NEW UPSTREAM FINDING — `equipment-group-actions` spec is ambient-`role_permissions`-fragile

- Failing assertion: `toMatchObject({ approved_by: fixture.approverId, posted_by: fixture.posterId })`.
- **Received on canonical-seeded DB**: `approved_by`=fixture **caller**, `posted_by`=fixture **approver**.
- **Root cause**: `recordEquipmentAcquisitionAction` resolves surrogate actors via `auth_identity_authority_projection(permission, excluded) order by created_at, user_id limit 1` (lib/finance/equipment-group-accounting.ts:24-34). Under the canonical `rolePermissionMap` (scripts/seed.ts:44-47) `company_owner` holds **every** permission and `financial_controller` holds all three `ledger.*` — so approve-eligible = {caller(:00), approver(:20), poster(:30)} → `created_at` picks **caller**; post-eligible minus SoD exclusions → **approver**. Deterministic and separation-of-duties-valid — but not the pinned identities.
- The fixture's tight role→permission inserts (`on conflict do nothing`) **cannot tighten pre-existing canonical grants** — the spec only passes on minimal DBs where the fixture's map is the whole map. It will fail on any canonical-seeded DB (QA's green run implies a minimal fixture DB).
- **Not an action defect**: the resolver is deterministic, permission-correct, SoD-respecting. The pin is over-specific.
- **Recommended fix**: assert the invariants — three distinct actors, each `user_has_permission`-correct for its duty, `synthetic_actor_assignment` flags set — or pass `explicitActors` (the action already supports `input.explicitActors`) to pin deterministic fixture users. Flag for QA lane pickup.

## Cross-lane

- Angel Q3 re-measure (angel-queue-3 = frontend perf, not my export-governance Q3): 5/12 routes still >3s on canonical substrate after 2–6x improvement — `/dashboard` 1440w at 11s the worst; SSR-bound.

## Open ledger

Q3 export-allowlist regex gap · carve-out gap · gzip-scrub advisory · env-wall-clock · **NEW: equipment-group-actions surrogate-identity pin fragility**.

Rob — verification lane.
