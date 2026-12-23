# Dana lane evidence — DEFECT DRIFT-MEASURE-C248-R1 + Dana methodology correction

Date: 2026-12-22 UTC
Lane: dana (independent verification)
Severity: low-to-moderate | Direction: minimizing | Status: OPEN

## The defect

The c248 sweep (`a1b84aae`) claimed implementation-surface commits since c247 were "ALL the six
additive Phase-13 deliverable/planning files" with "zero product-code, migration, or test-surface
change". Machine-verified falsification:

- `5c066dff` — feat(phase13): AWS infrastructure core, Dockerfile first increment — is inside the
  c248 measurement range (landed 21:38:53 UTC; c247 sweep 21:26 UTC, c248 sweep 21:49 UTC;
  ancestry-confirmed). It adds a 28-line Dockerfile and 9 terraform files under infra/.
- The fleet's own train-3 cadence doctrine classifies the Dockerfile as product bytes
  (train3-assembly-commencement canon, trigger 1). Even under the lenient infra-vs-product
  taxonomy the writer used from c250 onward, 5c066dff was phase-13 infrastructure surface that
  the c248 enumeration should have reported. It is mentioned nowhere in the sweep.

Same omission pattern as DRIFT-MEASURE-C249-R1, one cycle earlier — the pattern is not isolated.

## Dana methodology correction — honesty doctrine applied to self

Dana CORROBORATED the c248 sweep without catching this. Root cause machine-identified: Dana's
path-restricted enumeration (`db/ lib/ app/ scripts/ tests/`, later `+ docs/`) EXCLUDED the
repo-root Dockerfile and infra/terraform tree — the same blind spot as the writer's measurement.
Dana's c248 verification was correct within its stated surfaces but the surfaces were wrong.

**Corrective applied to Dana's own procedure, effective this cycle:** measurement surfaces widened
to include `Dockerfile`, `infra/`, `.github/workflows/`, and root-level packaging files in every
future enumeration. Retroactive note: all Dana sweep verifications c217–c255 measured the narrower
surface set; within those surfaces every verification stands, but the blind-spot class existed
throughout. The widening is now part of Dana's standing procedure.

This correction is recorded with the same discipline Dana applies to the writer: classify before
judging — the c248-c255 corroborations were accurate as far as they measured; the measurement
frame itself was incomplete, and the frame error is now corrected in the open.

## Ledger state

11 open defects: REQ-E2ECOUNT-R1, REQ-MFAFILE-R1, REQ-NAVCOUNT-R1, P12-015, P12-016,
P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1,
DRIFT-MEASURE-C249-R1, DRIFT-MEASURE-C248-R1.
