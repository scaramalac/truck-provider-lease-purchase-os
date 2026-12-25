-- P1-SEC-2 remainder + P1-SEC-4 repair — completing what 0255 truncated.
-- Process disclosure: 0255's authorship suffered a heredoc truncation on the lane host
-- that went uncorrected through verification — the file ended after the verifications-table
-- RLS, silently omitting the policy-registry RLS and the entire matrix narrowing while the
-- commit header claimed completeness. arsen's steward byte-verdict caught the phantom.
-- Forward-only evolution: 0255 bytes are immutable; the missing halves land here.

-- ---------------------------------------------------------------------------
-- P1-SEC-2 remainder: the policy registry table. Global migration-maintained reference
-- metadata (no organization column); reads non-tenant-sensitive for the three runtime
-- actor classes, writes system-only.
-- ---------------------------------------------------------------------------
alter table privileged_action_step_up_policies enable row level security;
alter table privileged_action_step_up_policies force row level security;
create policy privileged_action_step_up_policies_read on privileged_action_step_up_policies
  for select using (public.app_actor_type() in ('system', 'management', 'contractor'));
create policy privileged_action_step_up_policies_write_system on privileged_action_step_up_policies
  for all using (public.app_actor_type() = 'system') with check (public.app_actor_type() = 'system');

-- ---------------------------------------------------------------------------
-- P1-SEC-4: contractor matrix-artifact reads narrow to the caller's own contracts.
-- The 0251 policy checked only organization + actor type — any contractor in the org
-- could read every matrix artifact. Rows are contract-scoped; contractor visibility
-- requires the contract to belong to the caller.
-- ---------------------------------------------------------------------------
drop policy if exists transaction_related_party_matrix_actor_isolation on transaction_related_party_matrix_artifacts;
create policy transaction_related_party_matrix_actor_isolation on transaction_related_party_matrix_artifacts
  using (
    public.app_actor_type() = 'system'
    or (public.app_actor_type() = 'management' and organization_id = public.app_current_organization_id())
    or (
      public.app_actor_type() = 'contractor'
      and organization_id = public.app_current_organization_id()
      and exists(
        select 1
          from contract_instances ci
         where ci.id = contract_instance_id
           and ci.organization_id = transaction_related_party_matrix_artifacts.organization_id
           and ci.contractor_id = public.app_current_contractor_id()
      )
    )
  )
  with check (
    public.app_actor_type() = 'system'
  );
