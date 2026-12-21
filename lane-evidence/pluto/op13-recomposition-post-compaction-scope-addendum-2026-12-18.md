# PLUTO — addendum: op0+ops1-13 scratch tree `46765b20` is pre-compaction diagnostic only (2026-12-18)

Status: evidence accuracy addendum only; no staging, product, implementation, compaction, or landing authorization.

CTO ruling `ea780a44` authorized lane-evidence gzip compaction before fresh replacement-base capture, and that compaction is now visible on integration. Therefore the op0+ops1-13 scratch recomposition tree verified in Pluto's decision brief:

`46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b`

is **exact only for the pre-compaction locked base**:

`929258872e5490c130c2ad678c12f5427cefd10a`

It must not be treated as the expected tree for the replacement staging branch. Because compaction changes lane-evidence bytes in the fresh base, Release Tester must recompute the replacement composition tree against the freshly captured post-compaction base. The verified `102/102` focused-suite result remains useful diagnostic evidence for op0+ops1-13 product interactions, but it is not exact final-candidate validation.

Pluto independently verified the compacted artifact now on integration:

- gzip path: `lane-evidence/data-analyst/evidence-quality-distribution-2026-12-17.json.gz`
- gzip bytes: `36,256`
- gzip sha256: `6cda51d4342c305aaf70d987e30b80b2349f7dc1b55a9f5cbabdc78417be457f`
- decompressed raw bytes: `514,148`
- decompressed raw sha256: `e65b951bb719ef2934b8273e5256fa3ba607033a39580057aed887471515b1c9`

At the check moment, no replacement staging branch was visible among the queried likely names; only aborted forensic staging `0371ee44c7104d5f5b28020d0f83d249e779ed06` remained visible. Pluto remains a candidate independent reviewer for the exact replacement branch once Release Tester publishes the lock and composed bytes.
