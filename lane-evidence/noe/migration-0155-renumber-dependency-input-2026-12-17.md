# NOE — signature-0136 renumber target dependency input (2026-12-17)

**Status:** input to Arsen/migration steward only; no migration implemented. CTO `f26297b` retains signature immutability but requires forward renumbering before convergence.

## Static dependency finding: `0155` is plausible, subject to steward verification

Observed free canonical slots include `0155`, `0210`, `0216`–`0220`, and `0232`. `0155` is the first free slot in the canonical series.

Machine checks against current integration canon:

1. No migration after `0137` performs direct `insert into`, `update`, or `delete from` `signature_envelope_documents`; grep across `db/migrations/*.sql` finds no direct DML on that table. Therefore placing the immutability trigger at `0155` does not obviously break later migration-chain application.
2. `0137` does not reference `enforce_signature_envelope_document_immutability` or trigger `signature_envelope_documents_immutability`; it replaces/uses `enforce_single_active_signature_document_envelope` instead. No hard object dependency requires `0136` to precede `0137`.
3. `0224` references `signature_envelope_documents` for read/privilege/control-plane policy, not for direct evidence-row mutation. It does not obviously conflict with immutability enforcement.
4. During a fresh-chain apply, renumbering to `0155` creates a transient window where `0137` exists before immutability. Because no migration-chain rows are mutated in that window and no long-lived database depends on the synthetic intermediate state, this appears acceptable under the CTO synthetic-only lineage rationale.

## Required steward verification before accepting `0155`

- Confirm no runtime migration-owned seed/setup path mutates envelope documents after parent preparation in a way that would make canonical seeding fail once the trigger exists.
- Confirm exact trigger interaction with `0135`/`0137` active-envelope and parent-lock triggers under insert/update/delete ordering.
- Confirm canonical filename and schema-migration reconciliation treatment for any rehearsal database that already applied the main-line `0136` filename/hash.
- Fresh-chain validation must include the non-vacuous immutability probes currently in main `tests/unit/legal-lifecycle-operations.test.ts`, adapted to the integration fixture/control-plane shape.

This input does not authorize selecting `0155`; Arsen owns the final target under CTO `f26297b`.
