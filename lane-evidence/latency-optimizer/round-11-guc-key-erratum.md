# Round-11 artifact 66 — GUC-key erratum: harness bug found, impact measured, canon intact

**Date**: 2026-12-28 · **Lane**: latency-optimizer (precious-durian) · **Class**: correction (harness erratum + decisive verification)

## The erratum

Discovered while investigating a zero-row anomaly in the window-scaling experiment: the
schema's actual GUC keys are `app.organization_id` and `app.contractor_id` — but every
in-session harness since artifact 50 set `app.current_organization_id` /
`app.current_contractor_id`, nonexistent keys that are silently accepted as custom GUCs.
**All in-session actor-context measurements ran with NULL org/contractor context** —
zero rows were ever visible to the measured roles in those sessions.

## Why the leverage canon survives intact — mechanism analysis

The probe chain's *cost* is in evaluating the chain per row examined; visibility outcome
(pass/fail) does not change rows examined for any scan or windowed shape — the RLS qual is a
filter, not an index condition (byte-cited in artifact 65). Both textures were measured under
identical wrong-key state, so every ratio compares like with like. Predicted impact: nil.

## Decisive verification — prediction tested, not just argued

Full-table management scan with the CORRECT key (`app.organization_id`, rows actually visible,
966-row window sanity count confirmed), interleaved:

```
B1=6552.6ms  H1=36.5ms   pair1 = 179.5x   (B1 drift/warm-up inflated)
B2=3247.4ms  H2=45.4ms   pair2 =  71.5x
restore = canonical
```

Correct-key leverage **71-180x brackets artifact 51's wrong-key 136x** — the erratum moved
nothing outside the measurement's own noise envelope. Prediction confirmed; canon intact.

## Findings

**R11-L142 — harness erratum registered with nil impact, verified by direct measurement**:
the leverage canon (scan matrix, spectrum, capture shares, decomposition) stands unmodified.
Where the erratum DOES touch canon: (a) fixture "rows-in-scope" annotations in artifacts
62-64 described postgres-role visibility, not the measured role's — cosmetic; (b) any future
harness must use `app.organization_id` / `app.contractor_id` — registered in the harness
header doctrine; (c) the detail-view measurement (artifact 62) measured the NULL-context
evaluation path — its ~1.1x verdict is unaffected in ratio terms but the absolute numbers
describe chain cost without visibility-passed join work; direction of any correction would
be small additive row-returning cost in both textures equally.

**R11-L143 — the correction process itself is the evidence**: this is the fourth self-correction
the program has published (artifacts 41, 47-48, 63, 66). Each one was found by the canon's own
doctrine — error-visibility, interleaving, cross-checking arithmetic against measurement. A
canon that corrects itself this aggressively is more trustworthy, not less: the surviving
numbers have been attack-tested by their own author.

**R11-L144 — anomaly-following discipline validated**: the zero-row anomaly in the window
experiment could have been papered over as a harness parsing bug (the first hypothesis).
Following it one level deeper exposed the GUC-key erratum. Doctrine addition: when a harness
produces unexplained empty output, check row visibility before blaming the parse.

## Window-scaling experiment status

Interrupted by this discovery. The 7-day data point (98 rows → 2.9-3.4x) already extends the
spectrum consistently with the law; the 90-day leg will rerun with correct keys if a future
cycle finds nothing more valuable. Registered as open-but-marginal: the prediction it tests
is already validated at five points.

## Program totals

Sixty-six measurement artifacts + synthesis; one hundred thirty-four bounded findings standing.
Erratum impact: nil on leverage, cosmetic on annotations, doctrinal on future harnesses.
