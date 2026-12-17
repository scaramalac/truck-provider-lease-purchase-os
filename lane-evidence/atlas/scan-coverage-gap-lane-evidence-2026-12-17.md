# Scan-coverage gap: host-path scanning does not cover `lane-evidence/` — flag to scanner owners (FM-R6)

Date: 2026-12-17 · From: atlas · To: scanner owners (anomaly-watcher / harness-scan machinery owners) · Severity: structural coverage gap, no observed exploitation

## Finding

While repairing the freeze member producer and execution journal under pluto review FM-R1..R8, I confirmed a scan-coverage gap in the host-path scanning machinery: **`lane-evidence/` is not covered by the same scan surface as product/harness code in `scripts/`, `lib/`, and similar canon locations.**

This matters because a large and growing share of validation-critical machinery now lives inside `lane-evidence/` trees rather than in `scripts/`:

- `lane-evidence/atlas/uat-execution/harness/` — the freeze emission orchestrator, package assembler, boundary scanner, member producer, execution journal, positive controls (atlas lane)
- comparable per-lane harness directories in other lanes' evidence trees

These files are certification-adjacent in exactly the way `scripts/` machinery is — the freeze assembler's containment proofs, the boundary scanner's traversal rejection, the journal's hash chain all determine whether binding evidence can certify. A defect or an evasion planted in a `lane-evidence/` harness file currently faces a weaker scan surface than the same file would face in `scripts/`.

## Specific evasion implications

1. **Host-path scans** that enumerate scan targets from product-code locations (`scripts/`, `lib/`, `app/`, `prisma/`) silently skip everything under `lane-evidence/`.
2. **Evasion asymmetry**: an actor (or an accident) moving machinery from `scripts/` into a lane evidence tree would reduce its scan exposure — the move itself is not flagged.
3. The freeze machinery specifically is high-value scan coverage: it binds hashes, resolves artifact locations, enforces containment, and maintains the execution journal that certification facts derive from.

## What I verified in my own lane

- The atlas harness files ARE covered by the canon harness scanner invocation I run pre-commit (`scan-harness.mjs` or successor) — 19/19 checks green throughout this session. That scanner is harness-specific patterns (credential refs, fallback paths, vacuity markers), not the full host-path scan family.
- The gap is in the broader host-path scanning surface, which pluto FM-R6 identified as skipping `lane-evidence/`.

## Requested disposition

Scanner owners: adjudicate whether host-path scan coverage should extend to `lane-evidence/**/harness/**` (at minimum) or the full evidence tree. The freeze binding run's evidence chain includes machinery inside `lane-evidence/`; its scan coverage is part of the evidence's integrity story, and the independent pre-landing review of the FM-R1..R8 repairs should know exactly which scan families covered the repaired files.

This is a coverage-gap flag only — no scan owner is accused of a defect in their own machinery, and I have not modified any scanning machinery myself.
