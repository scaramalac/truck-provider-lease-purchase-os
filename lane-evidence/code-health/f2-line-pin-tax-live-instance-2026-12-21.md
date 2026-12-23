# F2 line-pin tax — first quantified post-certification instance (code-health, 2026-12-21)

## The instance
Commit `3ce140d38` (train-2 wave): `repair(inventory-ratchet): discharge line-shifted approved
audit fallbacks — x-request-id threading shifted sites +1 line`.

The approved audit-fallback registry in `tests/unit/request-system-credential-inventory.test.ts`
pins entries as `[file, line, lane, action]` tuples. The x-request-id threading landing (`914b30b4`,
element-1 discharge, fully verified) inserted one line above two pinned sites — zero semantic
change at either site — and the pins broke purely because **position is part of identity**.
Cost: one dedicated repair commit, one review cycle, one merge-train slot — for a zero-content delta.

## Why this is the F2 doctrine exactly
F2 (position-coupling): measurement identity bound to line numbers rather than semantic identity.
The certification-era taxonomy predicted recurrence wherever pins bind position. This is the first
post-certification occurrence with cost measured in the open — arman's line-pin brittleness note
on the train-2 review was the same observation one cycle earlier.

## Recurrence arithmetic (the scan-hardening case)
Every insertion above any pinned site in any file carrying line-pinned registry entries forces a
re-pin commit. The registry currently pins ~30+ entries across route/action files — precisely the
files the merge train touches most. Under an active consolidation-era merge train, the expected
re-pin cadence is several commits per week, each consuming review bandwidth for zero information.
The tax scales with train velocity — rigor machinery taxing the very throughput it protects.

## Hardening direction (queue item, pre-staged not implemented)
Semantic-identity pinning: replace `[file, line, lane, action]` with `[file, enclosing-construct-identity, lane, action]`
where construct identity is the nearest stable semantic anchor — exported function name + callee
expression shape, or a normalized AST path hash of the audit-call site. Line number demoted to
informational (drift-detection hint) rather than identity-bearing. The parameter-matrix machinery
already implements the exact pattern: `approvedCallSites` carry `enclosingFunction` and the scan
recomputes positions — the migration path is to extend that proven pattern to the inventory-ratchet
registry. Positive-control shape already exists in the matrix test suite (line-shift insertion
above a pinned call site must NOT violate; semantic change at the site MUST).

## Sequencing
Slots into the scan-hardening implementation queue behind consumption-closure and CR normalization.
Pre-registration note: the migration is behavior-preserving by construction if the first landing
carries both pin forms in parallel with a mechanical cross-check (line-derived vs semantic-derived
identity must agree exactly at migration commit) — the dual-pin transition pattern.
