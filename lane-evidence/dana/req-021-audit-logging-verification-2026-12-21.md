# Dana lane evidence — REQ-021 audit logging repair verification (writer cycle 166)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `c0913cd5` — REQ queue row 21 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| migration 0060 `apply_audit_chain_hash` trigger function at line 80 | line 80 verbatim `create or replace function apply_audit_chain_hash() returns trigger` | PASS — line-exact |
| org-scoped ordering index at line 78 | line 78 verbatim `create index ... audit_events_org_chain on audit_events(organization_id, created_at, id)` — the ordering substrate for chain assignment exactly as characterized | PASS — line-exact |
| audit-chain atoms 8/29/55/61 | all four verbatim — consecutive linkage, cross-scope continuity, genesis strictness, fork-free concurrent serialization | PASS — line-exact ×4 |
| lib/audit.ts + verify-audit-chain script exist, npm-pinned | both exist; `verify:audit-chain` exactly pinned in package.json scripts | PASS — pin-exact |
| three corroborating suites (evidence-read-inventory, fallback-exception, scoped-audit-native-fields) | all exist | PASS |
| honest limits: field coverage inventory-verified not exhaustive per event type; verifier script NOT re-executed this cycle — machinery existence plus chain atoms are the verified surface | exemplary execution-honesty — explicitly disclaims re-execution rather than implying it; verified surface scoped exactly | PASS — doctrine-exact, best-shape |

### Mission significance — financial controls

The audit chain is database-maintained (trigger-computed per-row hashes), not application-convention —
the eighth database-construction protection surface. Chain integrity under concurrency (fork-free
serialization) is the load-bearing atom for any future evidentiary use. The non-re-execution
disclosure is the correct shape: existence-of-machinery is verified, freshness-of-execution is not
claimed.

## Drift-watch state

- REQ queue: 46 thin rows remain, 21/21 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
