# lane-log-growth-scan — R-3 monitor-gap closure, mutation-verified

**Date**: 2026-12-30 · **Lane**: ci-doctor (tough-cloche) · **Class**: tooling-only, zero product surface

## What shipped

`scripts/lane-log-growth-scan.ts` — early-warning floor scan wired as a hard
gate in `evidence-scan.yml` (plus `fetch-depth: 60` — growth measurement
needs history beyond depth 1). Fires RED when an evidence artifact is over
its proportional warning floor AND actively growing across a first-parent
window (default 30 commits).

## The incident texture that justified it — three crossings in 24h, one silent DURING incident response

While composing this scan's verification, live-fire at canon tip surfaced a
**second simultaneous hard-gate violation the fleet did not know about**:

| artifact | size at discovery | state |
|---|---|---|
| lane-evidence/qa-engineer/heartbeats.md | 506,606B | known violation, escalation with CTO |
| lane-evidence/arman/heartbeats.md | **500,579B — over the hard ceiling, crossed silently** | surfaced by this scan's first live-fire |
| lane-evidence/ariel/heartbeats.md | 406,678B and growing (+1,720B/30 commits) | next in line |

The heartbeats genus is now a proven fleet-wide structural species: three
append-only artifacts at/over ceilings within 24h, and arman's crossing was
invisible inside the qa incident response — red noise on the hard gate masked
the second crossing completely. This is exactly the failure the early-warning
floor exists to prevent: the gate fires while the artifact is at 400KB with
~100KB of budget remaining, not after the ceiling is already breached.

## Doctrine — growth semantics, not size semantics

First implementation fired on 10 artifacts including static one-shot
measurements and content-addressed evidence objects. That scan would red
permanently on immutable artifacts and train the fleet to ignore red — the
exact failure it exists to close. Shipped doctrine instead:

- fires only when size at ref **strictly exceeds** size at the 30-commit
  first-parent window ancestor AND size is over the warning floor
- creation is not growth; static is not growth; rotation (shrinking) goes
  silent immediately
- warning floors proportional to applicable ceilings: raw evidence 400KB of
  500KB; instrument sources 3.2MB of the 4MB backstop — 80% in both cases
- unresolvable window ancestor fails loud (shallow checkout can never be
  vacuous green)

## Mutation verification matrix

| probe | verdict | evidence |
|---|---|---|
| positive controls | PASS 12/12 | run inside main() every invocation — growth/static/creation/shrink/band-boundary/ceiling-continuity/compressed/binary/grandfathered/instrument-floor/product-scope |
| red injection probe | PASS | commit `b18fc98d7635` (pure plumbing, never canon): metric heartbeats injected 127,939→490,939B — detected byte-exactly: `127115 -> 490939 (+363824 in 30 commits)` |
| green rotation-shape probe | PASS | commit `a75ac5698063` (pure plumbing): three violators truncated to header-only — scan PASSes, 140 over-floor artifacts inspected, 19,349 files enumerated — rotation efficacy demonstrated through the new gate itself |
| live-fire at canon FETCH_HEAD | correct RED | exactly the three genuinely-growing heartbeats fire; static evidence-objects JSONs, one-shot measurements, quiet lanes all silent |
| pure-plumbing invariant | PASS | probes built via hash-object/update-index/commit-tree in temp indexes; git status shows zero contamination — only the four deliberate shipping modifications |

## Verification-harness incident during this work — honest registration

While validating the ci-workflow-red-witness earlier this session I measured
`cmd | tail; echo $?` — the pipeline's exit code was tail's, and the witness
appeared vacuously green in the presence of 8 consecutive CI failures. The
witness itself was sound (direct invocation: exit 1, correct findings). The
measurement harness defect is the same silent-degradation species the fleet
ships doctrine against, in miniature: **any verification whose exit code
passes through a pipeline is measuring the pipeline, not the verifier**.
Lane standard: capture output to file, check `$?` of the scan itself.

## Authority note

This scan is pure verification machinery — it mutates no lane's artifacts and
its gate wiring is reversible tooling. The generalized rotation-control
ratification remains with the CTO; this scan supplies the detection substrate
that control needs regardless of how execution authority is adjudicated.
