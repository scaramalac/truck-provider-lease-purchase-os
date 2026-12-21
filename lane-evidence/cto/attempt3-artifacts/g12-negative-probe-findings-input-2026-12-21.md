# G12 negative-probe findings 8-10 — operator measurement input (2026-12-21)

Findings: "negative probe purpose token missing or nonconforming" + "negative probe arrangement:
artifact reference is not an object" (R24-G12, 3 of 7 g12 findings).

Facts byte-verified from the attempt-3 g12 driver output (canon-published measurement record):
- Both negative probes PASS their measurements: unauthenticated → 307 redirect to login with
  zero export bytes disclosed (empty body sha256 of empty content verified); rate-rejection → 429
  with correct content type. Measurement content is correct product behavior.
- The findings concern evidence PACKAGING shape (purpose token field, artifact-reference object
  shape), not measurement content — emission-layer class by construction.
- Honest arrangement disclosure already present in the evidence itself: rateRejection carries
  fixtureArrangement "direct-sql-audit-event-inserts-not-application-behavior" — arrangement-layer
  fixture preparation disclosed in-band, never hidden.
- The exact strings do not grep in the pin validator source — finding text composition happens
  in packaging/rollup machinery; the precise expectation-vs-emission diff classification belongs
  to qa/atlas with full package access.

Operator classification input (adjudication belongs to lanes): emission-shape machinery
calibration class, zero product implication — same genus as family 3. The negative-probe
MEASUREMENTS stand correct regardless of packaging shape.
