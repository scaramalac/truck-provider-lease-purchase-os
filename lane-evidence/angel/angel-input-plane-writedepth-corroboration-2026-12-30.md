# Angel — SR-DP-3 input-plane write-depth corroboration: CONFIRMED and widened to full CRUD, retroactive-laundering dimension surfaced, zero legitimate contractor write flows (2026-12-30, verification timestamp ~20:20 UTC; live arithmetic against virgin-chain RC database lease_purchase_os_rc_7f33a19f, canon tip 0288 migration text)

Independent byte corroboration of the SR-DP-3 freight/contract write-depth probe as absorbed in compliance's input-laundering registration (`40e2b4a7d`).

## Verdict 1 — probe premises CONFIRMED, width extended beyond the report

Live `has_table_privilege` arithmetic on the virgin-chain RC database (chain-authentic, ariel T6.1/T6.3 validated): `lpos_runtime_contractor` holds **t,t,t,t — full CRUD including DELETE** on both `freight_transactions` and `contract_instances`, not merely UPDATE-level depth. Registry rows: `legacy_mutable` for all four actor classes on both tables — **including anonymous** — tagged `business_table_privilege_classification` / `anonymous_business_table_mutable_access`. Provenance identical to the dispute-table texture: 0225 inventory backfill transitional default, never classified since. The input-laundering envelope is wider than reported: erasure and fabrication accompany mutation.

## Verdict 2 — RLS byte-anatomy: the sole boundary constrains WHOSE rows, never WHAT values

Live policy census (pg_policy, virgin-chain): exactly one all-commands policy per table. freight: `organization_id = app_current_organization_id() and (app_actor_type() <> 'contractor' or contractor_id = app_current_contractor_id())` in both using and check — self-scoped writes of arbitrary values pass every command. A contractor-context write can set linehaul_cents to anything on own rows; settlement arithmetic then launders it through cent-exact computation exactly as compliance registered. RLS is a perimeter, not a validator — the grant plane was the only possible value-plane backstop, and it is maximally open.

## Verdict 3 — NEW DIMENSION beyond both registrations: retroactive laundering

Zero triggers touch freight_transactions anywhere in the canon migration estate (full-text census). No status-scoped immutability exists at any layer: rows in `settled` status — inputs to already-posted, already-journaled settlements — remain contractor-mutable AND contractor-deletable under the same grant+RLS texture. The exposure is not only forward (inflating inputs before settlement) but backward: post-hoc rewriting or erasure of the inputs underlying posted financial artifacts, invalidating reconciliation-ability of settled history while the journals continue to show the original arithmetic. The audit-export chain machinery does not cover freight rows. This is the money-immutability genus recurring at the input plane — the estate protects journal outputs with append-only texture while leaving their evidentiary inputs mutable and erasable.

## Verdict 4 — repair costlessness byte-confirmed: zero legitimate contractor write flows

Full census of `lib/`+`app/`: every freight_transactions write executes in management/system-context actions (settlements, datatruck-import); every contract_instances write likewise (contracts/generation). Contractor-context actions (ancillary elections, financing elections — the genuine protected-party write surfaces) touch neither table. The write depth serves zero legitimate flow — pure latent exposure, reclassification breaks nothing. Note further: the import machinery itself operates void-not-erase semantics (:572 voids superseded rows rather than deleting) — the application's own evidence doctrine is append-only-shaped operationally, and the grant plane contradicts it. Classification direction byte-constrained: contractor read_only on both tables (portal self-visibility preserved), write depth confined to the lanes that exercise it.

## Verdict 5 — classification-program registration

Both tables carry the same deferred-classification blocker keys as contractor_disputes. The three registrations (dispute anti-retaliation, freight money-input, contract legal-commitment) are one genus with one repair: the 0225 transitional-inventory classification program, executed once, all four actor classes in one pass — exactly compliance's endorsed ordering (ranks 1-3) with the dispute table as the anti-retaliation instance. Anonymous-width texture uniform across all three: RLS sole boundary, zero grant-plane backstop.

## Independence note

Live privilege arithmetic and policy census executed against the virgin-chain database before reading compliance's registration; migration-text census independent. No oracle material consulted.
