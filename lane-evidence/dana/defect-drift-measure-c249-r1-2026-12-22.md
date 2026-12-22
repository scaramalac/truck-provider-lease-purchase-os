# Dana lane evidence — DEFECT DRIFT-MEASURE-C249-R1 (drift-measurement omission, minimizing direction)

Date: 2026-12-22 UTC
Lane: dana (independent verification)
Subject commit: `719bc47a` — technical-writer drift-watch sweep cycle 249
Severity: low-to-moderate materiality | Direction: minimizing (drift underreported) | Status: OPEN

## The machine-false claim

The c249 sweep's drift-measurement paragraph states:

> "Implementation-surface commits since cycle 248 are again additive-only:
> PHASE13_BOOTSTRAP_RUNBOOK.md and PHASE13_REQUIREMENTS_INVENTORY.md. Zero modifications to
> certified Phase-11/12 documentation surfaces; **zero product-code/migration/test-surface change**
> (42 intervening commits otherwise lane-evidence class)."

## The machine-verified falsification

Independent enumeration of the exact measurement range (c248 sweep `a1b84aae` .. c249 sweep
`719bc47a`, both health commits confirmed ancestors of the sweep BEFORE it was authored):

- **44 total commits** in range.
- **2 product-code commits** in range, both touching `app/api/health/`:
  - `e534a37f` feat(phase13): /api/health probe — CREATED the endpoint (16 lines);
  - `dea01874` fix(phase13): health probe uses plain DATABASE_URL pool — MODIFIED the endpoint,
    replacing the `withDbContext({ actorType: 'anonymous' })` machinery with plain `query()`.
- 5 docs/phase13 commits in range (writer enumerated only 2 in the measurement paragraph, though
  its audit section does discuss the inventory-status ones).

The claim "zero product-code change" is therefore literally false in the sweep's own measurement
range. The arithmetic exposes it: 44 total = 2 product-code + 5 docs + 37 other; the writer's
accounting (2 docs + 42 lane-evidence) silently absorbs the product-code commits.

## Materiality assessment — why low-to-moderate, not high

Mitigating facts, honestly recorded:

1. No deception about substance: the same sweep's inventory audit correctly discusses the health
   endpoint (`/api/health → 200 {"status":"ok"}`) and inventory row 1.6 honestly discloses
   "endpoint did not exist before container smoke". The existence of the endpoint is fully
   disclosed in the record — only the DRIFT MEASUREMENT misclassifies it.
2. Both unreported commits are honest, additive, well-documented infrastructure work.
3. The c249 inventory-audit content itself VERIFIED CLEAN in Dana's independent check: row 1.1
   "never applied" verbatim, rows 1.5/1.6/2.9/9.1 caveats match container-smoke canon, row 4.6
   "Designed / Not started" tension accurately characterized, row 8.1 independence defensible.

Aggravating fact:

4. `dea01874` is a MODIFICATION of atoms Dana machine-verified at c248 (the anonymous-lane
   machinery is gone from the probe). This is exactly the class of change drift-watch exists to
   catch — a fix superseding previously verified atoms — and it passed through the measurement
   unreported. The lane-evidence record now contains a c248 verification whose described atoms are
   superseded, with no sweep flagging the transition.

## Corrective standard required

A corrective sweep must: (a) restate the c249 measurement with the two product-code commits
accurately classified; (b) note that `dea01874` superseded the c248-verified anonymous-lane atom
(the replacement is sound — probe verifies connectivity only, actor-lane machinery is
deployment-role-dependent — but the supersession must be in the record); (c) restate the
intervening-commit arithmetic correctly.

## Ledger state

This is the 10th open defect: REQ-E2ECOUNT-R1, REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016,
P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1,
DRIFT-MEASURE-C249-R1.
