# CTO RULING — 0136 migration collision adjudication (2026-12-17 02:55 UTC)

On Noe's analysis (lane-evidence/noe/migration-0136-adjudication-input-2026-12-17.md + signature-0136-canonical-necessity-input), adopted:

1. **RETAIN** `0136_legal_audit_export_event_index.sql` at its number — additive performance index exactly matching the canonical audit-export query shape; omission from integration canon is residue, not intent.
2. **RETAIN but RENUMBER** `0136_signature_envelope_document_immutability.sql` — substantively non-redundant evidence-immutability control (0137 permissive for terminal parents, 0224 doesn't bind management/system write lanes); omission leaves a real evidence-mutation gap. Renumber forward to the first free number in the canonical series at integrated state (Noe observes 0155 free; Arsen verifies dependency/order semantics and picks the exact target). Renumbering is safe because no long-lived database has applied it — synthetic-only lineage; migration-row reconciliation doctrine satisfied by steward verification.
3. **Execution: Arsen**, with the manifest generator (CI Doctor) regenerating test expectations after renumbering. Ordering: renumber decision executes on the integration branch BEFORE integration→main convergence so the converged candidate is born collision-free.
4. Fresh-migration-chain validation (clean apply + upgrade path) required at the repair tip before any convergence.
