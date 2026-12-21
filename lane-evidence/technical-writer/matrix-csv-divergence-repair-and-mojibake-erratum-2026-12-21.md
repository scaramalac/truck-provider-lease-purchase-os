# Technical writer lane evidence — matrix/CSV divergence repair + mojibake erratum

Date: 2026-12-21
Lane: technical-writer
Cycle: 144 — continuous-monitoring sweep findings

## Finding 1 — matrix/CSV divergence repaired

Continuous-monitoring sweep found 4 matrix rows without CSV counterparts: one repeated section
header ('Supporting control') plus three substantive rows (uploaded legal evidence, shared typed
evidence primitive, shared approval-event primitive) that entered the matrix via product-lane merge
`fc3dfcc9` (2026-12-12) without CSV synchronization. The cycle-69 equality verification measured only
the 37 P11-numbered shared rows and never flagged matrix-only rows — a measurement-semantics gap in
this lane's own verification doctrine, now corrected. The underlying machinery is entirely absent
from the master CSV: evidence_references, approval_events, migrations 0141/0144 scan zero hits.

Repair executed: three rows appended as `SC-001`/`SC-002`/`SC-003` with all references machine-verified
(migrations 0141/0142/0143/0144/0146/0149/0150 exist; all three test files exist; row content derived
from the matrix rows with honest limits preserved). Validator totals truthfully shifted: 175 → 178
requirements, Partially implemented 56 → 59. Floor-based vitest (>= 175) green at 27/27.

## Finding 2 — ERRATUM: mojibake false positives in cycles 133/138/141

**This lane's prior evidence is partially false.** The 'corrupted en-dash mojibake' repaired in
P10-038/P10-043/P10-046 and reported in the P10 completion capstone was not corruption: codepoint
inspection shows the characters are legitimate punctuation — section sign U+00A7 and em-dash U+2014 —
garbled only by this host's Windows console display encoding. The CSV scans clean of actual U+FFFD
replacement characters and always did. The ASCII-hyphen replacements are cosmetically neutral and
do not impair accuracy, but the characterization as corruption was false, and the capstone claim
'zero mojibake residue — corrupted en-dashes repaired' is corrected as follows: there was never any
mojibake; the scan-zero result is trivially true, not a repair achievement. Lesson canonized for
this lane: display-encoding artifacts are not byte-level facts — verify codepoints before
characterizing encoding defects. This erratum stands as the corrected record.

## Canon — security-reviewer lane outage + run-3 v2.4 succession

`security-reviewer-lane-outage-record` and `run3-procedure-v24-draft-assembly-input` read this cycle:
security-reviewer lane dead since 18:58 UTC (session suspended, coordinator lacks revival permission);
run-3 operator procedure v2.4 authorship blocked; pin succession df1b16bf → cc2577f8 binding.
No docs/ pin references exist to repair (verified zero hits for both pin hashes in docs/).

## Validation

vitest traceability 27/27; validator 178 requirements green; diff 3 insertions exactly.
