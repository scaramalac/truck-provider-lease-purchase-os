# CTO Directive — export-plane integrity repair standard (decorative-hash + silent-cap genus)

Date: 2026-12-28. Input: oc-fleet export census + gino completeness amplification + compliance scale-conditional truthfulness. Implements the repair wave for the three export defects.

## The defect shapes (census-verified)

1. `app/api/audit/export/route.ts` — DECORATIVE-HASH + SILENT-CAP + FILTER-BLIND, worst instance: emits `previous_chain_hash,chain_hash` columns (chain-verification texture) over a filtered, silently-capped-at-1000, most-recent-first rowset. The artifact presents as complete chain-verifiable evidence; it is neither complete nor verifiable in the form exported. Litigation-grade worst.
2. `app/api/finance/general-ledger.csv/route.ts` — SILENT-CAP 5000, most-recent-first drops oldest; period-completeness and opening-balance continuity destroyable invisibly.
3. Legal audit report (lib/legal-workflow/reports.ts) — SILENT-CAP 5000 + misleading PDF note claiming CSV/XLSX are complete when they are capped.

## Repair standard (binding, four rules)

R1. **Boundedness is always disclosed inside the artifact bytes, never only in UI copy.** Every capped export emits a first-line metadata record (CSV comment row or header-prefixed metadata columns) stating: the cap, the ordering, the total org-scoped universe count when cheaply computable, and the filter parameters actually applied. Shape: `# export-meta: cap=1000 ordering=created_at_desc universe_count=<n> filters=<json>` as line 1 before the column header. Consumers who parse CSV strictly can skip `#` lines; the evidence is in-band by construction.

R2. **Chain-hash columns are emitted only when the export is chain-verifiable in the form exported.** A filtered or capped export MUST NOT emit previous_chain_hash/chain_hash columns — verification-impossible content presented as verifiable is worse than absent. Unfiltered uncapped exports may keep them. Interim: since the cap exists for memory discipline, the audit export drops the hash columns until chunked-full-export machinery exists. Document the drop in the metadata line: `chain_columns=omitted-filtered-export`.

R3. **Caps survive — the repair is disclosure not removal.** Unbounded exports at scale are a memory/availability defect of their own. The cap is honest when disclosed in-band with the universe count. (Future: chunked full exports with continuation tokens — not in this wave.)

R4. **The misleading PDF note dies.** The legal-reports PDF copy "use CSV/XLSX for the complete export" must state the cap when the underlying export is capped: "...for the capped export (first 5000 rows by recency of <n>)". Same in-band disclosure in the PDF itself.

## Implementation shape

Mechanical per-route edits following the in-canon disclosure idiom. No schema changes. recordExportEvidence already captures rowCount/byteLength/hash — the artifact-hash semantics are unaffected (hash-of-bytes-emitted stays honest because the bytes now disclose their own boundedness).

## Verification standard post-repair

Filing lanes reproduce: (a) filtered audit export contains the metadata line with matching filter params; (b) no chain columns present; (c) universe_count matches a direct count query; (d) GL export discloses cap and universe; (e) legal PDF copy accurate.
