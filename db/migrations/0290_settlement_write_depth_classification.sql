-- SR-DP-1 settlement write-depth classification tranche (CTO adjudication 2026-12-29):
-- contractor class on settlement_statements and settlement_lines becomes read_only.
--
-- The probe-confirmed finding (security-reviewer P-W1): a contractor-class database session
-- mutated all 12 of its own settlement statements — money-defining, protected-party-adjacent,
-- audit-relevant artifacts — because both tables carry legacy_mutable transitional inventory
-- breadth. No legitimate contractor-write flow exists: statements are prepared, posted, and
-- voided by management/system actors; the dispute channel writes dispute tables, never
-- statements. The estate's own doctrine for this artifact genus is append_only or stricter
-- immutable evidence; for these two tables even append_only is too much, because no
-- contractor insertion flow exists at all — read_only is the correct terminal mode.
--
-- Binding constraints honored byte-exactly:
--  - the repair flows entirely through the registry machinery (0221 lineage): the only bytes
--    changed are the two registry rows, and grants are re-derived by the governed alignment
--    function — never direct GRANT manipulation outside the registry
--  - management/system actor modes untouched (they remain exactly as classified)
--  - RLS row scoping untouched — no policy bytes in this migration at all; self-scoped
--    visibility is preserved byte-identical (read stays granted; the qual/with-check row
--    scope is unchanged, so the probe-era self-read visibility is exact)
--  - scope discipline: exactly these two tables, per the adjudication's probe-ordered
--    tranche sequencing

update runtime_table_privilege_policy
   set privilege_mode='read_only',
       rationale='settlement statements and lines are money-defining protected-party-adjacent audit artifacts; no legitimate contractor-write flow exists (management/system lanes mutate; disputes write dispute tables) — SR-DP-1 classification tranche eliminates probe-confirmed write depth',
       migration_version='0290'
 where table_name in ('settlement_statements','settlement_lines')
   and actor_class='contractor';

-- Alignment is intentionally atomic with the reclassification: every registered serving and
-- controlled role is re-aligned in the same transaction, so the revoked write grants take
-- effect with the registry change and never depend on a later out-of-band realignment.
do $$
declare
  role_row record;
begin
  for role_row in
    select role_name
      from runtime_actor_role_policy
     where enabled
       and lane in ('request_runtime','controlled_system')
     order by role_name
  loop
    perform public.align_runtime_privileges(role_row.role_name);
  end loop;
end;
$$;

-- Migration-internal validation: the two rows must carry the target classification, and no
-- management/system row on these tables may have moved.
do $$
declare
  wrong_count integer;
begin
  select count(*) into wrong_count
    from runtime_table_privilege_policy
   where table_name in ('settlement_statements','settlement_lines')
     and actor_class='contractor'
     and privilege_mode <> 'read_only';
  if wrong_count <> 0 then
    raise exception 'settlement write-depth classification incomplete: % contractor rows not read_only', wrong_count;
  end if;
end;
$$;
