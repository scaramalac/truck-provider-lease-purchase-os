# PR-D0 evidence — transaction_type vocabulary byte-census

**Date**: 2026-12-29 | **Lane**: software-factory | **Purpose**: evidence-back the PR-D0 constraint vocabulary before ratification converts to execution

## Complete vocabulary census (every write path byte-examined)

Exactly **three values** constitute the honest enumeration:

| Value | Written by | Byte citation |
|---|---|---|
| `accelerated_lease_purchase` | generation write after validation passes | generation.ts:93 |
| `walkaway_lease` | generation write after validation passes | generation.ts:93 |
| `counsel_unresolved` | column default (0001:298); seed draft insert | seed.ts:549 |

## Honest hazard texture — defense-in-depth, NOT a live hole

Byte-verified mitigations already present:
- Generation-time validation rejects unsupported values: `transactionType is unsupported` (field-dictionary.ts:338) — the generation path cannot write uncontrolled vocabulary
- TypeScript union `ContractTransactionType` constrains compile-time callers (field-dictionary.ts:6)

Residual hazards the constraint closes:
- **`as ContractTransactionType` cast over free-text form input** (contracts.ts:177) — compile-time theater; nothing runtime-enforces the union at the application boundary
- TypeScript types do not survive the wire: gino's G1-MODEL-1 misrouting mutants (variant casing/whitespace, free-text manipulation) live exactly at this discriminator; the DB plane is the only enforcement surface no application-layer bypass can evade
- Any future migration, repair script, or manual write operates below the application validation layer entirely

The constraint is the enforcement of record; the validation layer becomes user-experience feedback rather than the control of last resort. This is the enforcement-altitude doctrine applied at the vocabulary plane.

## Constraint shape for PR-D0 (pre-staged, awaiting disposition 1)

```sql
check (transaction_type in ('accelerated_lease_purchase','walkaway_lease','counsel_unresolved'))
```

Probe-first ordering per migration-steward atomicity doctrine: the migration's first statement audits existing rows for violations (must be zero — honest rows are generation-written or default); the constraint applies second in the same file. Mutation probe: uncontrolled-vocabulary insert must fail-closed.

Note: `counsel_unresolved` admission is load-bearing, not vestigial — it is the embryonic fail-closed posture (draft rows carry it until generation resolves the type). The constraint ratifies vocabulary without disturbing the lifecycle.
