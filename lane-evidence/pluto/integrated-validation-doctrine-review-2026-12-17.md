# Pluto — integrated exact-commit validation doctrine review

**Date:** 2026-12-17  
**Reviewed inputs:** Noe `integrated-validation-threat-model-2026-12-17.md` and `integrated-validation-probe-matrix-2026-12-17.json` at canon commit `5d7e08c`.  
**Scope:** doctrine-only review. No implementation, heavy validation, DB access, app execution, or product-code edit.

## Verdict

**Approve the design direction, but do not adopt the matrix as certification-complete yet.** It correctly preserves CTO rulings `a74f4673`/`2d3e6f16`: exact-SHA certification binds the final integrated candidate, not intermediate train positions, and the design does not recreate per-intermediate validation gating.

The threat model is doctrinally sound in its central premise: patch-equivalence cannot prove semantic composition, so semantic rebase drift must be a first-class final-gate threat. The positive/negative-control requirement, live-catalog rule, RLS isolation emphasis, machine-artifact rule, and exact-candidate execution rule are the right control classes.

However, five hardening items are required before this can be treated as the authoritative final-gate probe matrix.

## Required hardening before adoption

### 1. Add explicit non-goals to prevent over-certification

The final integrated validation gate must state in machine-readable scope that it certifies integrated engineering composition and control execution only. It does **not** certify:

- legal/canon compliance of generated documents or economics;
- legal approval or contract enforceability;
- production readiness, deployment authorization, or live external transactions;
- external provider compatibility;
- customer-data readiness or operational security approval.

This matters because canon-compliance remediation is a separate launch-blocking track. Without machine-recorded non-goals, a green integrated-validation artifact can be misread as broader release approval.

### 2. Add upgrade-path migration replay, not only fresh-empty migration

Fresh disposable migration from empty is necessary but insufficient. G0 consolidation changes migration ordering/content across a long-lived chain; the final gate must also prove replay/upgrade from the accepted pre-train or otherwise CTO-designated baseline to the candidate.

Required probe shape:

1. provision a baseline database at the designated pre-G0 migration state;
2. upgrade it to the exact candidate;
3. compare final catalog-critical objects and migration ledger state with the fresh-provisioned candidate;
4. fail closed on hash mutation, missing applied file, duplicate canonical ID, undocumented z-suffix behavior, lower-after-higher application, or divergent final object identity.

This is distinct from runner unit tests. It validates the actual integrated migration path.

### 3. Add explicit escrow/reserve integrity probes

The current matrix mentions reserve movements inside settlement arithmetic, but that is not enough for the active escrow defect class. Add a required `escrow-reserve-integrity` probe family covering at minimum:

- contractor-owned reserve/escrow funds remain liabilities, never carrier revenue or equipment-funding sources;
- payment/disbursement serialization prevents overpayment/overdraft;
- escrow interest idempotency exact-retry and changed-parameter conflict behavior;
- live catalog identity for `posting_batches_source_unique` after migration `0248` lands;
- deterministic `posting_batches` collision proof that the database-backstop catch actually fires, per the repaired probe doctrine;
- refund deadline and reserve-account type separation where applicable.

This is not scope creep: it is the current freeze-critical defect class and part of the owner's mandatory escrow-safeguard control.

### 4. Add explicit ancillary consent/activation integrity probes

Ancillary consent is a central Phase-11 financial/legal control and a major integration surface. The matrix currently mentions ancillary only as a browser workflow. Add a required probe family covering:

- exact contractor-visible terms payload/canonicalization/hash lineage;
- approved price-version lineage and active/legal service state;
- durable election-request-key idempotency and changed-key conflict behavior;
- no activation or new charge from inactive, suspended, cancelled, unreconciled, or mismatched consent state;
- already-invoiced historical settlement completion versus new-effect blocking;
- no cross-contractor or management-unverified consent evidence reuse.

Without this probe family, semantic rebase drift can silently weaken a consent gate while feature-local tests still pass.

### 5. Strengthen machine non-vacuity evidence requirements

The matrix correctly requires positive and negative controls, but the artifact shape is not yet strong enough. Bare `"positiveControl":"pass"` and `"negativeControl":"pass"` fields do not prove reachability or correct-reason failure.

Each negative probe artifact must record:

- probe ID and control-pairing ID;
- pre-state row counts/hashes proving the target object or route exists;
- positive-control witness proving the same actor/query/route shape can reach the protected surface;
- negative-probe observed status/error class/reason code against an allowlist;
- post-state row counts/hashes proving no improper effect;
- transaction isolation or rollback semantics for destructive negative fixtures; and
- artifact hashes for raw machine output.

A negative result that fails because the route, table, actor, or fixture was absent is non-evidence. This should be machine-enforced, not reviewer-inferred.

## Machine artifact identity hardening

The artifact schema should be tightened before implementation:

- `candidateTreeHash` must be the exact git tree hash (`git rev-parse <sha>^{tree}`), not an ambiguous “tree-or-manifest-hash”;
- include artifact schema version, canonicalization/hash algorithm, generator version, validator version, collector version, execution environment fingerprint, exact command inventory, start/end timestamps, and workflow/run provenance where applicable;
- include completeness reconciliation: required probes enumerated = probes passed + probes failed + probes explicitly waived, with no omitted probe invisible;
- waivers must carry scope, expiry, owner, exact probe IDs, and machine-checkable applicability;
- known certification-machinery defects must fail closed until dispositioned. In particular, Release Tester's `RT-G24V-01` G14 cross-reference production-path defect cannot be ignored merely because this matrix is new design input.

## Coverage assessment by requested area

| Area | Doctrine verdict |
|---|---|
| positive/negative controls | correct class, but artifact must capture reachability/reason/pairing evidence |
| semantic-rebase-drift coverage | correct threat framing; finance/security coverage incomplete without escrow and ancillary probe families |
| migration-chain integrity | fresh-chain controls sound; upgrade-path replay is missing and required |
| RLS isolation probes | directionally sufficient; must use paired positive controls and correct-reason negative evidence |
| machine artifact acceptance | correct no-markdown/no-inheritance rule; schema identity/completeness/waiver fields need hardening |
| per-intermediate validation | correctly not reinstated; final exact-candidate execution remains mandatory |

## Bottom line

Noe's design is the right doctrine spine and should not be delayed by per-intermediate validation arguments. Before Release Tester implements it as authoritative, CTO should require the five hardening items above: explicit non-goals, upgrade-path migration replay, escrow/reserve probes, ancillary consent probes, and machine-enforced non-vacuity evidence. With those additions, the matrix is sufficient as a final integrated-candidate doctrine baseline.

## Publication scan note

At publication time, `npm run scan:host-paths --silent` is already red on the integration tip because `scripts/daily-report.mjs` carries the Windows default `C:/Users/scara/v5-docs`. That defect is outside this evidence-only review and was not repaired here. Secret, evidence-artifact, and CI-concurrency scans still ran locally; this note exists so the host-path failure is not mistaken for a property of this evidence artifact.
