select set_config('app.actor_type','system',true);

alter table contractor_weekly_operating_records
  add constraint contractor_weekly_financial_components_complete
  check (
    expense_record_complete = false or (
      settlement_cash_cents is not null and
      outside_business_expense_cents is not null and
      financing_principal_cents is not null and
      financing_expense_cents is not null and
      refundable_reserve_contribution_cents is not null and
      depreciation_expense_cents is not null and
      other_current_payment_obligation_cents is not null
    )
  ) not valid;

update contractor_weekly_operating_records
set expense_record_complete = false,
    source_quality = case when source_quality = 'synthetic_validated' then 'synthetic_incomplete' else source_quality end
where expense_record_complete = true and (
  settlement_cash_cents is null or outside_business_expense_cents is null or financing_principal_cents is null or financing_expense_cents is null or refundable_reserve_contribution_cents is null or depreciation_expense_cents is null or other_current_payment_obligation_cents is null
);

alter table contractor_weekly_operating_records validate constraint contractor_weekly_financial_components_complete;
