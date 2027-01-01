-- ESIGN consent withdrawal ceremony (independent-track repair, CTO wave-2B composition
-- adjudication). The schema vocabulary ('withdrawn' action) and every consumer have been
-- withdrawal-aware since the foundation — the latest-record read pattern means a newer
-- withdrawn row revokes signing eligibility estate-wide with no consumer change. Exactly
-- one birth mutation was absent: no ceremony could write the withdrawal row. This migration
-- adds it as a governed definer copying the 0224 grant-ceremony shape exactly
-- (extension-not-invention), including the same actor/context validation family the wave-2B
-- definer-context-validation tranche will strengthen uniformly.
--
-- Document-access continuity is a read-plane invariant: no query in the estate gates
-- document visibility on current consent state, so records of acts already performed
-- survive withdrawal untouched. The withdrawal ceremony is as easy as the grant ceremony
-- (same portal, same affirmative-act structure), carries no fee or condition, and its
-- evidence row records the consequences disclosure ESIGN requires.

create or replace function legal_withdraw_contractor_consent(
  p_typed_legal_name text,
  p_consent_document_version text,
  p_withdrawal_affirmation boolean,
  p_identity_assertion boolean,
  p_ip_address_present boolean,
  p_user_agent_hash text
)
returns uuid
language plpgsql
security definer
set search_path = pg_catalog, public
as $$
declare
  v_actor text := public.app_session_actor_type();
  v_organization_id uuid := nullif(current_setting('app.organization_id', true), '')::uuid;
  v_contractor_id uuid := nullif(current_setting('app.contractor_id', true), '')::uuid;
  v_user_id uuid := nullif(current_setting('app.user_id', true), '')::uuid;
  v_typed_hash text;
  v_evidence jsonb;
  v_consent_id uuid;
begin
  if v_actor is distinct from 'contractor' then
    raise exception 'contractor consent withdrawal requires a contractor database actor';
  end if;
  if v_organization_id is null or v_contractor_id is null or v_user_id is null then
    raise exception 'contractor consent withdrawal requires organization, contractor, and authenticated user context';
  end if;
  if not p_withdrawal_affirmation or not p_identity_assertion then
    raise exception 'withdrawal affirmation and identity assertion must be separate affirmative acts';
  end if;
  if length(btrim(coalesce(p_typed_legal_name, ''))) < 2 then
    raise exception 'typed legal name is required for withdrawal identity evidence';
  end if;
  if length(btrim(coalesce(p_consent_document_version, ''))) = 0 then
    raise exception 'consent document version is required';
  end if;
  if p_user_agent_hash is not null and p_user_agent_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'user agent evidence must be a sha256 hex digest';
  end if;

  if not exists(
    select 1
      from contractor_users cu
      join users u on u.id = cu.user_id
     where cu.organization_id = v_organization_id
       and cu.contractor_id = v_contractor_id
       and cu.user_id = v_user_id
       and cu.portal_status = 'active'
       and u.status = 'active'
       and exists(
         select 1
           from organization_memberships om
          where om.organization_id = v_organization_id
            and om.user_id = v_user_id
            and om.membership_status = 'active'
       )
       and exists(
         select 1
           from user_roles ur
          where ur.organization_id = v_organization_id
            and ur.user_id = v_user_id
            and ur.role_code = 'contractor'
            and ur.revoked_at is null
       )
  ) then
    raise exception 'authenticated user is not active for this contractor';
  end if;

  -- The withdrawal requires a current grant: the latest consent record — the exact read
  -- pattern every consumer uses — must be a grant. Withdrawing twice, or withdrawing consent
  -- never given, is a keyed refusal — never a silent no-op — because the ceremony record is
  -- the legal evidence of the act.
  if coalesce((
    select ecr.action
      from electronic_consent_records ecr
     where ecr.organization_id = v_organization_id
       and ecr.contractor_id = v_contractor_id
       and ecr.consent_type = 'electronic_signatures'
     order by ecr.occurred_at desc, ecr.created_at desc
     limit 1
  ), '') <> 'granted' then
    raise exception 'no current affirmative consent grant exists to withdraw';
  end if;

  v_typed_hash := encode(digest(btrim(p_typed_legal_name), 'sha256'), 'hex');
  v_evidence := jsonb_build_object(
    'separateAffirmativeActs', jsonb_build_object(
      'withdrawalAffirmation', p_withdrawal_affirmation,
      'identityAssertion', p_identity_assertion
    ),
    'typedLegalNameSha256', v_typed_hash,
    'consequencesDisclosed', 'withdrawal stops new electronic signing only; documents already signed remain executed, effective and accessible; re-consent remains available at any time through the same portal; no fee or condition is imposed on withdrawal',
    'capture', jsonb_build_object(
      'ipAddressPresent', coalesce(p_ip_address_present, false),
      'userAgentHash', p_user_agent_hash
    )
  );

  insert into electronic_consent_records(
    organization_id, contractor_id, signatory_id, consent_type, consent_document_version,
    action, consent_method, intent_confirmed, evidence, occurred_at
  ) values (
    v_organization_id, v_contractor_id, null, 'electronic_signatures', p_consent_document_version,
    'withdrawn', 'typed_name_plus_withdrawal_affirmation', false, v_evidence, now()
  ) returning id into v_consent_id;

  insert into legal_workflow_events(organization_id, workflow_instance_id, event_type, actor_type, event_payload)
  select v_organization_id, wi.id, 'electronic_consent_withdrawn', 'contractor',
    jsonb_build_object('consentRecordId', v_consent_id, 'consentVersion', p_consent_document_version)
    from legal_workflow_instances wi
   where wi.organization_id = v_organization_id
     and wi.contractor_id = v_contractor_id
   order by wi.created_at desc
   limit 1;
  return v_consent_id;
end;
$$;

insert into public.runtime_security_definer_function_policy(
  function_identity, allow_runtime_execute,
  allow_management_execute, allow_contractor_execute, allow_system_execute, allow_anonymous_execute,
  rationale, migration_version
) values
  ('public.legal_withdraw_contractor_consent(text, text, boolean, boolean, boolean, text)', false, false, true, false, false, 'contractor electronic consent withdrawal enters only through controlled contractor signing function — withdrawal must be as easy as grant, never easier to keep than to leave', '0297')
on conflict(function_identity) do update set
  allow_runtime_execute=excluded.allow_runtime_execute,
  allow_management_execute=excluded.allow_management_execute,
  allow_contractor_execute=excluded.allow_contractor_execute,
  allow_system_execute=excluded.allow_system_execute,
  allow_anonymous_execute=excluded.allow_anonymous_execute,
  rationale=excluded.rationale,
  migration_version=excluded.migration_version;

revoke all on function public.legal_withdraw_contractor_consent(text, text, boolean, boolean, boolean, text) from public;
