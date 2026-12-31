-- Stale-draft over-recovery closure (three-lane convergent finding, certification
-- delta-700): negative-balance recovery lines crystallize at draft-creation time from
-- outstanding-as-of-creation. Before this migration, posting executed ZERO revalidation —
-- two in-flight drafts against one obligation could both post, driving derived outstanding
-- negative: deduction beyond documented basis, the first money-plane inversion vector in
-- the repair wave. Ordinary draft latency sufficed; no adversarial intent required.
--
-- The repair mirrors the protected-floor plane's own template: a posting-time assertion
-- invoked inside the posting transaction. The assertion is deliberately UNCLAMPED — the
-- outstanding oracle's greatest(0,...) clamp is correct for protected-party display but
-- would mask overflow exactly where the check must look (clamp-masking composition,
-- gino). Over-consumption throws; the posting transaction rolls back in full.
--
-- Refusal shape: keyed refusal — the exception message carries the stable machine-parseable
-- token 'negative-balance-over-consumption' so request lanes can classify without
-- substring-scraping English prose, plus cent-exact magnitudes for the operator.
create or replace function assert_settlement_negative_balance_posting_integrity(p_statement_id uuid)
returns void
language plpgsql
security invoker
set search_path = pg_catalog, public
as $$
declare
  statement_row record;
  violating record;
begin
  select ss.organization_id, ss.contractor_id into statement_row
    from settlement_statements ss
   where ss.id = p_statement_id;
  if not found then
    raise exception 'settlement statement not found for negative-balance integrity assertion';
  end if;
  -- Lineage integrity: recovery lines must reference obligations of the same contractor.
  -- Cross-contractor lineage would silently transfer one contractor's documented obligation
  -- capacity to another's deduction stream.
  if exists (
    select 1
      from settlement_lines sl
      join settlement_negative_balances b
        on b.organization_id = sl.organization_id
       and b.id = sl.negative_balance_id
     where sl.organization_id = statement_row.organization_id
       and sl.settlement_statement_id = p_statement_id
       and sl.line_type = 'negative_balance_recovery'
       and sl.negative_balance_id is not null
       and b.contractor_id <> statement_row.contractor_id
  ) then
    raise exception 'settlement posting blocked: negative-balance-lineage-contractor-mismatch — recovery line references an obligation belonging to a different contractor';
  end if;
  -- Over-consumption integrity, unclamped arithmetic: total consumption across ALL posted
  -- statements (this statement included — the assertion runs inside the posting transaction
  -- after the status transition; a throw rolls the whole transaction back) must never
  -- exceed the documented original obligation. Consumption lines are negative-amount
  -- deduction lines, so -amount_cents is the consumed magnitude.
  for violating in
    select b.id balance_id,
           b.original_amount_cents,
           sum(-sl.amount_cents)::integer total_consumed_cents
      from settlement_lines sl
      join settlement_statements ss
        on ss.organization_id = sl.organization_id
       and ss.id = sl.settlement_statement_id
      join settlement_negative_balances b
        on b.organization_id = sl.organization_id
       and b.id = sl.negative_balance_id
     where sl.organization_id = statement_row.organization_id
       and sl.line_type = 'negative_balance_recovery'
       and ss.status = 'posted'
       and sl.negative_balance_id in (
         select distinct sl2.negative_balance_id
           from settlement_lines sl2
          where sl2.organization_id = statement_row.organization_id
            and sl2.settlement_statement_id = p_statement_id
            and sl2.line_type = 'negative_balance_recovery'
            and sl2.negative_balance_id is not null
       )
     group by b.id, b.original_amount_cents
    having sum(-sl.amount_cents) > b.original_amount_cents
  loop
    raise exception 'settlement posting blocked: negative-balance-over-consumption — recovery consumption of % cents would exceed the documented obligation of % cents on negative balance %; correct or reverse the conflicting recovery lines before posting',
      violating.total_consumed_cents, violating.original_amount_cents, violating.balance_id;
  end loop;
end;
$$;
-- Security-invoker assertion helper in the exact class of
-- assert_settlement_floor_posting_integrity: no grants — invoked inside governed posting
-- transactions as the calling runtime role, never executable as a direct request lane.
