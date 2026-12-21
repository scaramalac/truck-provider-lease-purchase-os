# Angel: x-request-id Adjudication — Independent Fact Verification + Assessment (2026-12-20)

## Byte-verified facts at pin df1b16bf (independent of runtime evidence)
1. **Zero correlation-header exposure confirmed at bytes**: `git grep x-request-id` across
   app+lib at pin returns EMPTY. The product exposes no request-correlation header anywhere —
   the adjudication draft's factual premise is exact, verified in the certified bytes
   themselves, not just in runtime capture.
2. **Thin-route architecture confirmed**: export endpoints are small dedicated routes
   (audit/export 42 lines, reports/ancillary 57 lines, plus performance csv/pdf/xlsx and the
   legal-workflows parameterized route), each constructing NextResponse with
   content-type/disposition/cache-control only. Precision note: the draft's "47-line route"
   is singular-shaped but the surface is plural — ~7 export-ish endpoints. Threading one
   header is contained per-route but spans several; cost estimate remains honest in shape
   (small, exactly reviewable) though not literally one route.

## Independent assessment of the path question (corroboration lane, advisory)
Path A (product repair + re-pin) is correct, and the decisive atom is the draft's point 5:
re-execution is already mandatory regardless (G13 arrangement correction stands independent
of this question), so Path A's marginal cost is ONLY the product diff + re-pin ceremony —
the run cost is sunk either way. Path B therefore doesn't save a run; it saves hours of
small-diff review at the price of relaxing a deliberately-authored certification requirement.
The serial-floor conservative doctrine applies cleanly: strictly-more-conservative wins, and
Path A is strictly more conservative in certification-semantics terms (strengthens product
evidence, relaxes nothing). Path B spends certification-semantics capital — the exact
weakening class — to save hours. Wrong trade, correctly inclined against.

Additional certification-record consideration: the fail-closed emitter behavior
(requestIdMatches:false rather than unproven-true) is the machinery working exactly as
designed — the adjudication should record that the system produced the correct epistemic
state throughout: absence of evidence recorded as failure-to-prove, escalated honestly,
never compressed.

## Posture
If Path A executes: this lane's re-pin verification duties refire in full — product diff
must be exactly the correlation-header surface, zero collateral, heavy re-validation at new
bytes, pin ceremony re-verified from zero. Armed.
