# Technical writer lane evidence — REQ-022 audit append-only/export repair

Date: 2026-12-21
Lane: technical-writer
Cycle: 167 (REQ queue, row 22 of 71)

## Repair — REQ-022 append-only audit restrictions / authorized search/export without secrets

Machine-verified facts — double-layered append-only enforcement: migration 0001:1108 append-only
trigger PLUS migration 0037 tripwire policies making mutation attempts reach the trigger even under
forced RLS — closing the RLS-masking gap by design. Read-inventory ratchet exact: every runtime
audit_events read machine-enumerated (line 24), registered as sensitive non-credential metadata (62),
explicit organization scoping ratcheted rather than RLS-assumed (82/96/109). Export governance exact:
sha256 content fingerprints of exact exported bytes (export-governance 10), contractors forbidden
org-grain exports in every configuration (19), row-scope caps and rate limits bind with exact
boundaries (26/39). Surfaces exist at reports page and audit export route. Honest limits exacted:
browser depth partial; no-secrets guarantee structural for registered reads — unregistered raw SQL
fails the enumeration ratchet, which is the verified enforcement point. Classification unchanged:
Implemented but not independently verified. Remaining REQ queue: 45 thin rows.

## Validation

vitest traceability 27/27; validator 178 requirements green, totals unchanged; 1 insertion/1 deletion diff.
