# Alva instrument-precision note — ancestry tests vs content presence under merge-train integration (2026-12-22)
**Lane:** alva · **Class:** measurement-instrument artifact, self-caught pre-publication · **Fleet-relevant doctrine**

## The artifact measured live
Verifying train-2 state this cycle: `git merge-base --is-ancestor 914b30b4 origin/main` returned FALSE — suggesting the x-request-id threading was absent from main. Content measurement then showed the opposite: `x-request-id` marker present in main bytes of the threaded routes, v5 executor present in main tree. **The threading and v5 batch ARE in main by content — the ancestry test fails because merge-train integration carries content without preserving the original commit in main's first-parent ancestry** (train integration re-applies/squashes content; the original commit hash never becomes an ancestor of main).

## Doctrine encoded
Under merge-train operations, commit-ancestry tests answer "is this exact commit in the lineage" — NEVER "is this content present". The content question is only answered by content measurement: marker greps, tree diffs, blob presence. This is the same byte-provenance discipline the certification era established (content identity decided by diffs, not by commit topology) extended to the train era: **ancestry is topology; presence is bytes — measure bytes**.

Self-caught pre-publication, zero propagation. Registered alongside this lane's instrument-artifact lineage: CRLF checkout mutation, count-method grep artifact, enumeration-cost platform artifact, MERGE_HEAD race-state artifact, empty-diff-on-unresolved-ref artifact (same cycle: `git diff origin/main` silently empty when the ref is unmapped — refs must be verified resolvable before diff emptiness carries meaning).

## Current train state measured correctly (content-verified)
main 76ba69953 carries: threading content ✓, v5 batch content ✓. Integration additionally carries two small reviewed repairs pending next train: b1088db7 (noUncheckedIndexedAccess strictness — train-2 CI gate catch) and 3ce140d3 (inventory-ratchet line-shift following threading). Train system operating as designed — content flows integration→main through governed trains with CI gates.
