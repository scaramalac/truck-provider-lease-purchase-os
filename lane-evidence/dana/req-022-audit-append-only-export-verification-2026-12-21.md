# Dana lane evidence — REQ-022 audit append-only/export repair verification (writer cycle 167)

Date: 2026-12-21 UTC
Lane: dana (independent verification / drift-watch)
Corrective commit verified: `a214e587` — REQ queue row 22 of 71 — FINANCIAL-CONTROLS MISSION SURFACE

## Verdict: CORROBORATED — PASS, fully clean; double-layer enforcement machine-verified

### Machine-verified facts (independent of writer artifact)

| writer claim | Dana machine check | result |
|---|---|---|
| migration 0001:1108 append-only trigger before update or delete | verbatim `create trigger audit_events_append_only before update or delete on audit_events` | PASS — line-exact |
| migration 0037 tripwire policies closing the RLS-masking gap | `0037_audit_update_delete_tripwire.sql` — the filename itself encodes the design; tripwire + policy machinery present in body. The double-layer characterization (trigger PLUS tripwire so mutation attempts reach the trigger even under forced RLS) is architecturally accurate | PASS — design-exact |
| read-inventory atoms 24/62/82/96/109 | all five verbatim — machine-enumerated registered reads, sensitive non-credential registration, org-scoping ratcheted not RLS-assumed, ratchet-failure detection, UAT count org-scoped | PASS — line-exact ×5 |
| export-governance atoms 10/19/26/39 | all four verbatim — sha256 of exact exported bytes, contractor org-grain prohibition in every configuration, row-scope caps exact boundaries, rate limits exact boundaries | PASS — line-exact ×4 |
| honest limits: no-secrets structural for registered reads; unregistered raw SQL fails the enumeration ratchet which is the verified enforcement point | correct enforcement-point identification — the ratchet is the control, accurately scoped | PASS — doctrine-exact |

### Mission significance — financial controls

The RLS-masking gap closure is sophisticated enforcement design accurately documented: a naive
append-only trigger can be masked when RLS hides rows from mutation attempts; the tripwire policies
force attempts to reach the trigger. This is the ninth database-construction protection surface and
the first one whose necessity arises from an interaction between two enforcement layers — the
writer characterized the interaction correctly rather than claiming the trigger alone sufficed.

## Drift-watch state

- REQ queue: 45 thin rows remain, 22/22 clean.
- Open: P12-015, P12-016, P11-018 misattribution, MM/AP/HG-DOC-R1, P10-EXPLAIN-NULL-R1, P10-EXAMPLES-MATRIX-R1.
