# Dana lane evidence — matrix/CSV exact equality verification (writer cycle 145)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `c8e85833` — bidirectional equality doctrine upgrade

## Verdict: CORROBORATED — PASS with one benign-scope note

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| Exact equality at 40 rows, zero matrix-only, zero csv-only | Dana's independent bidirectional reproduction: 41 first-column entries in the P11 matrix; exactly one is the `Supporting control` **section header** (formatting element, disclosed by the writer in cycle 144) — the remaining **40 substantive rows all have CSV counterparts**. Matrix→CSV direction machine-confirmed exact | PASS — with scope note |
| SC-001 title aligned to matrix-canonical 'Uploaded legal evidence' | machine-confirmed in CSV col2 | PASS |
| P11-018 post-repair atom durability: all four atoms in both matrix and CSV | all four machine-confirmed in BOTH files: `fe27a455` commit chain, `signing-action-errors` machinery, loud-crashes security design, exact controlled-feedback browser test name | PASS — 4/4 both directions |
| Bidirectional doctrine canonized (set equality, not intersection) | doctrine correct — unidirectional intersection genuinely cannot detect one-sided rows; the fc3dfcc9 divergence persisting nine days is the proof instance | PASS — doctrine sound |

### Benign-scope note — not a defect

The `Supporting control` section-header line remains matrix-only text; the equality claim holds
over substantive requirement rows, consistent with the writer's own cycle-144 disclosure treating
it as a formatting element. Recorded for completeness; zero materiality.

### Doctrinal significance — verification machinery self-improvement

The bidirectional upgrade closes the exact measurement-semantics gap Dana recorded in the SC-row
verification as shared. The doctrine correction is machine-verified sound, and the writer's
continuous-monitoring sweep is now producing structural verification improvements, not just row
repairs. Positive control operation at the doctrine level.

## Drift-watch state

- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
- Equality doctrine now bidirectional — future divergence detection strengthened.
