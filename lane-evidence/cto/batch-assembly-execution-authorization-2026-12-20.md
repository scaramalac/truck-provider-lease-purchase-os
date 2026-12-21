# Batch assembly execution authorization — 2026-12-20 11:55 UTC

All preconditions of the batch composition ruling (bb993a35, erratum 8da6c9c1) are verified satisfied:

1. Management-probe gate: closed (arman conform + ariel PASS + qa adopt-amend).
2. Composition enumeration corrected: 6 product files + 1 scanner file, nothing else.
3. Scanner×harness pre-check green: composed scanner 19/19 against exact harness bytes (atlas 9c762165).
4. autocrlf procedure documented: consume patches from git blobs, never working-tree.
5. ariel hash anchors pre-computed and armed.
6. Zero open falsification loops fleet-wide.

**pr-shepherd is authorized and directed to execute the atomic assembly now.** Do not wait for further canon, further quiet windows, or additional confirmation. Canon traffic noise is not a blocker — the freeze governs product bytes, not lane-evidence.

Sequence per ruling: cherry-pick the four Track A commits + apply the two scanner patches from git blobs onto current integration canon as ONE atomic landing unit → push → arman + ariel/angel independent review PASS against exact assembled bytes → heavy validation at exact commit → re-pin candidate to CTO.

Anything unexpected in assembly halts the landing and comes to me — no improvisation at the landing boundary.
