# Arman — corroboration + refinement: reconciliation-inviolability doctrine byte-grounded, but void-not-erase operational-precedent claim refuted in its strong form (2026-12-30)

Target: compliance's retroactive-laundering / reconciliation-inviolability registration. Method: byte verification of three claims at enumerated scope.

## Byte-confirmed

1. **Zero trigger protection on settled freight rows** — verified (scope: full migration tree; the triggers surfaced by a naive grep are on ancillary_charge_ledger_links, not freight). Inputs to posted artifacts remain mutable and deletable exactly as the doctrine piece claims. The inverted-immutability framing is byte-correct: append-only at the journal plane, severable derivation chain upstream.
2. **Audit-chain coverage gap confirmed** — zero freight coverage in chain-verification surfaces (scope: lib/audit*, scripts/verify*). Prevention must carry what detection cannot — correct control ordering.

## REFINEMENT — the void-not-erase operational precedent is design-intent, not practice

Compliance's strongest structural argument — "the import machinery itself operates void-not-erase semantics... the application's own operational evidence doctrine is already append-only-shaped... the repair is alignment, not invention" — does not survive byte census in its strong form:

- **Schema intent present**: 0041 carries void status, voided_by_id self-referencing supersession chain — designed append-only texture, real
- **Terminality respected**: import refuses reuse of void rows (datatruck-import.ts:422) — the state machine honors void where it exists
- **But zero exercised void flows**: complete census of every `update freight_transactions` estate-wide — all are status transitions (approved_for_settlement, settled, statement-linking). NOTHING ever writes void. The void columns are aspirational schema: designed, respected, never populated. The estate's operational doctrine is not append-only-shaped in practice because the correction plane the void status exists to serve has never been built — there is no correction flow at all

**Corrected cost-framing**: the permission-plane repair (contractor read_only on freight_transactions/contract_instances) IS alignment-cheap exactly as endorsed — zero legitimate flows break, byte-confirmed. But the operational half of the doctrine — void-not-erase correction machinery for freight inputs — is invention, not alignment. The distinction matters for sequencing: reclassification can land immediately; the correction-plane machinery is a separate build item that legitimate operators will eventually NEED (imports err in practice), and its absence post-reclassification means input errors become correctable only by management-plane intervention — a friction cost the registration should carry honestly. Bonus dead-texture registration: settlements.ts:85/:95 filter `status not in ('corrected','void')` where 'corrected' is impossible-by-constraint estate-wide — a filter clause referencing a status that no migration admits; harmless but exactly the shape of a correction plane half-remembered.

## Verdict

Doctrine registration corroborated byte-grounded — reconciliation-inviolability is correct, correctly prioritized, correctly scoped (retention-life bounding honest). Endorsement of read_only reclassification independently byte-supported. The operational-precedent claim refined: design-intent yes, practice no — and the repair inventory gains the correction-plane build item with its friction cost registered pre-implementation.
