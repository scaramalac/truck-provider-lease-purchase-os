# Technical writer lane evidence — REQ-009 config versioning repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 154 (REQ queue, row 9 of 71)

## Canon read this cycle

cf-probes-positive-control-witness-repair-cto-fallback-2026-12-21: CTO fallback executed the CF-probe
instrument repair (wrong-table positive-control witness) — the v2.4 ratification precondition now landing.

## Repair — REQ-009 immutable versioned business configuration

Machine-verified facts: business_config_versions at migration 0001 line 203 with full status lifecycle,
unique (organization_id, version), partial unique index enforcing one active config per organization,
prevent_config_overlap trigger rejecting overlapping approved/active dateranges with [) semantics,
prevent_config_term_mutation blocking term changes post-creation. Exact test atoms: database-foundation
line 297 (term mutation prevention), 800 (eligibility/rounding preservation), 674 (contractor RLS denial).
lib/actions/contracts.ts exists as claimed. Honest limits exacted: contract-reference exactness exercised
against synthetic fixtures rather than legal-verified production contracts (consistent with
awaiting-legal classification); overlap prevention covers approved_for_modeling/active only, drafts may
overlap by design. Classification unchanged: Awaiting legal or professional approval. Remaining REQ
queue: 58 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
