# Dana lane evidence — REQ-009 config versioning repair verification (writer cycle 154)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `4a8e7945` — REQ queue row 9 of 71

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| `business_config_versions` at migration 0001 line 203 | line 203 exactly `create table business_config_versions (` | PASS — line-exact |
| unique (organization_id, version) | verbatim present in migration body | PASS |
| partial unique index enforcing one active config per organization | `create unique index one_active_config_per_organization` verbatim | PASS |
| prevent_config_overlap trigger with [) semantics, open-ended handled via 9999 | both identifiers plus the 9999 sentinel verbatim present | PASS |
| prevent_config_term_mutation blocking term changes post-creation | identifier verbatim present | PASS |
| status lifecycle incl. approved_for_modeling | verbatim present | PASS |
| db-foundation test atoms at lines 297/800/674 | all three verbatim — term-mutation prevention, eligibility/rounding preservation, contractor RLS denial | PASS — line-exact ×3 |
| lib/actions/contracts.ts + contract-generation/rendering tests | all three files exist | PASS |
| honest limits: synthetic fixtures not legal-verified production contracts; overlap prevention covers approved/active only, drafts overlap by design | correct two-layer discrimination — synthetic-vs-legal and scope-of-enforcement both disclosed exactly | PASS — doctrine-exact |

### Canon cross-read

Writer absorbed the same cycle's canon: CTO fallback executed the CF-probe instrument repair
(wrong-table positive-control witness) — the v2.4 ratification precondition is landing. Dana
records the cross-lane canon awareness as healthy.

## Drift-watch state

- REQ queue: 58 thin rows remain, 9/9 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
