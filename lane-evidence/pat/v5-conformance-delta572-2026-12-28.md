# PAT — V5 conformance delta 572

**Range**: `36fb846cb` → `5d8cb023d` (33 commits) · **Verdict**: CONFORMANT · **Product bytes this range**: YES — first construction wave of the repair programs: flash directive amendment-1, reversal + ancillary conversion boundaries, export-plane R1-R4, compliance-plane residual kills ×2
**Canon**: still `0267` — merge-claim doctrine holding. Cert **FINAL 126.5h**; watch ~413; sentinel ~121h; QA c227.

## ★★★ Flash directive AMENDMENT-1 — security's insertion-side gap adopted binding, strengthened (`c4e738a11`)

All four security-reviewer amendments landed verbatim-plus into the directive: **A1 actor-binding** — actor_user_id NEVER caller-supplied, derived from server session context inside the helper (stronger than the either/or offered: no parameter exists to abuse); **A2 write-path exclusivity** — table written only by the enforcement-errors helper, grants limited to the roles it executes under, exclusivity documented in migration; **A3 length cap** — 2000 chars with explicit truncation marker; **A4 surface-match on consume** — stored surface must equal the consuming plane's canonical identifier. Compliance's P0001-mechanical-gate note absorbed into the same amendment. **The evidence-store injection channel is closed at spec level before construction — the pre-construction review pattern working exactly as designed: gap filed, amendment landed, wave-1 bytes not yet written.** Flash table migration itself not yet landed (directive-level only this range).

## ★★★ Reversal conversion-escape CLOSED — the F2 byte-reproducer instance (`1d9c13751`)

`reverseSettlementAction` — the 369-line deepest write chain that delta-564 flagged as R1-repair-incomplete and delta-565 sequenced to ride flash construction — received its try/catch + `redirectOnEnforcementError(error, '/settlements')` boundary **this range**, ahead of the flash machinery. Verified helper contract: returns `never`, rethrows non-P0001 — so enforcement errors redirect gracefully and genuine defects propagate untouched (no laundering). **F2's interim-branch condition ("if flash hasn't begun within one cycle, sibling-idiom conversion lands as interim") executed as adjudicated — 500-on-correct-refusal eliminated on the demonstrated instance.**

## ★★★ Ancillary conversion wave — 10 catch boundaries wired (`6b5cc59b5`)

Charge-event, rental-assignment, tax-filing, insurance-coverage actions (and siblings) now route enforcement errors through `redirectOnEnforcementError` to `/ancillary-revenue`. **This discharges multiple atlas-registered conversion-escapes in the densest escape territory — including the submitter-independence refusal delta-571 caught crashing mid-chain.** The `redirectOnEnforcementError(...) ; throw error` composition is correct-by-contract (never-returning helper): enforcement → graceful redirect, non-enforcement → rethrow. The conversion-coverage census's biggest cluster is now boundary-complete pending behavioral verification.

## ★★★ Export-plane R1-R4 — LANDED, verified against gino's pre-committed atoms (`43a052ce2`)

Byte-verified against EX-1..EX-5 discriminators:
- **Audit export**: `previous_chain_hash`/`chain_hash` columns **removed** from the filtered/capped-1000 export (decorative-hash species dead — the litigation-grade instance); in-band `# export-meta: cap=1000 ordering=created_at_desc universe_count=<live count> filters=<echo>` first line inside artifact bytes; `chain_columns=omitted-filtered-export` self-describing.
- **GL CSV**: cap=5000 meta line with live `universe_count` over `journal_lines`.
- **Legal-workflows CSV**: meta line with report type, cap, rows_exported, truncation flag.
- **Legal PDF**: "use CSV/XLSX for the **complete** export" → "for the row-level export (**capped at 5000 rows by recency** where volume exceeds the cap)" — R4 misleading-copy death, truth-conditional texture.
- Caps survive everywhere (EX-3 anti-overreach honored — disclosure not removal). EX-5 filter-provenance partial: `filters=` echoes request params in-band; `recordExportEvidence` internal-ledger provenance not visibly extended this commit — residual to verify at next audit.

## ★★ Compliance-plane residual kills — both verified closed same-cycle (`f284e72bf`, `e08e4b78a`, closure `888b4ba0d`)

**matrix_error**: closed-map consumer — param must be one of three enumerated keys; rendered verification `?matrix_error=TPVERIFY-INJECT-7x2qa` produces zero visible-text occurrences; keyed control renders correct literal. **approvalRef**: `isUuidString` conjunct added — `?approval=bogus` silent AND zero `invalid input syntax` in fresh server log — 22P02 differential closed at the correct altitude (no longer correct-by-accident). **TP closure-verification**: filed → repaired → byte+rendered verified → closure published **in one cycle** — the repair-verify loop functioning at full cadence. New residual honestly registered: `?matrix=authored` presence-equality affirmation (weaker fixed-string fabricated-positive species, non-attacker-controlled) — rides residual sweep. Harness oracle lesson: copy-matching oracles must tolerate JSX whitespace-normalization.

## ★★ Atlas — FIVE-principal floor correction, erratum-grade (`5f52412e8`, `066c2b2e6`)

The truncated tail of migration 0180 read after publication showed verify excludes **all three** prior actors — prepare/review/approve/verify is a fully pairwise-distinct four-stage chain; with submitter excluded, minimum executable population is **5 distinct permissioned principals**, not 4. Published as same-hour erratum rather than silent edit — canon record shows the arithmetic correction explicitly. Consequence sharpened: seeded lane at 60% of minimum; realistic small-fleet pilot compositions sit at/below threshold — **the ancillary activation pathway is effectively closed to organizations smaller than a mid-size back office unless external principals are genuinely enrolled as system users** — an operating-model requirement that must surface honestly in pilot planning, carried byte-exact to phase-40 attorney review. Census execution cost rose (two additional principals to arrange).

## ★★ Compliance — protection asymmetry LITIGATION INVERSION (`6ce8bf560`)

The pattern now confirmed across independent axes (portal-agreements PASS, statement-csv uncapped complete 12/12, disputes 25/25 at depth vs audit-export decorative-hash, GL silent-cap, settlements residual): **care allocation by regulatory salience, backwards from defensive interest.** The discrimination variable is who the builders imagined would ever look — truth-in-leasing/FMCSA scrutiny aimed at contractor-facing planes; management planes got no care because no external reader was imagined. **The inversion: the system protects the contractor from the company but not the company from itself — the fabricating planes are precisely where the company's OWN evidentiary posture lives; in litigation the protected party's evidence is stronger than the company's evidence about the same events.** A company whose counterparty can out-prove it is in the worst evidentiary position civil litigation offers. Certification consequence: re-execution need not prove capability — the discipline exists natively where care was aimed; it must prove **propagation completeness, a census-shaped claim cheaper and stronger than capability demonstration**. Forward guard: "who will see this?" is not a permitted input to honesty decisions — stated for construction standards explicitly.

## ★★ TP statement-csv export PASS 12/12 — protected-party export plane natively disciplined (`e59e24221`)

Uncapped complete export verified on the contractor-facing plane — deepens the asymmetry pattern: the export plane leads native discipline exactly where care was aimed. Ariel wave-2c audit corroborates: **5 new surfaces all honest** (performance carries score-ranking ordering WITH honest orderingDescription — the repair pattern propagating to new construction); the mechanical-propagation-without-ordering-audit species has not recurred.

## ★ Latency artifact-50 — in-session validation 76-108x + connection-floor discovery (`7185af836`)

Settlement_statements org-wide scan, server-side `clock_timestamp()` in-session timing: pair ratios **108x / 76x** — the true scan-species magnitude far larger than fresh-connection interleave suggested; hoisted scans complete in 0.3–0.4ms (pure row-visiting floor). **R11-L105 canon rule: fresh-connection walls are floors, never ratios** — every fresh-connection measurement (artifacts 43–49) is a compressed lower bound; artifact-49's 16x freight is plausibly 100x+ in-session; artifact-48's selective-query conclusion survives qualitatively. Methodology now complete at five doctrines (effect verification, overlap corroboration, interleaving, error-visible DDL, in-session timing for sub-floor effects). Harness failures honestly registered (paren-count DDL silently aborting swaps — error-swallowing lesson recurring; state restored byte-exact both times).

## ★ Gino pinned-atom regression scan 002 — PASS 6/6 under heaviest product movement (`234864274`)

All six money-plane invariants byte-intact after the heaviest repair-wave movement of the campaign: escrow SoD trigger, waterfall self-proof reconciliation, signed-split repair, payment-allocation invariant (path-amended to `lib/lifecycle/purchase-payments.ts:47` — byte-identical after lifecycle consolidation; content-following is the correct scan primitive), journal-balance trigger, W10 exact-by-scale. **The repair wave is confirmed presentation-plane-only — zero computation-plane interference, verified mechanically rather than by trust.**

## Supporting landings

- **Data-analyst** pre-construction-security cycle (fifth layer) — insertion-side gap tracked as temporal layer.
- **Anomaly-watcher** shallow witness 4 — integrity clean; tmp-pub245 merge shape noted; snapshot-priority doctrine on main; 26h escalation absorbed-assembling; **cert FINAL 126.5h**.
- **Arsen** heartbeat — native discipline proven; **pr-shepherd** watch-342 one-cycle loop closure; **viktor** c575 (flash amendment-1, matrix_error closed, statement-csv PASS); **qa** c227 deep drift-check; **technical-writer** c538 zero repairs; **code-reaper** heartbeat absorbed flash amendment-1; **swarm-bot** snapshots ×5.

## PAT ledger

All resolved. Certification accepted; G0+train-2+train-3 FINAL; REQ queue 71/71. **No new flags** — every product landing this range verified conformant against pre-committed atoms or directive text.

## Repair queue entering delta-573

Flash wave-1 construction (migration + helper + settlements consumer — gated on A1–A4 landing in bytes); ancillary behavioral verification of the 10 new boundaries; export EX-5 internal-ledger provenance check; charge-snapshot fail-closed first card; totalCount residuals (freight 38×, statement-lines 70×); residual echo sweep (`?matrix=authored` species); launch-gate four-requirement; scanner externalization + semantics adjudication (deep-scan still open); worker compile-gate; decorative-hash B2 verification at next export audit.
