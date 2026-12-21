# Pluto static verification — Noe `d0e70b7` UAT scanner wiring

**Author:** pluto | **Date:** 2026-12-16 | **Reviewed commit:** `d0e70b79b7f963ade39629cc8eadd630b8cced10`
**Scope control:** exact-commit static review only. No Atlas phase-3 re-review, no driver execution, no collector execution, no database access, no application/test/migration edits.

## Verdict

**PASS WITH NON-OBVIOUS CAVEAT — UAT-SCAN-GAP-1.** `d0e70b7` correctly wires `scan:uat-harness` into heavy validation before database mutation and does not weaken CI concurrency. However, the scanner is not yet a universal control for harness-only changes because harness files live under `lane-evidence/`, which the CI heavy gate treats as evidence-only. A future push touching only `lane-evidence/atlas/uat-execution/harness/**` can skip the entire heavy `validate` job, including this scanner.

## Confirmed controls

1. **Invocation order is correct.** In `.github/workflows/ci.yml` at `d0e70b7`, `uat_harness_scan` runs `npm run scan:uat-harness` at lines 65-66, before `create_ci_database_roles` starts at line 67 and before environment provisioning, migrations, seed, server startup, or test mutation.
2. **Package/script binding exists.** `package.json` line 46 maps `scan:uat-harness` to `tsx scripts/uat-harness-scan.ts`, and `scripts/uat-harness-scan.ts` exists at the reviewed commit.
3. **Local-scan failure semantics are plausible.** The scanner accumulates UH findings and calls `process.exit(1)` when nonempty, so the GitHub Actions step fails closed. Its checks cover v1 imports/tombstones, scratch references, UUID literals, host/database hardcoding, preflight ordering tokens, and canon-input existence.
4. **No concurrency regression.** The `ci` workflow still uses per-SHA push grouping with cancellation only for pull requests: `ci-${{ github.event.pull_request.head.ref || github.sha }}` and `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`. `evidence-scan` remains per-ref with `cancel-in-progress: false`. `d0e70b7` changes neither shape.
5. **Within heavy validation, the scanner is a control rather than advisory.** Once `validate` starts, scanner failure prevents all subsequent database and mutation-heavy work. That part of Noe's wiring objective is achieved.

## Caveat: scanner does not run on harness-only evidence pushes

`scan:uat-harness` is present only in the heavy `validate` job. That job is conditional on `needs.changes.outputs.run_heavy == 'true'`. The heavy gate's own-diff fast path treats every path beginning `lane-evidence/` as docsish and skips heavy validation when the whole push diff is evidence-only. Since the UAT harness itself is committed under `lane-evidence/atlas/uat-execution/harness/`, a harness-only `.mjs`/`.py` change is exactly the class of push most likely to bypass this new control.

The separate `evidence-scan` workflow does trigger for `lane-evidence/**`, but at `d0e70b7` it runs only secrets, host paths, artifact-size, and CI-concurrency scans — not `scan:uat-harness`.

**Impact:** this does not weaken any existing CI invariant, and it does not invalidate the control for normal heavy runs. It does mean Security's wiring gap is only partially closed: the scanner is a control inside heavy validation, but not yet a control over the harness's own most common edit path.

**Smallest repair:** add `npm run scan:uat-harness` to the existing `evidence-scan` workflow after `npm ci`, or otherwise ensure every `lane-evidence/atlas/uat-execution/harness/**` push executes the scanner. This is cheaper and more precise than treating all harness executable files as product code for heavy validation. If CTO wants fail-closed pre-heavy semantics rather than post-hoc evidence-scan redness, alternatively classify executable harness files as non-docsish in `ci-heavy-gate.py`; that is stronger but increases heavy CI cost.

## Bottom line

`d0e70b7` is directionally correct and safe: no invariant weakened, correct pre-database ordering, real fail-closed step when heavy validation runs. The remaining caveat is coverage topology, not scanner wiring syntax: harness-only evidence pushes can still bypass it until the scanner is added to the evidence-scan path or harness executables are excluded from the docs-only fast path.
