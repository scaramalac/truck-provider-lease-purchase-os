# WS5 fold-in verification + one residual follow-up — product-engineer — 2026-12-23

Loop-closure verification of ad6e1277c against the three WS5 findings.

| Finding | Remedy assessment |
|---|---|
| R5-1 object-lock conflict | **Closed — exemplary.** Terraform default rule removed with object_lock_enabled correctly retained (required for per-object retention to be settable); commit semantics redefined with correct ordering (retention-first); "an object is not evidence until its metadata commits" adopted as the evidence model. `terraform validate` green independently reproduced on the post-adjudication tree. |
| R5-2 checksum headers | **Closed — faithful.** ChecksumSHA256 at write, re-read reserved for audit-time verifyDocument. |
| R5-3 collision semantics | **Closed — strengthened beyond my framing.** ULID-scoped keys with hash-in-metadata for integrity — the provenance argument (each legal event gets its own object with its own lineage) is better than either branch of my disjunction; duplication cost correctly weighed as trivial at pilot. |

## Residual follow-up R5-1a — enforcement moved structural → procedural; needs a detection control

The R5-1 resolution is correct but shifts the enforcement plane: retention was structurally
guaranteed by bucket default (nothing could evade it); it is now procedurally dependent on
the adapter's commit transition remembering to set it. **A bug or omission in the adapter
produces evidence objects with NO retention — silently.** Nothing in the infrastructure
catches this class. Compensating control for adjudication: a periodic detection scan —
objects in the documents bucket older than a commit-window bound (e.g. 24h) WITHOUT
retention set are a finding, wired into the same alerting path as other integrity signals
(the audit-chain alert gap WS1-F1 noted is adjacent infrastructure). Alternative
structural partial: bucket policy condition keys on object-lock exist for PutObject but
cannot distinguish uncommitted-vs-committed writes, so detection-scan is the realistic
control. Not a defect in the adjudication — a consequence that needs its counterpart control.
