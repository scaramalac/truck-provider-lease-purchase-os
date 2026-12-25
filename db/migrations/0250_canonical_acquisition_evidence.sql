-- C-2 canon compliance: evidence-bound acquisition-cost linkage (spec C2-R1).
-- The canonical acquisition-cost basis is documented vehicle purchase cost plus documented
-- pre-sale reconditioning cost, each evidenced by an invoice or equivalent record retained
-- in the transaction file. The acquisition table already carries the exact cost components;
-- this migration adds the evidence linkage the canonical derivation requires. Columns are
-- nullable at rest so existing synthetic rows remain valid; canonical generation and
-- purchase-schedule creation fail closed at the application layer when evidence is absent.

alter table equipment_acquisition_records
  add column if not exists vehicle_purchase_evidence_document_id uuid,
  add column if not exists vehicle_purchase_evidence_reference text,
  add column if not exists vehicle_purchase_evidence_date date,
  add column if not exists reconditioning_evidence_document_id uuid,
  add column if not exists reconditioning_evidence_reference text,
  add column if not exists reconditioning_evidence_date date;

-- Evidence document references must resolve inside the organization when present.
do $$
begin
  if not exists (select 1 from pg_constraint where conname='equipment_acquisition_records_vehicle_evidence_fk') then
    alter table equipment_acquisition_records
      add constraint equipment_acquisition_records_vehicle_evidence_fk
      foreign key (vehicle_purchase_evidence_document_id, organization_id)
      references document_objects(id, organization_id);
  end if;
  if not exists (select 1 from pg_constraint where conname='equipment_acquisition_records_reconditioning_evidence_fk') then
    alter table equipment_acquisition_records
      add constraint equipment_acquisition_records_reconditioning_evidence_fk
      foreign key (reconditioning_evidence_document_id, organization_id)
      references document_objects(id, organization_id);
  end if;
end $$;

-- Evidence reference triples are all-or-nothing: a partial evidence citation is never
-- a valid evidentiary state. documentObjectId may be null only where an equivalent
-- external record reference is stable and dated (spec 5.4 permits evidenceType +
-- evidenceDate + evidenceReference with a document object id as the retrieval key).
alter table equipment_acquisition_records
  add constraint equipment_acquisition_records_vehicle_evidence_complete
  check (
    (vehicle_purchase_evidence_reference is null and vehicle_purchase_evidence_date is null)
    or (vehicle_purchase_evidence_reference is not null and btrim(vehicle_purchase_evidence_reference) <> '' and vehicle_purchase_evidence_date is not null)
  );
alter table equipment_acquisition_records
  add constraint equipment_acquisition_records_reconditioning_evidence_complete
  check (
    (reconditioning_evidence_reference is null and reconditioning_evidence_date is null)
    or (reconditioning_evidence_reference is not null and btrim(reconditioning_evidence_reference) <> '' and reconditioning_evidence_date is not null)
  );

-- Canonical transaction-shape enforcement for new v3 rows (spec 5.1/5.4/5.5).
-- Spec 5.1: remediation must remove the purchase-economics coercion for new canonical rows
-- rather than encoding forbidden walk-away economics as misleading zeros. The storage
-- columns therefore become nullable and the shape constraint re-imposes exact requirements
-- per transaction structure:
--   accelerated rows: cash price present, residual exactly 0, deferral exactly 2,
--     acceleratedOwnershipEconomics object present, walkawayLeaseTerms absent;
--   walk-away rows: purchase price/residual absent (NULL — never misleading zero
--     placeholders), walkawayLeaseTerms object present, acceleratedOwnershipEconomics absent.
-- v2 rows are immutable locked history and are not rewritten.
alter table contract_transaction_inputs alter column purchase_price_cents drop not null;
alter table contract_transaction_inputs alter column residual_amount_cents drop not null;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='contract_transaction_inputs_v3_canonical_shape') then
    alter table contract_transaction_inputs
      add constraint contract_transaction_inputs_v3_canonical_shape
      check (
        field_dictionary_version <> 'transaction-field-dictionary-v3-canon-compliance'
        or (
          case when payload ->> 'transactionType' = 'accelerated_lease_purchase' then
            purchase_price_cents is not null
            and residual_amount_cents = 0
            and startup_deferral_weeks = 2
            and jsonb_typeof(payload -> 'acceleratedOwnershipEconomics') = 'object'
            and not (payload ? 'walkawayLeaseTerms')
          when payload ->> 'transactionType' = 'walkaway_lease' then
            purchase_price_cents is null
            and residual_amount_cents is null
            and jsonb_typeof(payload -> 'walkawayLeaseTerms') = 'object'
            and not (payload ? 'acceleratedOwnershipEconomics')
          else false
          end
        )
      );
  end if;
end $$;
