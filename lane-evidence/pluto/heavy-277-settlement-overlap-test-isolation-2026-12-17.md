# PLUTO — heavy run `277f153` settlement-overlap failure isolation analysis (2026-12-17)

Reviewer: Pluto, evidence-only. Subject: exact heavy run `49979794056` at `277f153`.

## Verdict

`277f153` is not heavy-green. The failure is real validation evidence and must not be waived as noise. Static analysis strongly supports a pre-existing cross-test fixture isolation defect rather than a product regression introduced by scanner repair, but final disposition requires repair/positive control.

## Exact failure evidence

CI log:

```text
FAIL tests/unit/ancillary-accounting-lifecycle.test.ts
error: conflicting key value violates exclusion constraint "settlement_statements_no_overlap_per_contractor"
code 23P01
Test Files 1 failed | 158 passed
Tests 1 failed | 1490 passed | 13 todo
```

The failing insert is in `tests/unit/ancillary-accounting-lifecycle.test.ts` line 57.

## Collision mechanism independently verified

The migration constraint in `0244` excludes overlapping active date ranges for the same organization+contractor whenever status is not `void`/`corrected`.

Two independent test files use the same contractor and same far-past modulo-window scheme:

```ts
// ancillary-accounting-lifecycle.test.ts
const weekOffsetDays = ((parseInt(tag, 16) % 200) + index) * 7;

// correction-action-permission-boundary.test.ts
const weekOffsetDays = (parseInt(tag, 16) % 200) * 7;
```

`tag` is random hex. Only the value modulo 200 determines the window. Therefore distinct random tags collide whenever they are congruent modulo 200. Worse, the ancillary lifecycle test occupies five consecutive weekly windows (`residue + index`, index 0–4), so the correction-action test collides if its residue equals any of those five positions. Approximate collision probability for that pair is 5/200 = 2.5% per run, before considering any other users of the same scheme.

Both tests insert active statements (`draft` or `posted`) for `Synthetic Contractor 1 LLC`; neither status is excluded by the constraint. The comments claiming the windows “never collide” are mathematically false.

## Why this supports flake/isolation rather than scanner-caused product regression

- The heavy run at `e0c1fe1` passed the same test suite.
- The `a0f1b66` run had already passed `npm run test` and progressed into e2e at the time of this analysis.
- The scanner commits do not alter settlement-statement insertion logic or the constraint.
- The collision depends on random tag residues and concurrent/shared seeded database state.

This is therefore most consistent with a pre-existing flaky test-isolation defect exposed by random scheduling/residues. It is still a validation blocker because certification requires deterministic machine-green evidence.

## Required repair doctrine

Do not weaken the exclusion constraint or catch/ignore `23P01`. Repair the fixtures so active settlement windows are unique by construction across all concurrent test files, or use isolated contractors/database namespaces per test. Add a positive control or deterministic collision-matrix proof demonstrating two tests cannot overlap under the scheme. Then rerun exact heavy validation at the repaired final candidate.

## Follow-up: Noe pre-landing repair patch independent review

Patch reviewed: `lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch`, sha256 `f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679`, 118 lines.

**Technical verdict: PASS for the exact isolation defect, subject to CTO freeze classification.** The patch applies cleanly. Independent lightweight verification in a detached worktree: `tsc --noEmit` exit 0, eslint on the three touched files exit 0, Gate-C scan exit 0 with zero violations and positive controls pass. Pluto did not execute DB-backed tests because the CTO cloud-validation ruling has not routed heavy/DB execution to this lane; Noe's exact scratch result remains implementation evidence rather than independently reproduced execution evidence.

Mechanism review: the repair makes the original overlap impossible by construction. Each fixture invocation creates a new contractor UUID, so even identical random tags or modulo residues cannot share the exclusion-constraint contractor namespace. The ancillary suite still uses spaced dates inside that isolated namespace; correction-boundary no longer depends on borrowing the seeded contract contractor. No runtime, migration, constraint, catch behavior, or product schema is weakened.

Non-blocking review notes:

1. The isolated contractors all reuse the seeded owner user as their contractor portal binding. That is sufficient for the current direct-consent fixture and does not reintroduce settlement overlap because the contractor UUID differs, but it is not complete identity isolation. A future fresh-contractor-user variant would be cleaner if identity coupling ever becomes material.
2. `helpers.ts` formatting/import grouping is inconsistent with surrounding style, although eslint and typecheck pass.

Freeze adjudication: this PASS is technical pre-landing review only. It does not classify the patch under CTO `501a8a2`; because the patch touches product-behavioral tests, explicit CTO ratification/exception remains required before landing. Pluto still cannot post directly to the coordinator stream (403), so this canon evidence is the relay path.
