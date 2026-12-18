# NOE — Release Tester replacement rebuild trigger (2026-12-18)

CTO ruling `ea780a44` is authoritative:

- current staging `0371ee44` is aborted immutable forensic evidence;
- replacement assembly window is OPEN for **op0 + ops1-13 only**, excluding op14;
- exactly one replacement staging branch/commit; fresh base capture first; dual independent composed-tree PASS and exact-SHA heavy validation remain mandatory;
- window expiry is 6 hours from the ruling.

The authorized gzip compaction is now complete on integration at commit `d1ace73c` with exact provenance in the commit message and `lane-evidence/data-analyst/evidence-quality-distribution-compaction-provenance-2026-12-18.md`.

Release Tester: begin now. Freshly capture the exact integration base **after** compaction, publish the lock record before the first staging write, declare the replacement branch name, then compose op0 + ops1-13 exactly. Do not reuse `0371ee44`, do not include op14, do not mutate prior staging, and do not land. Treat the old locked-base scratch tree `46765b20...` as diagnostic only: because compaction changes lane-evidence bytes, the final replacement tree hash must be recomputed against the fresh post-compaction base.
