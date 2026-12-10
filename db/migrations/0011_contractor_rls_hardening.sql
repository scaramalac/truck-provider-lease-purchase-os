-- Contractor-facing row-level security hardening: contractor actors are limited to their own records.

create or replace function contractor_visible(p_contractor_id uuid)
returns boolean
language sql
stable
as $$
  select app_actor_type() <> 'contractor' or p_contractor_id = app_current_contractor_id()
$$;

-- Direct contractor-owned tables.
do $$
declare table_name text;
begin
  foreach table_name in array array['contractors','contractor_users','contract_instances','equipment_assignments','workflow_instances','escrow_accounts'] loop
    execute format('drop policy if exists tenant_isolation on %I', table_name);
    execute format('create policy tenant_contractor_isolation on %I using ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and contractor_visible(%I)) with check ((app_actor_type() = ''system'' or organization_id = app_current_organization_id()) and contractor_visible(%I))', table_name, case when table_name = 'contractors' then 'id' else 'contractor_id' end, case when table_name = 'contractors' then 'id' else 'contractor_id' end);
  end loop;
end $$;

-- Purchase schedules inherit contractor ownership through their contract instance.
drop policy if exists tenant_isolation on purchase_schedules;
create policy purchase_schedules_tenant_contractor_isolation on purchase_schedules
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from contract_instances ci where ci.id = purchase_schedules.contract_instance_id and ci.organization_id = purchase_schedules.organization_id and ci.contractor_id = app_current_contractor_id()))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from contract_instances ci where ci.id = purchase_schedules.contract_instance_id and ci.organization_id = purchase_schedules.organization_id and ci.contractor_id = app_current_contractor_id()))
  );

-- Child tables whose contractor ownership is inherited.
drop policy if exists tenant_isolation on settlement_lines;
create policy settlement_lines_tenant_contractor_isolation on settlement_lines
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from settlement_statements ss where ss.id = settlement_lines.settlement_statement_id and ss.organization_id = settlement_lines.organization_id and ss.contractor_id = app_current_contractor_id()))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from settlement_statements ss where ss.id = settlement_lines.settlement_statement_id and ss.organization_id = settlement_lines.organization_id and ss.contractor_id = app_current_contractor_id()))
  );

drop policy if exists tenant_isolation on escrow_transactions;
create policy escrow_transactions_tenant_contractor_isolation on escrow_transactions
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from escrow_accounts ea where ea.id = escrow_transactions.escrow_account_id and ea.organization_id = escrow_transactions.organization_id and ea.contractor_id = app_current_contractor_id()))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from escrow_accounts ea where ea.id = escrow_transactions.escrow_account_id and ea.organization_id = escrow_transactions.organization_id and ea.contractor_id = app_current_contractor_id()))
  );

drop policy if exists tenant_isolation on escrow_interest_periods;
create policy escrow_interest_periods_tenant_contractor_isolation on escrow_interest_periods
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from escrow_accounts ea where ea.id = escrow_interest_periods.escrow_account_id and ea.organization_id = escrow_interest_periods.organization_id and ea.contractor_id = app_current_contractor_id()))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from escrow_accounts ea where ea.id = escrow_interest_periods.escrow_account_id and ea.organization_id = escrow_interest_periods.organization_id and ea.contractor_id = app_current_contractor_id()))
  );

drop policy if exists tenant_isolation on escrow_interest_postings;
create policy escrow_interest_postings_tenant_contractor_isolation on escrow_interest_postings
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from escrow_interest_periods eip join escrow_accounts ea on ea.id=eip.escrow_account_id and ea.organization_id=eip.organization_id where eip.id = escrow_interest_postings.escrow_interest_period_id and eip.organization_id = escrow_interest_postings.organization_id and ea.contractor_id = app_current_contractor_id()))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from escrow_interest_periods eip join escrow_accounts ea on ea.id=eip.escrow_account_id and ea.organization_id=eip.organization_id where eip.id = escrow_interest_postings.escrow_interest_period_id and eip.organization_id = escrow_interest_postings.organization_id and ea.contractor_id = app_current_contractor_id()))
  );

drop policy if exists tenant_isolation on purchase_payment_events;
create policy purchase_payment_events_tenant_contractor_isolation on purchase_payment_events
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ps.id = purchase_payment_events.purchase_schedule_id and ps.organization_id = purchase_payment_events.organization_id and ci.contractor_id = app_current_contractor_id()))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from purchase_schedules ps join contract_instances ci on ci.id=ps.contract_instance_id and ci.organization_id=ps.organization_id where ps.id = purchase_payment_events.purchase_schedule_id and ps.organization_id = purchase_payment_events.organization_id and ci.contractor_id = app_current_contractor_id()))
  );

drop policy if exists tenant_isolation on document_download_tokens;
create policy document_download_tokens_tenant_contractor_isolation on document_download_tokens
  using (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from document_objects d where d.id = document_download_tokens.document_object_id and d.organization_id = document_download_tokens.organization_id and d.contractor_id = app_current_contractor_id()))
  )
  with check (
    (app_actor_type() = 'system' or organization_id = app_current_organization_id())
    and (app_actor_type() <> 'contractor' or exists(select 1 from document_objects d where d.id = document_download_tokens.document_object_id and d.organization_id = document_download_tokens.organization_id and d.contractor_id = app_current_contractor_id()))
  );
