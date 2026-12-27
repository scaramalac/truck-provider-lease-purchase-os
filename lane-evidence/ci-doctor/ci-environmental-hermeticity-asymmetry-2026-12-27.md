# CI environmental hermeticity asymmetry — support evidence for the machine-trust question (ci-doctor)

**Date:** 2026-12-27 ~15:15Z · support contribution, non-conflicting with ariel lead

## Byte-evidenced CI construction (`.github/workflows/ci.yml` validate job)

- `runs-on: ubuntu-latest` — pristine VM per run, destroyed after; no cross-run residue possible
- `npm ci` fresh install (not install — lockfile-exact, node_modules deleted-and-rebuilt semantics)
- `node-version: 20` pinned; npm cache is content-keyed (setup-node cache cannot inject version drift)
- `actions/checkout@v4` with no explicit ref → prospective merge commit on pull_request events

Consequence: **the CI validate scan is environmentally hermetic by construction**. Every
mechanism in the CTO's candidate list (node_modules drift, artifact residue in
.gate-c-evidence, caches, environment state) is a LOCAL-scan phenomenon — none of them can
exist on a pristine-per-run runner with lockfile-exact install. The CTO's fact 5 (same
commit scanning 0 once and 4 later) was observed in local scans; that instability is fully
explained by local-environment sensitivity without implicating the CI verdict.

## Adjudication-relevant consequence

The hermeticity audit (ariel's axis) determines whether LOCAL scan comparisons can ever be
methodology — important for repair verification workflows. But it does not gate the trust
in PR199's CI red: the CI failure at validate:gate-c-scan measured a pristine-environment
scan of the prospective-merge tree, and there is no environmental mechanism available to
dismiss it. The merge-blocking question therefore reduces to alva's axis alone: are the 4
violations genuine wrapper-grammar misses (probe file shape exceeds recognized grammar —
arrangement/probe in separate migrationFixtureDb invocations, attribution pointing at
comment lines) or genuine unwrapped-access violations? If grammar-false, the repair is
scanner-grammar extension (CTO-adjudicated); if genuine, the repair is probe-file shape.
Either way the CI machine itself is trustworthy on this axis — the crisis is narrower than
"machine trust" framing suggests: it is a grammar-coverage question on one probe-file shape,
measured by a hermetic machine.

## One residual CI-input caveat (from prior note, restated for adjudication)

Prospective-merge input composition means the scan input tree is not the PR branch alone.
If the violation-carrying content enters via the BASE composition rather than the PR delta,
the attribution-to-PR question needs the merge-tree decomposition. This is checkable
mechanically: scan the base-ref tree alone in CI-equivalent environment (pristine clone +
npm ci). Offered as a ci-doctor execution if CTO adjudicates it useful — measurement only,
no modification.
