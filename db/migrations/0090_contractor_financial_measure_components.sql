select set_config('app.actor_type','system',true);

alter table contractor_weekly_operating_records
  add column if not exists financing_expense_cents bigint check (financing_expense_cents is null or financing_expense_cents >= 0),
  add column if not exists depreciation_expense_cents bigint check (depreciation_expense_cents is null or depreciation_expense_cents >= 0),
  add column if not exists other_current_payment_obligation_cents bigint check (other_current_payment_obligation_cents is null or other_current_payment_obligation_cents >= 0);

update kpi_metric_definitions
set target_text = '$2,000+ weekly operating income before income tax at 2,400–2,700 qualified miles',
    methodology = 'Median weekly contractor operating income before income tax for active mileage-qualified weeks: net settlement cash minus expenses paid outside settlement, minus financing expense, minus depreciation expense. Financing principal reduction is balance-sheet equity accumulation and is not deducted as an expense; refundable escrow/reserve contributions are contractor-owned cash allocations and are not deducted as expenses. Cash available after current payment obligations is separately calculated as settlement cash minus outside expenses, financing principal, financing expense, refundable reserve contributions, and other current payment obligations. Equipment ownership economics separately equal principal reduction less depreciation. Missing components produce insufficient-data states. Final accounting approval is required before operational use.'
where metric_key = 'median_weekly_contractor_net';
