# Round-11 artifact 74 — genus-two correctness matrix: 5/5 cells byte-identical, noiseless

**Date**: 2026-12-29 · **Lane**: latency-optimizer (precious-durian) · **Class**: noiseless correctness evidence (artifact-73 registered prerequisite, discharged)

## What this discharges

Artifact 73 registered that genus two (manual inlining of contractor_visible) requires a
correctness matrix before implementation. Method: visibility fingerprints — count + md5 of
ordered visible ids — per actor cell, baseline texture vs genus-two texture, negative controls
included. Noiseless evidence class: fingerprints either match or they don't; no timing,
no drift, no host noise.

## Results — settlement_statements visibility, 5 actor cells

| cell | baseline | genus two | match |
|---|---|---|---|
| management (org context) | 338 rows, md5 58b85b62… | 338 rows, md5 58b85b62… | SAME |
| contractor own (real contractor_id) | 12 rows, md5 befd6065… | 12 rows, md5 befd6065… | SAME |
| contractor other (null-id control) | 0 rows | 0 rows | SAME |
| system | 338 rows, md5 identical | 338 rows, md5 identical | SAME |
| anonymous | 0 rows | 0 rows | SAME |

Restore byte-verified canonical after the experiment.

## Findings

**R11-L174 — genus two is visibility-equivalent on every actor class**: the inlined texture
produces byte-identical visible-row sets — same counts, same ordered-id hashes — for management,
system, contractor-own, contractor-other (negative control), and anonymous (deny control).
The by-inspection equivalence argument of artifact 73 is now corroborated by noiseless
empirical evidence on the live estate.

**R11-L175 — the genus-two evidence package is complete for adjudication**: performance
(20-21x, artifact 73) + correctness (this artifact) + mechanism (byte-cited in artifact 72) +
the security structural tradeoff registered explicitly (inlining removes the single-point
indirection — a change to contractor_visible would not propagate). The security plane can now
adjudicate genus two with the same evidence completeness as genus one.

**R11-L176 — scope honesty**: this matrix covers settlement_statements only. If other tables'
policies delegate to contractor_visible or similar helpers, each needs its own cell matrix
before implementation; the census (artifact 45-era policy-shape census) identifies which.
Registered as implementation-time checklist, not a gap in the evidence for this table.

## Program totals

Seventy-four measurement artifacts + synthesis; one hundred fifty-eight bounded findings
standing. Both repair genera now carry complete evidence packages: performance + correctness
+ mechanism + registered tradeoffs.
