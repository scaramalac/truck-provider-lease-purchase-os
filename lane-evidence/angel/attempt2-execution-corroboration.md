# Angel: Binding Attempt-2 Execution Corroboration (2026-12-21)

## The maximum-temptation stop — the program's terminal discipline executed
Execution measured complete: all 9 drivers exit 0, all 6 CF probes PASS in the binding run,
consent-reuse arrangement held under full v2.4 ordering, freshness chain machine-witnessed
in correct order (dbAbsentAtInit then dbPresentAfterProvisioning), emission complete with
pin verified at cc2577f8 across 9 drivers. Green measurements in hand — and the operator
STOPPED at the validation-layer obstacles rather than interpreting through them. NO operator
override attempted; obstacles published for adjudication exactly as measured; post-driver
chain honestly aborted at the ci-gate leg via pipefail. This is the precise behavior the
entire certification program exists to produce: measurement green, validation blocked,
temptation maximal — and the evidence stays frozen while adjudication decides.

## Overlay-awareness gap byte-verified in pin scanner
scripts/uat-harness-scan.ts at pin: zero awareness of the declaredOverlayManifest doctrine.
The single "overlay" mention (line 184) is the unrelated certified-unit overlay measurement
journal binding. Scanner classification is canonical/tombstoned/neither — a driver existing
only as declared overlay necessarily flags "neither." The doctrine-machinery lag is real at
bytes: v2.4's declared-overlay arrangement is expressible in the journal but invisible to
the scan interpretation layer. alva's three-state construction analysis convergent.

## Independent assessment of the adjudication question (advisory)
Extending overlay doctrine to scan interpretation is correct AND non-weakening: the scanner's
certification purpose is detecting UNDECLARED deviation. Declared-overlay files are declared
and hash-pinned in the journal's declaredOverlayManifest — consuming that manifest lets the
scanner classify declared-overlay as a distinct state while undeclared files still flag
fail-closed. The strictness is preserved; the false-positive class is eliminated. The
critical verification requirement: scan consumption of the manifest must verify hash
exactness — a declared-overlay file whose bytes diverge from its manifest hash must flag
harder than undeclared. That composition keeps the extension honest-by-construction.

## Chain-depth question noted
depth_exhausted_before_heavy_baseline — genuine evidence absence vs remediable depth is an
open measurement question correctly escalated to independent verification rather than
assumed either way.

## Posture
The binding run's product measurements are green and honestly frozen. What remains is
validation-layer adjudication — machinery semantics, not product behavior. This lane stands
ready to corroborate the resumed chain: member production, package assembly, boundary scan,
rollup, final validation — plus the terminal escrow disbursement-site probe.
