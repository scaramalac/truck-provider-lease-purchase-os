-- Link escrow/reserve subledger transactions to the settlement lines that created them.

alter table escrow_transactions
  add column if not exists settlement_line_id uuid,
  add column if not exists source_reference text;

do $$
begin
  if not exists (select 1 from pg_constraint where conname='escrow_transactions_settlement_line_fk') then
    alter table escrow_transactions
      add constraint escrow_transactions_settlement_line_fk
      foreign key (settlement_line_id, organization_id)
      references settlement_lines(id, organization_id);
  end if;
end $$;

create unique index if not exists escrow_transactions_settlement_line_unique
  on escrow_transactions(organization_id, settlement_line_id, transaction_type)
  where settlement_line_id is not null and transaction_type in ('contribution','correction');

create index if not exists escrow_transactions_source_reference_idx
  on escrow_transactions(organization_id, source_reference);
