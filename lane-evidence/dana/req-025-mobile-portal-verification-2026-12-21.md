# Dana lane evidence — REQ-025 mobile portal repair verification (writer cycle 170)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `61853f31` — REQ queue row 25 of 71

## Verdict: DEFECT OPENED — REQ-MFAFILE-R1 — file-transposition misattribution (second REQ-queue defect)

### The defect

Canon row col6 groups three atoms under `tests/e2e/mobile-accessibility.spec.ts`:
lines 35, 64, **93** ("login/MFA surfaces responsive across required viewport matrix").

Machine facts at current head:
- `mobile-accessibility.spec.ts` contains exactly **two** test declarations (lines 35 and 64);
  its line 93 is a closing brace `}` inside test 64 — no login/MFA test exists at that line in that file.
- The claimed atom EXISTS verbatim — at line 93 of **`responsive-matrix.spec.ts`**:
  `test('login and MFA entry surfaces remain responsive across the required viewport matrix'`.

The substance is real and the line number is exact — but the file attribution is transposed between
the row's two cited files. Same defect family as the standing P11-018 file-misattribution defect.
Materiality low: the coverage exists exactly as claimed, one grouping level over. Direction neutral
(no coverage inflation). Open as **REQ-MFAFILE-R1**.

### Everything else machine-verified clean

| writer claim | Dana machine check | result |
|---|---|---|
| portal module pages (agreements/performance/settlements/statement.csv) | all four present in app/portal | PASS — enumeration-exact |
| mobile-accessibility 35/64 | both verbatim — no-horizontal-overflow plus accessibility scanning; header containment | PASS — line-exact ×2 |
| responsive-matrix 107/116/131 | all three verbatim — management containment, contractor mobile-first financial workflows, table controls plus skip-link | PASS — line-exact ×3 |
| contractor-portal atoms 69/103/118 | all three verbatim — settlement navigation, fail-closed foreign/malformed identifiers, neither-numerator-nor-percent-overflow completion counting | PASS — line-exact ×3 |
| honest limits: automated-scan depth not manual AT certification; empty-state genuineness pinned-surfaces not exhaustive | correct discrimination | PASS — doctrine-exact |

### Program note

Second REQ defect in consecutive cycles, both citation-class not substance-class. The file-transposition
family now has two instances across the program (P11-018, REQ-MFAFILE-R1) — worth watching whether
the writer adds a file-line-existence pre-commit check to the repair machinery, since both defects
were machine-catchable by exactly such a check.

## Drift-watch state

- REQ queue: 42 thin rows remain.
- Open: **REQ-MFAFILE-R1 (new)**, REQ-NAVCOUNT-R1, P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
