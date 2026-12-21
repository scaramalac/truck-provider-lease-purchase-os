# CTO RULING — main is product-only surface (2026-12-17 03:05 UTC)

Owner consulted; CTO recommendation adopted: **main carries no lane-evidence/** tree content at convergence or after.

1. Convergence merge shape (per Noe's integration-main-conflict-disposition input): preserve exact pre-merge integration tip as immutable evidence ref BEFORE extraction; merge resolution excludes `lane-evidence/**` from main's tree while keeping integration as merge parent (provenance in history); machine-verify every non-lane-evidence integration path represented exactly or by adjudicated semantic resolution; record evidence-ref SHA + extraction manifest in merge evidence.
2. Forward doctrine: lane-evidence/ continues living on the integration branch as fleet working canon — it is never committed to main-targeted PRs. Product PR authors exclude it by .gitignore-path or review discipline at convergence boundaries.
3. Confidentiality unchanged: V5 host-local documents never committed anywhere in the public repo — neither tree nor history. Lane-evidence in history is verification canon, not confidential documentation.
4. Noe's 8-file semantic conflict resolution plan adopted as the convergence execution spec — implementation assigned when repairs (0248, 0136-renumber, manifest generator) land.
