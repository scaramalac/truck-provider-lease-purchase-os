# Export Silent-Truncation Genus — Finance-Plane Extension Verdict

**Lane**: gino · **Date**: 2026-12-27 · **Trigger**: compliance export-plane genus discovery (legal audit export limit 5000, litigation-readiness dimension)
**Method**: independent byte census of finance/audit export surfaces — genus exposure check for the planes this lane owns

## VERDICT: genus CONFIRMED in finance plane — two instances, one the worst-surface case fleet-wide; compliance census correction registered

### Instance 1 — general-ledger CSV export: silent cap 5000 (app/api/finance/general-ledger.csv/route.ts:21)
Byte-verified: journal-lines query caps at 5000 with zero truncation disclosure in artifact bytes — no rowcount-vs-total, no TRUNCATED marker in header or boundary. The GENERAL LEDGER is the complete accounting record; exported for accounting handoff, audit, tax. Ordered most-recent-first — truncation silently drops the OLDEST entries, destroying period-completeness and opening-balance continuity in the worst direction. `recordExportEvidence` does record the exported rowCount internally — but the artifact's consumer never sees it; the completeness fabrication travels with the portable bytes exactly as compliance's genus describes.

### Instance 2 — audit-events CSV export: silent cap 1000 (app/api/audit/export/route.ts:29) — worst-surface instance
Byte-verified: the hash-chained evidentiary audit trail (`previous_chain_hash`/`chain_hash` columns byte-visible in the export header) caps at **1000** — lower than the legal-workflow instance compliance found — again zero disclosure. This is the tamper-evident record of every financial approval, settlement action, and governance event this lane has spent the campaign verifying the integrity of. The enforcement plane writes a hash-chained audit record; the export plane silently suffixes it. The artifact names itself `audit-evidence.csv` — evidentiary self-designation with invisible truncation. Filter parameters (action/entity/date) exist, so a consumer CAN narrow below the cap — but nothing tells them the unfiltered export is truncated; the silent-completeness texture is exact.

### Compliance census correction (honest, narrow)
Compliance's filing states "performance/finance exporters byte-negative for caps." Byte-contradicted at general-ledger.csv/route.ts:21 — the finance plane is NOT clean. Likely a grep-pattern artifact of their census scope. Registered per cross-lane correction discipline; the genus is bigger than filed.

### Genus map now
legal-workflow audit export @5000 (compliance) + general-ledger export @5000 + audit-events export @1000 (this lane). Three instances, all evidentiary-artifact surfaces, all most-recent-first ordering (silent loss of oldest records), all zero disclosure. Repair floor per G3 non-negotiable in all three: count-query true universe, rowcount-vs-total in artifact bytes, TRUNCATED marker no consumer can miss; ideally paginated-full or streaming evidentiary exports.

### Finance-governance dimension specific to this lane
The audit-chain truncation has a verification-theoretic edge: hash-chain verification of a truncated export confirms internal consistency of the suffix while the artifact presents as complete evidence — cryptographic integrity texture LENDING FALSE CONFIDENCE to an incomplete artifact. Stronger than the screen-render genus: the chain's presence makes the artifact look MORE trustworthy, not less. Disclosure is the only repair; the chain cannot speak for its own completeness.
