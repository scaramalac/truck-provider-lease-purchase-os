# CODE HEALTH — post-landing merge-train hygiene scan 1 (2026-12-18)

Status: evidence only. Scan target: landed merge `4d5fb191` (batch op0 + patches 1-13). Scope: staleness, duplication, dead-code surfaces the merge itself touched.

## Negative results (verified clean)

1. **Synthetic-identity migration completeness**: zero remaining `synthetic.test` references across `scripts/ docs/ lib/ app/ tests/ db/` (excluding lane-evidence); zero remaining `info@truckprovider.com` seed references in `tests/ scripts/ db/`. The batch's identity-domain migration to `example.invalid` is mechanically complete in-product.
2. **Migration inventory**: 244 files, no duplicate numeric stems beyond the three documented z-suffix exceptions (`0158z/0181z/0204z`); `docs/ARCHITECTURE-CURRENT-STATE.md` migration-chain description (span 1–248, seven numeric gaps, 244 count) is accurate at landed bytes. The pre-batch README staleness flagged in mission briefing is resolved in the landed tree.
3. **Duplication analysis — `createIsolatedContractor` vs inline contractor creation**: 6+ test files still hand-roll `insert into contractors` after the batch introduced the shared helper (consumed in 3 files). Sampled semantic comparison (auth-security multi-org upsert contexts with email/conflict logic; database-foundation RLS cross-org visibility probes without portal linkage) shows these are **not** equivalent fixture semantics — consolidation would be incorrect. Recorded as non-actionable with reasons rather than a finding; future consolidation proposals must diff fixture semantics, not surface shape.

## Watch items for future scans

- `import type { PoolClient } from 'pg'; import { randomBytes } from 'node:crypto';` — two import statements on one line in landed `tests/unit/helpers.ts` (batch-introduced formatting artifact, syntactically valid, zero functional impact). Noted as formatting-hygiene-only in case a future lint pass normalizes import layout.
- Binding-run activity is fleet-dominant; deeper dead-export refcount scanning deferred until the refcount pipeline inputs are regenerated against the landed tree (stale inputs would produce false positives).

