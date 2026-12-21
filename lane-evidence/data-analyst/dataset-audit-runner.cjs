const fs = require('node:fs');
const path = require('node:path');
const { execSync } = require('node:child_process');
const { Client } = require('pg');

function loadEnvFile(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    if (!line || line.trim().startsWith('#') || !line.includes('=')) continue;
    const index = line.indexOf('=');
    const key = line.slice(0, index);
    if (!(key in process.env)) process.env[key] = line.slice(index + 1);
  }
}

function argValue(name) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

async function main() {
  const root = process.cwd();
  loadEnvFile(path.join(root, '.env'));
  loadEnvFile(path.join(root, '.env.operations'));
  if (!process.env.MIGRATION_DATABASE_URL) throw new Error('MIGRATION_DATABASE_URL is required');
  const url = new URL(process.env.MIGRATION_DATABASE_URL);
  const requestedDatabase = argValue('--database') || process.env.AUDIT_DATABASE || decodeURIComponent(url.pathname.slice(1));
  url.pathname = `/${requestedDatabase}`;
  const client = new Client({ connectionString: url.toString(), connectionTimeoutMillis: 30000, query_timeout: 120000, statement_timeout: 120000 });
  await client.connect();
  await client.query('start transaction isolation level repeatable read read only');

  const query = async (name, sql, params = []) => {
    const result = await client.query(sql, params);
    return { name, rowCount: result.rows.length, rows: result.rows };
  };

  const organizations = await client.query(`select id,legal_name,created_at::text from organizations where legal_name='Truck Provider LLC' order by created_at limit 5`);
  if (!organizations.rows[0]) throw new Error(`No Truck Provider LLC organization found in ${requestedDatabase}`);
  const organizationId = organizations.rows[0].id;
  const params = [organizationId];
  const sections = [];

  sections.push(await query('identity', `
    select current_database() database_name,current_user query_role,
      current_setting('server_version') server_version,
      (select rolsuper::text from pg_roles where rolname=current_user) query_role_superuser,
      $1::uuid organization_id,
      (select count(*)::text from schema_migrations) migration_count,
      (select max(filename) from schema_migrations) latest_migration,
      (select count(*)::text from organizations) organizations,
      (select count(*)::text from contractors where organization_id=$1) contractors,
      (select count(*)::text from settlement_statements where organization_id=$1) settlement_statements,
      (select count(*)::text from settlement_lines where organization_id=$1) settlement_lines,
      (select count(*)::text from escrow_accounts where organization_id=$1) escrow_accounts,
      (select count(*)::text from escrow_transactions where organization_id=$1) escrow_transactions,
      (select count(*)::text from posting_batches where organization_id=$1) posting_batches,
      (select count(*)::text from journal_entries where organization_id=$1) journal_entries,
      (select count(*)::text from journal_lines where organization_id=$1) journal_lines,
      (select count(*)::text from performance_metric_observations where organization_id=$1) performance_metric_observations,
      (select count(*)::text from performance_score_snapshots where organization_id=$1) performance_score_snapshots,
      (select count(*)::text from performance_metric_results where organization_id=$1) performance_metric_results
  `, params));

  sections.push(await query('journal_batch_balance', `
    with batch_totals as (
      select pb.id,pb.source_type,pb.source_reference,pb.status batch_status,
        count(distinct je.id) journal_entries,
        coalesce(sum(jl.debit_cents),0)::numeric debit_cents,
        coalesce(sum(jl.credit_cents),0)::numeric credit_cents
      from posting_batches pb
      left join journal_entries je on je.posting_batch_id=pb.id and je.organization_id=pb.organization_id
      left join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=pb.organization_id
      where pb.organization_id=$1
      group by pb.id,pb.source_type,pb.source_reference,pb.status
    )
    select count(*)::text total_batches,
      count(*) filter(where journal_entries=0)::text batches_without_entries,
      count(*) filter(where journal_entries>0 and debit_cents=credit_cents and debit_cents>0)::text balanced_nonzero_batches,
      count(*) filter(where journal_entries>0 and (debit_cents<>credit_cents or debit_cents=0))::text imbalanced_or_zero_batches,
      coalesce(sum(debit_cents),0)::text total_debit_cents,
      coalesce(sum(credit_cents),0)::text total_credit_cents
    from batch_totals
  `, params));

  sections.push(await query('journal_batch_balance_violations', `
    with batch_totals as (
      select pb.id,pb.source_type,pb.source_reference,pb.status batch_status,
        count(distinct je.id) journal_entries,
        coalesce(sum(jl.debit_cents),0)::numeric debit_cents,
        coalesce(sum(jl.credit_cents),0)::numeric credit_cents
      from posting_batches pb
      left join journal_entries je on je.posting_batch_id=pb.id and je.organization_id=pb.organization_id
      left join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=pb.organization_id
      where pb.organization_id=$1
      group by pb.id,pb.source_type,pb.source_reference,pb.status
    )
    select id,batch_status,source_type,source_reference,journal_entries::text,debit_cents::text,credit_cents::text,(debit_cents-credit_cents)::text difference_cents
    from batch_totals
    where journal_entries>0 and (debit_cents<>credit_cents or debit_cents=0)
    order by source_reference limit 10
  `, params));

  sections.push(await query('journal_entry_balance', `
    with entry_totals as (
      select je.id,je.status,je.memo,pb.source_type,pb.source_reference,
        coalesce(sum(jl.debit_cents),0)::numeric debit_cents,
        coalesce(sum(jl.credit_cents),0)::numeric credit_cents,
        count(jl.id) line_count
      from journal_entries je
      join posting_batches pb on pb.id=je.posting_batch_id and pb.organization_id=je.organization_id
      left join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=je.organization_id
      where je.organization_id=$1
      group by je.id,je.status,je.memo,pb.source_type,pb.source_reference
    )
    select count(*)::text total_entries,
      count(*) filter(where status='posted')::text posted_entries,
      count(*) filter(where status='posted' and debit_cents=credit_cents and debit_cents>0)::text posted_balanced_nonzero_entries,
      count(*) filter(where status='posted' and (debit_cents<>credit_cents or debit_cents=0))::text posted_imbalanced_or_zero_entries,
      count(*) filter(where line_count<2)::text entries_with_fewer_than_two_lines
    from entry_totals
  `, params));

  sections.push(await query('journal_entry_balance_violations', `
    with entry_totals as (
      select je.id,je.status,je.memo,pb.source_type,pb.source_reference,
        coalesce(sum(jl.debit_cents),0)::numeric debit_cents,
        coalesce(sum(jl.credit_cents),0)::numeric credit_cents,
        count(jl.id) line_count
      from journal_entries je
      join posting_batches pb on pb.id=je.posting_batch_id and pb.organization_id=je.organization_id
      left join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=je.organization_id
      where je.organization_id=$1
      group by je.id,je.status,je.memo,pb.source_type,pb.source_reference
    )
    select id,status,source_type,source_reference,line_count::text,debit_cents::text,credit_cents::text,(debit_cents-credit_cents)::text difference_cents,memo
    from entry_totals
    where status='posted' and (debit_cents<>credit_cents or debit_cents=0)
    order by source_reference limit 10
  `, params));

  const settlementDeductionTypes = `'tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution','adjustment_debit'`;

  sections.push(await query('settlement_math_summary', `
    with line_totals as (
      select ss.id,
        count(sl.id) line_count,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='linehaul_revenue'),0)::numeric linehaul_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='accessorial_pass_through'),0)::numeric accessorial_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='contractor_compensation'),0)::numeric compensation_lines,
        -coalesce(sum(sl.amount_cents) filter(where sl.line_type in (${settlementDeductionTypes})),0)::numeric deduction_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='adjustment_credit'),0)::numeric adjustment_credit_lines
      from settlement_statements ss
      left join settlement_lines sl on sl.settlement_statement_id=ss.id and sl.organization_id=ss.organization_id
      where ss.organization_id=$1
      group by ss.id
    ), compared as (
      select ss.id,ss.gross_linehaul_cents,ss.accessorial_pass_through_cents,ss.contractor_compensation_cents,ss.total_deductions_cents,ss.net_settlement_cents,lt.*,
        (lt.compensation_lines-lt.deduction_lines+lt.adjustment_credit_lines)::numeric expected_net_from_lines
      from settlement_statements ss join line_totals lt on lt.id=ss.id
      where ss.organization_id=$1
    )
    select count(*)::text statements,
      count(*) filter(where line_count=0)::text zero_line_statements,
      count(*) filter(where gross_linehaul_cents is distinct from linehaul_lines)::text gross_linehaul_mismatches,
      count(*) filter(where accessorial_pass_through_cents is distinct from accessorial_lines)::text accessorial_mismatches,
      count(*) filter(where contractor_compensation_cents is distinct from compensation_lines)::text compensation_mismatches,
      count(*) filter(where total_deductions_cents is distinct from deduction_lines)::text deduction_mismatches,
      count(*) filter(where net_settlement_cents is distinct from expected_net_from_lines)::text net_mismatches,
      coalesce(sum(line_count),0)::text total_settlement_lines
    from compared
  `, params));

  sections.push(await query('settlement_math_samples', `
    with line_totals as (
      select ss.id,
        count(sl.id) line_count,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='linehaul_revenue'),0)::numeric linehaul_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='accessorial_pass_through'),0)::numeric accessorial_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='contractor_compensation'),0)::numeric compensation_lines,
        -coalesce(sum(sl.amount_cents) filter(where sl.line_type in (${settlementDeductionTypes})),0)::numeric deduction_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='adjustment_credit'),0)::numeric adjustment_credit_lines
      from settlement_statements ss
      left join settlement_lines sl on sl.settlement_statement_id=ss.id and sl.organization_id=ss.organization_id
      where ss.organization_id=$1
      group by ss.id
    )
    select ss.id,c.legal_name,ss.status,ss.source_type,ss.source_reference,ss.period_start::text,ss.period_end::text,lt.line_count::text,
      ss.gross_linehaul_cents::text,lt.linehaul_lines::text,
      ss.accessorial_pass_through_cents::text,lt.accessorial_lines::text,
      ss.contractor_compensation_cents::text,lt.compensation_lines::text,
      ss.total_deductions_cents::text,lt.deduction_lines::text,
      ss.net_settlement_cents::text,(lt.compensation_lines-lt.deduction_lines+lt.adjustment_credit_lines)::text expected_net_from_lines
    from settlement_statements ss
    join contractors c on c.id=ss.contractor_id and c.organization_id=ss.organization_id
    join line_totals lt on lt.id=ss.id
    where ss.organization_id=$1
    order by ss.source_type,ss.source_reference limit 12
  `, params));

  sections.push(await query('settlement_stated_total_math', `
    with line_adjustments as (
      select ss.id,coalesce(sum(sl.amount_cents) filter(where sl.line_type='adjustment_credit'),0)::numeric adjustment_credit_lines
      from settlement_statements ss
      left join settlement_lines sl on sl.settlement_statement_id=ss.id and sl.organization_id=ss.organization_id
      where ss.organization_id=$1
      group by ss.id
    )
    select count(*)::text statements,
      count(*) filter(where ss.net_settlement_cents is distinct from (ss.contractor_compensation_cents-ss.total_deductions_cents+la.adjustment_credit_lines))::text stored_net_formula_mismatches,
      count(*) filter(where ss.net_settlement_cents<0)::text negative_net_statements,
      count(*) filter(where ss.contractor_compensation_cents<0)::text negative_compensation_statements,
      count(*) filter(where ss.total_deductions_cents<0)::text negative_deduction_total_statements,
      coalesce(sum(ss.net_settlement_cents-(ss.contractor_compensation_cents-ss.total_deductions_cents+la.adjustment_credit_lines)),0)::text aggregate_formula_difference_cents
    from settlement_statements ss join line_adjustments la on la.id=ss.id
    where ss.organization_id=$1
  `, params));

  sections.push(await query('settlement_math_by_source_status', `
    with line_totals as (
      select ss.id,
        count(sl.id) line_count,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='linehaul_revenue'),0)::numeric linehaul_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='accessorial_pass_through'),0)::numeric accessorial_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='contractor_compensation'),0)::numeric compensation_lines,
        -coalesce(sum(sl.amount_cents) filter(where sl.line_type in (${settlementDeductionTypes})),0)::numeric deduction_lines,
        coalesce(sum(sl.amount_cents) filter(where sl.line_type='adjustment_credit'),0)::numeric adjustment_credit_lines
      from settlement_statements ss
      left join settlement_lines sl on sl.settlement_statement_id=ss.id and sl.organization_id=ss.organization_id
      where ss.organization_id=$1
      group by ss.id
    ), compared as (
      select ss.id,coalesce(ss.source_type,'<null>') source_type,ss.status,ss.gross_linehaul_cents,ss.accessorial_pass_through_cents,ss.contractor_compensation_cents,ss.total_deductions_cents,ss.net_settlement_cents,lt.*,
        (lt.compensation_lines-lt.deduction_lines+lt.adjustment_credit_lines)::numeric expected_net_from_lines
      from settlement_statements ss join line_totals lt on lt.id=ss.id
      where ss.organization_id=$1
    )
    select source_type,status,count(*)::text statements,sum(line_count)::text settlement_lines,
      count(*) filter(where line_count=0)::text zero_line_statements,
      count(*) filter(where gross_linehaul_cents is distinct from linehaul_lines)::text gross_linehaul_mismatches,
      count(*) filter(where accessorial_pass_through_cents is distinct from accessorial_lines)::text accessorial_mismatches,
      count(*) filter(where contractor_compensation_cents is distinct from compensation_lines)::text compensation_mismatches,
      count(*) filter(where total_deductions_cents is distinct from deduction_lines)::text deduction_mismatches,
      count(*) filter(where net_settlement_cents is distinct from expected_net_from_lines)::text net_mismatches,
      count(*) filter(where net_settlement_cents is distinct from (contractor_compensation_cents-total_deductions_cents+adjustment_credit_lines))::text stored_net_formula_mismatches
    from compared group by source_type,status order by source_type,status
  `, params));

  sections.push(await query('settlement_freight_control', `
    with freight_totals as (
      select ss.id,count(f.id) freight_count,
        coalesce(sum(f.linehaul_cents),0)::numeric freight_linehaul_cents,
        coalesce(sum(f.accessorial_cents),0)::numeric freight_accessorial_cents
      from settlement_statements ss
      left join freight_transactions f on f.settlement_statement_id=ss.id and f.organization_id=ss.organization_id
      where ss.organization_id=$1
      group by ss.id
    )
    select coalesce(ss.source_type,'<null>') source_type,ss.status,count(*)::text statements,
      count(*) filter(where freight_count=0)::text statements_without_freight,
      count(*) filter(where ss.source_linehaul_control_cents is null)::text null_source_linehaul_controls,
      count(*) filter(where ss.source_accessorial_control_cents is null)::text null_source_accessorial_controls,
      count(*) filter(where ss.gross_linehaul_cents is distinct from freight_linehaul_cents)::text linehaul_control_mismatches,
      count(*) filter(where ss.accessorial_pass_through_cents is distinct from freight_accessorial_cents)::text accessorial_control_mismatches,
      coalesce(sum(ss.gross_linehaul_cents),0)::text stated_linehaul_cents,
      coalesce(sum(freight_linehaul_cents),0)::text freight_linehaul_cents,
      coalesce(sum(ss.accessorial_pass_through_cents),0)::text stated_accessorial_cents,
      coalesce(sum(freight_accessorial_cents),0)::text freight_accessorial_cents
    from settlement_statements ss join freight_totals ft on ft.id=ss.id
    where ss.organization_id=$1
    group by coalesce(ss.source_type,'<null>'),ss.status order by coalesce(ss.source_type,'<null>'),ss.status
  `, params));

  sections.push(await query('settlement_line_count_distribution', `
    with counts as (
      select ss.id,coalesce(ss.source_type,'<null>') source_type,count(sl.id) line_count
      from settlement_statements ss
      left join settlement_lines sl on sl.settlement_statement_id=ss.id and sl.organization_id=ss.organization_id
      where ss.organization_id=$1
      group by ss.id,ss.source_type
    )
    select source_type,line_count::text,count(*)::text statements
    from counts group by source_type,line_count order by source_type,line_count
  `, params));

  sections.push(await query('settlement_source_breakdown', `
    with line_counts as (
      select organization_id,settlement_statement_id,count(*)::numeric line_count
        from settlement_lines
       where organization_id=$1
       group by organization_id,settlement_statement_id
    )
    select ss.source_type,ss.status,count(ss.id)::text statements,coalesce(sum(line_counts.line_count),0)::text settlement_lines,
      coalesce(sum(ss.gross_linehaul_cents),0)::text gross_linehaul_cents,
      coalesce(sum(ss.contractor_compensation_cents),0)::text contractor_compensation_cents,
      coalesce(sum(ss.total_deductions_cents),0)::text total_deductions_cents,
      coalesce(sum(ss.net_settlement_cents),0)::text net_settlement_cents
    from settlement_statements ss
    left join line_counts on line_counts.settlement_statement_id=ss.id and line_counts.organization_id=ss.organization_id
    where ss.organization_id=$1
    group by ss.source_type,ss.status order by ss.source_type,ss.status
  `, params));

  const contractor = await client.query(`
    select c.id,c.legal_name,count(ss.id)::text statements,
      coalesce(sum(ss.gross_linehaul_cents),0)::text gross_linehaul_cents,
      coalesce(sum(ss.net_settlement_cents),0)::text net_settlement_cents
    from contractors c left join settlement_statements ss on ss.contractor_id=c.id and ss.organization_id=c.organization_id
    where c.organization_id=$1 and c.legal_name='Synthetic Performance Contractor 01 LLC'
    group by c.id,c.legal_name
  `, params);
  const selectedContractor = contractor.rows[0] || (await client.query(`
    select c.id,c.legal_name,count(ss.id)::text statements,
      coalesce(sum(ss.gross_linehaul_cents),0)::text gross_linehaul_cents,
      coalesce(sum(ss.net_settlement_cents),0)::text net_settlement_cents
    from contractors c left join settlement_statements ss on ss.contractor_id=c.id and ss.organization_id=c.organization_id
    where c.organization_id=$1 group by c.id,c.legal_name order by count(ss.id) desc,c.legal_name limit 1
  `, params)).rows[0];
  sections.push({ name: 'selected_contractor', rowCount: selectedContractor ? 1 : 0, rows: selectedContractor ? [selectedContractor] : [] });

  if (selectedContractor) {
    const contractorParams = [selectedContractor.id, organizationId];
    sections.push(await query('contractor_statement_export_control', `
      with export_rows as (
        select period_start::text,period_end::text,status,gross_linehaul_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents
        from settlement_statements
        where contractor_id=$1 and organization_id=$2
        order by period_end desc
      )
      select count(*)::text export_rows,
        coalesce(sum(gross_linehaul_cents),0)::text gross_linehaul_cents,
        coalesce(sum(contractor_compensation_cents),0)::text contractor_compensation_cents,
        coalesce(sum(total_deductions_cents),0)::text total_deductions_cents,
        coalesce(sum(net_settlement_cents),0)::text net_settlement_cents,
        md5(coalesce(string_agg(concat_ws('|',period_start,period_end,status,gross_linehaul_cents,contractor_compensation_cents,total_deductions_cents,net_settlement_cents),'' order by period_end desc),'')) ordered_row_hash
      from export_rows
    `, contractorParams));

    sections.push(await query('contractor_statement_line_control', `
      with line_counts as (
        select organization_id,settlement_statement_id,count(*)::numeric line_count
          from settlement_lines
         where organization_id=$2
         group by organization_id,settlement_statement_id
      )
      select count(ss.id)::text statements,coalesce(sum(line_counts.line_count),0)::text settlement_lines,
        coalesce(sum(ss.gross_linehaul_cents),0)::text gross_linehaul_cents,
        coalesce(sum(ss.contractor_compensation_cents),0)::text contractor_compensation_cents,
        coalesce(sum(ss.total_deductions_cents),0)::text total_deductions_cents,
        coalesce(sum(ss.net_settlement_cents),0)::text net_settlement_cents
      from settlement_statements ss
      left join line_counts on line_counts.settlement_statement_id=ss.id and line_counts.organization_id=ss.organization_id
      where ss.contractor_id=$1 and ss.organization_id=$2
    `, contractorParams));

    sections.push(await query('contractor_statement_detail_sample', `
      select ss.id,ss.period_start::text,ss.period_end::text,ss.status,
        ss.gross_linehaul_cents::text,ss.accessorial_pass_through_cents::text,ss.contractor_compensation_cents::text,ss.total_deductions_cents::text,ss.net_settlement_cents::text,
        (select count(*)::text from settlement_lines sl where sl.settlement_statement_id=ss.id and sl.organization_id=ss.organization_id) line_count,
        (select count(*)::text from freight_transactions f where f.settlement_statement_id=ss.id and f.organization_id=ss.organization_id) freight_count
      from settlement_statements ss
      where ss.contractor_id=$1 and ss.organization_id=$2
      order by ss.period_end desc limit 5
    `, contractorParams));
  }

  sections.push(await query('escrow_contractor_ledger_reconciliation', `
    with subledger as (
      select ea.contractor_id,
        count(et.id) transaction_count,
        coalesce(sum(et.principal_effect_cents) filter(where ea.account_type='security_escrow'),0)::numeric security_principal_cents,
        coalesce(sum(et.principal_effect_cents) filter(where ea.account_type='maintenance_reserve'),0)::numeric maintenance_principal_cents,
        coalesce(sum(et.principal_effect_cents) filter(where ea.account_type='tire_reserve'),0)::numeric tire_principal_cents,
        coalesce(sum(et.interest_effect_cents),0)::numeric interest_cents,
        min(et.transaction_date)::text first_transaction_date,
        max(et.transaction_date)::text last_transaction_date
      from escrow_accounts ea
      left join escrow_transactions et on et.escrow_account_id=ea.id and et.organization_id=ea.organization_id
      where ea.organization_id=$1
      group by ea.contractor_id
    ), ledger as (
      select jl.contractor_id,
        coalesce(sum(jl.credit_cents-jl.debit_cents) filter(where ca.code='2100'),0)::numeric gl_security_principal_cents,
        coalesce(sum(jl.credit_cents-jl.debit_cents) filter(where ca.code='2120'),0)::numeric gl_maintenance_principal_cents,
        coalesce(sum(jl.credit_cents-jl.debit_cents) filter(where ca.code='2130'),0)::numeric gl_tire_principal_cents,
        coalesce(sum(jl.credit_cents-jl.debit_cents) filter(where ca.code='2110'),0)::numeric gl_interest_cents
      from journal_lines jl
      join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id and je.status in ('posted','reversed')
      join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id
      join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id
      where jl.organization_id=$1 and jl.contractor_id is not null and ca.code in ('2100','2110','2120','2130')
      group by jl.contractor_id
    )
    select c.id contractor_id,c.legal_name,coalesce(s.transaction_count,0)::text transaction_count,
      coalesce(s.security_principal_cents,0)::text security_principal_cents,coalesce(l.gl_security_principal_cents,0)::text gl_security_principal_cents,
      coalesce(s.maintenance_principal_cents,0)::text maintenance_principal_cents,coalesce(l.gl_maintenance_principal_cents,0)::text gl_maintenance_principal_cents,
      coalesce(s.tire_principal_cents,0)::text tire_principal_cents,coalesce(l.gl_tire_principal_cents,0)::text gl_tire_principal_cents,
      coalesce(s.interest_cents,0)::text interest_cents,coalesce(l.gl_interest_cents,0)::text gl_interest_cents,
      s.first_transaction_date,s.last_transaction_date,
      (coalesce(s.security_principal_cents,0) is distinct from coalesce(l.gl_security_principal_cents,0)) security_principal_mismatch,
      (coalesce(s.maintenance_principal_cents,0) is distinct from coalesce(l.gl_maintenance_principal_cents,0)) maintenance_principal_mismatch,
      (coalesce(s.tire_principal_cents,0) is distinct from coalesce(l.gl_tire_principal_cents,0)) tire_principal_mismatch,
      (coalesce(s.interest_cents,0) is distinct from coalesce(l.gl_interest_cents,0)) interest_mismatch
    from (select distinct contractor_id from escrow_accounts where organization_id=$1) account_contractors
    join contractors c on c.id=account_contractors.contractor_id and c.organization_id=$1
    left join subledger s on s.contractor_id=c.id
    left join ledger l on l.contractor_id=c.id
    order by c.legal_name
  `, params));

  sections.push(await query('escrow_contractor_ledger_reconciliation_summary', `
    with subledger as (
      select ea.contractor_id,
        coalesce(sum(et.principal_effect_cents) filter(where ea.account_type='security_escrow'),0)::numeric security_principal_cents,
        coalesce(sum(et.principal_effect_cents) filter(where ea.account_type='maintenance_reserve'),0)::numeric maintenance_principal_cents,
        coalesce(sum(et.principal_effect_cents) filter(where ea.account_type='tire_reserve'),0)::numeric tire_principal_cents,
        coalesce(sum(et.interest_effect_cents),0)::numeric interest_cents
      from escrow_accounts ea
      left join escrow_transactions et on et.escrow_account_id=ea.id and et.organization_id=ea.organization_id
      where ea.organization_id=$1
      group by ea.contractor_id
    ), ledger as (
      select jl.contractor_id,
        coalesce(sum(jl.credit_cents-jl.debit_cents) filter(where ca.code='2100'),0)::numeric gl_security_principal_cents,
        coalesce(sum(jl.credit_cents-jl.debit_cents) filter(where ca.code='2120'),0)::numeric gl_maintenance_principal_cents,
        coalesce(sum(jl.credit_cents-jl.debit_cents) filter(where ca.code='2130'),0)::numeric gl_tire_principal_cents,
        coalesce(sum(jl.credit_cents-jl.debit_cents) filter(where ca.code='2110'),0)::numeric gl_interest_cents
      from journal_lines jl
      join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id and je.status in ('posted','reversed')
      join ledger_accounts la on la.id=jl.ledger_account_id and la.organization_id=jl.organization_id
      join chart_of_accounts ca on ca.id=la.chart_account_id and ca.organization_id=la.organization_id
      where jl.organization_id=$1 and jl.contractor_id is not null and ca.code in ('2100','2110','2120','2130')
      group by jl.contractor_id
    ), compared as (
      select c.legal_name,
        coalesce(s.security_principal_cents,0) security_principal_cents,coalesce(l.gl_security_principal_cents,0) gl_security_principal_cents,
        coalesce(s.maintenance_principal_cents,0) maintenance_principal_cents,coalesce(l.gl_maintenance_principal_cents,0) gl_maintenance_principal_cents,
        coalesce(s.tire_principal_cents,0) tire_principal_cents,coalesce(l.gl_tire_principal_cents,0) gl_tire_principal_cents,
        coalesce(s.interest_cents,0) interest_cents,coalesce(l.gl_interest_cents,0) gl_interest_cents
      from (select distinct contractor_id from escrow_accounts where organization_id=$1) account_contractors
      join contractors c on c.id=account_contractors.contractor_id and c.organization_id=$1
      left join subledger s on s.contractor_id=c.id
      left join ledger l on l.contractor_id=c.id
    )
    select count(*)::text contractors_with_accounts,
      count(*) filter(where security_principal_cents is distinct from gl_security_principal_cents)::text security_principal_mismatches,
      count(*) filter(where maintenance_principal_cents is distinct from gl_maintenance_principal_cents)::text maintenance_principal_mismatches,
      count(*) filter(where tire_principal_cents is distinct from gl_tire_principal_cents)::text tire_principal_mismatches,
      count(*) filter(where interest_cents is distinct from gl_interest_cents)::text interest_mismatches,
      count(*) filter(where legal_name in ('Synthetic Contractor 1 LLC','Synthetic Contractor 2 LLC','Synthetic Contractor 3 LLC','Synthetic Contractor 4 LLC','Synthetic Contractor 5 LLC'))::text lifecycle_scoped_contractors,
      count(*) filter(where legal_name in ('Synthetic Contractor 1 LLC','Synthetic Contractor 2 LLC','Synthetic Contractor 3 LLC','Synthetic Contractor 4 LLC','Synthetic Contractor 5 LLC') and (security_principal_cents is distinct from gl_security_principal_cents or maintenance_principal_cents is distinct from gl_maintenance_principal_cents or tire_principal_cents is distinct from gl_tire_principal_cents or interest_cents is distinct from gl_interest_cents))::text lifecycle_scoped_mismatches
    from compared
  `, params));

  sections.push(await query('escrow_transaction_integrity', `
    with ordered as (
      select et.*,lag(et.sequence_number) over(partition by et.escrow_account_id order by et.sequence_number) previous_sequence
      from escrow_transactions et where et.organization_id=$1
    ), sign_violations as (
      select count(*)::text count from escrow_transactions et
      where et.organization_id=$1 and (
        (transaction_type in ('contribution','deposit') and (principal_effect_cents<>amount_cents or interest_effect_cents<>0)) or
        (transaction_type in ('authorized_deduction','maintenance_disbursement','refund','withdrawal') and (principal_effect_cents<>-amount_cents or interest_effect_cents<>0)) or
        (transaction_type='interest_accrual' and (interest_effect_cents<>amount_cents or principal_effect_cents<>0)) or
        (transaction_type='interest_payment' and (interest_effect_cents<>-amount_cents or principal_effect_cents<>0))
      )
    )
    select count(*)::text transactions,
      count(distinct escrow_account_id)::text accounts_with_transactions,
      count(*) filter(where previous_sequence is not null and sequence_number<>previous_sequence+1)::text sequence_gaps,
      coalesce(sum(principal_effect_cents),0)::text principal_effect_cents,
      coalesce(sum(interest_effect_cents),0)::text interest_effect_cents,
      (select count from sign_violations) sign_rule_violations,
      (select count(*)::text from escrow_daily_balances where organization_id=$1) daily_balance_rows
    from ordered
  `, params));

  sections.push(await query('escrow_daily_balance_reconciliation', `
    with checks as (
      select edb.id,edb.escrow_account_id,edb.balance_date::text,edb.closing_principal_cents::numeric,
        (select coalesce(sum(et.principal_effect_cents),0)::numeric from escrow_transactions et where et.organization_id=edb.organization_id and et.escrow_account_id=edb.escrow_account_id and et.transaction_date<=edb.balance_date) recomputed_principal_cents
      from escrow_daily_balances edb where edb.organization_id=$1
    )
    select count(*)::text daily_balance_rows,
      count(*) filter(where closing_principal_cents=recomputed_principal_cents)::text matching_rows,
      count(*) filter(where closing_principal_cents<>recomputed_principal_cents)::text mismatched_rows
    from checks
  `, params));

  sections.push(await query('performance_rolling90_distribution', `
    with latest as (
      select max(period_end) period_end from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type='rolling_90'
    )
    select latest.period_end::text latest_period_end,count(*)::text snapshots,
      count(distinct ss.final_score)::text distinct_final_scores,
      count(distinct ss.grade)::text distinct_grades,
      min(ss.final_score)::text min_final_score,max(ss.final_score)::text max_final_score,
      round(avg(ss.final_score),4)::text avg_final_score,round(stddev(ss.final_score),4)::text stddev_final_score,
      min(ss.coverage_percent)::text min_coverage,max(ss.coverage_percent)::text max_coverage
    from performance_score_snapshots ss cross join latest
    where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type='rolling_90' and ss.period_end=latest.period_end
    group by latest.period_end
  `, params));

  sections.push(await query('performance_rolling90_rating_distribution', `
    with latest as (
      select max(period_end) period_end from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type='rolling_90'
    )
    select ss.rating_status,ss.grade,count(*)::text snapshots
    from performance_score_snapshots ss cross join latest
    where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type='rolling_90' and ss.period_end=latest.period_end
    group by ss.rating_status,ss.grade order by ss.rating_status,ss.grade
  `, params));

  sections.push(await query('performance_rolling90_window_check', `
    select count(*)::text rolling90_snapshots,
      count(*) filter(where period_start <> (date_trunc('month',period_end)::date - interval '2 months')::date)::text unexpected_period_starts,
      count(*) filter(where period_end <> (date_trunc('month',period_end)::date + interval '1 month' - interval '1 day')::date)::text non_month_end_period_ends,
      min(period_start)::text min_period_start,max(period_end)::text max_period_end,
      count(distinct period_end)::text distinct_period_ends,
      count(distinct contractor_id)::text distinct_contractors
    from performance_score_snapshots
    where organization_id=$1 and subject_type='contractor' and period_type='rolling_90'
  `, params));

  sections.push(await query('performance_rolling90_day_count_distribution', `
    select (period_end-period_start+1)::text inclusive_day_count,count(distinct period_end)::text period_ends,count(*)::text snapshots
    from performance_score_snapshots
    where organization_id=$1 and subject_type='contractor' and period_type='rolling_90'
    group by period_end-period_start+1 order by period_end-period_start+1
  `, params));

  sections.push(await query('performance_rolling90_latest_source_month_population', `
    with latest as (
      select max(period_end) period_end from performance_score_snapshots where organization_id=$1 and subject_type='contractor' and period_type='rolling_90'
    ), source_periods as (
      select distinct ss.id snapshot_id,mr.metric_code,source_period.value::text source_period_end
      from performance_score_snapshots ss
      cross join latest
      join performance_metric_results mr on mr.snapshot_id=ss.id and mr.organization_id=ss.organization_id
      cross join lateral jsonb_array_elements(mr.source_references) ref
      cross join lateral jsonb_array_elements_text(ref->'sourcePeriods') source_period(value)
      where ss.organization_id=$1 and ss.subject_type='contractor' and ss.period_type='rolling_90' and ss.period_end=latest.period_end
    ), per_metric as (
      select snapshot_id,metric_code,count(distinct source_period_end) source_month_count
      from source_periods group by snapshot_id,metric_code
    )
    select source_month_count::text,count(*)::text metric_results,count(distinct snapshot_id)::text snapshots
    from per_metric group by source_month_count order by source_month_count
  `, params));

  sections.push(await query('performance_settlement_gross_variability', `
    with per_contractor as (
      select contractor_id,count(*) statements,count(distinct gross_linehaul_cents) distinct_gross_values,
        count(distinct contractor_compensation_cents) distinct_compensation_values,count(distinct total_deductions_cents) distinct_deduction_values,
        min(gross_linehaul_cents) min_gross_cents,max(gross_linehaul_cents) max_gross_cents
      from settlement_statements
      where organization_id=$1 and source_type='synthetic_performance_fixture'
      group by contractor_id
    )
    select distinct_gross_values::text,count(*)::text contractors,round(avg(statements),2)::text avg_statements,
      round(avg((max_gross_cents-min_gross_cents)::numeric),2)::text avg_gross_range_cents,
      round(avg(distinct_compensation_values),2)::text avg_distinct_compensation_values,
      round(avg(distinct_deduction_values),2)::text avg_distinct_deduction_values
    from per_contractor group by distinct_gross_values order by distinct_gross_values
  `, params));

  sections.push(await query('performance_deduction_ratio_distribution', `
    with ratios as (
      select total_deductions_cents::numeric/nullif(contractor_compensation_cents,0) deduction_ratio
        from settlement_statements
       where organization_id=$1 and source_type='synthetic_performance_fixture' and contractor_compensation_cents>0
    )
    select count(*)::text statements,count(distinct round(deduction_ratio,4))::text distinct_rounded_ratios,
      round(min(deduction_ratio),6)::text min_ratio,round(avg(deduction_ratio),6)::text avg_ratio,round(max(deduction_ratio),6)::text max_ratio
    from ratios
  `, params));

  sections.push(await query('performance_exposure_distribution', `
    select exposure_type,count(*)::text rows,count(distinct exposure_value)::text distinct_values,
      min(exposure_value)::text min_value,round(avg(exposure_value),4)::text avg_value,max(exposure_value)::text max_value
    from performance_exposure_records
    where organization_id=$1 and exposure_type in ('monitored_miles','driving_hours','completed_loads','payment_obligations')
    group by exposure_type order by exposure_type
  `, params));

  sections.push(await query('performance_metric_rate_distribution', `
    with rates as (
      select metric_code,numerator/denominator*100 rate_percent
      from performance_metric_observations
      where organization_id=$1 and subject_type='contractor' and applicable=true and denominator>0
        and metric_code like '%\_rate' escape '\'
    )
    select metric_code,count(*)::text rows,round(min(rate_percent),4)::text min_rate_percent,round(avg(rate_percent),4)::text avg_rate_percent,round(max(rate_percent),4)::text max_rate_percent,count(distinct round(rate_percent,6))::text distinct_rounded_values
    from rates group by metric_code order by metric_code
  `, params));

  sections.push(await query('freight_transaction_realism', `
    select count(*)::text freight_transactions,
      count(distinct contractor_id)::text contractors,
      count(*) filter(where settlement_statement_id is null)::text unsettled_or_unlinked_rows,
      count(*) filter(where loaded_miles<=0)::text nonpositive_loaded_miles_rows,
      round(min(linehaul_cents::numeric/nullif(loaded_miles,0)/100),4)::text min_linehaul_rpm,
      round(avg(linehaul_cents::numeric/nullif(loaded_miles,0)/100),4)::text avg_linehaul_rpm,
      round(max(linehaul_cents::numeric/nullif(loaded_miles,0)/100),4)::text max_linehaul_rpm,
      round(min(loaded_miles),2)::text min_loaded_miles,round(avg(loaded_miles),2)::text avg_loaded_miles,round(max(loaded_miles),2)::text max_loaded_miles
    from freight_transactions
    where organization_id=$1
  `, params));

  sections.push(await query('flatbed_load_offer_realism', `
    select count(*)::text load_offers,
      count(*) filter(where tarping_required)::text tarping_required_rows,
      count(distinct commodity)::text distinct_commodities,
      min(loaded_miles)::text min_loaded_miles,round(avg(loaded_miles),2)::text avg_loaded_miles,max(loaded_miles)::text max_loaded_miles,
      round(min(freight_rate_cents::numeric/loaded_miles/100),4)::text min_loaded_rpm,
      round(avg(freight_rate_cents::numeric/loaded_miles/100),4)::text avg_loaded_rpm,
      round(max(freight_rate_cents::numeric/loaded_miles/100),4)::text max_loaded_rpm
    from performance_load_offers
    where organization_id=$1 and loaded_miles>0
  `, params));

  sections.push(await query('flatbed_load_offer_response_distribution', `
    select response_status,outcome_status,count(*)::text offers,
      coalesce(sum(freight_rate_cents),0)::text freight_rate_cents,
      count(distinct contractor_id)::text contractors,
      count(distinct commodity)::text commodities
    from performance_load_offers
    where organization_id=$1
    group by response_status,outcome_status order by response_status,outcome_status
  `, params));

  sections.push(await query('performance_load_offer_freight_lineage', `
    with offers as (
      select lo.external_load_reference,lo.contractor_id,c.legal_name
        from performance_load_offers lo
        join contractors c on c.id=lo.contractor_id and c.organization_id=lo.organization_id
       where lo.organization_id=$1 and lo.response_status='accepted' and lo.outcome_status='completed'
    ), linked as (
      select o.external_load_reference,o.legal_name,f.id freight_id,f.settlement_statement_id
        from offers o
        left join freight_transactions f on f.organization_id=$1 and f.external_record_id=o.external_load_reference
    )
    select count(*)::text accepted_completed_offers,
      count(freight_id)::text with_matching_freight,
      count(*) filter(where freight_id is null and legal_name<>'Synthetic Performance Contractor 19 LLC')::text noncompany_missing_freight,
      count(*) filter(where legal_name='Synthetic Performance Contractor 19 LLC')::text company_driver_offers,
      count(*) filter(where legal_name='Synthetic Performance Contractor 19 LLC' and freight_id is null)::text company_driver_without_settlement_freight,
      count(*) filter(where freight_id is not null and settlement_statement_id is null)::text matching_freight_without_statement
    from linked
  `, params));

  sections.push(await query('performance_settlement_line_type_integrity', `
    select sl.line_type,count(*)::text lines,min(sl.amount_cents)::text min_amount_cents,max(sl.amount_cents)::text max_amount_cents,sum(sl.amount_cents)::text total_amount_cents,
      count(*) filter(where sl.line_type in ('tractor_payment','trailer_rental','irp_charge','eld_charge','fuel_administration_charge','insurance_charge','ifta_administration_charge','supplemental_insurance_charge','ancillary_service_charge','authorized_deduction','maintenance_reserve_contribution','tire_reserve_contribution','escrow_contribution') and (sl.contractual_basis is null or btrim(sl.contractual_basis)=''))::text deduction_lines_missing_basis
    from settlement_lines sl
    join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id
    where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture'
    group by sl.line_type order by sl.line_type
  `, params));

  sections.push(await query('performance_compensation_freight_lineage', `
    select count(*)::text compensation_lines,
      count(distinct ss.id)::text statements_with_compensation_lines,
      count(distinct sl.freight_transaction_id)::text distinct_linked_freight_rows,
      count(*) filter(where sl.freight_transaction_id is null)::text lines_missing_freight_link,
      count(*) filter(where sl.freight_transaction_id is not null and f.settlement_statement_id is distinct from ss.id)::text freight_link_statement_mismatches,
      sum(sl.amount_cents)::text total_compensation_cents
    from settlement_lines sl
    join settlement_statements ss on ss.organization_id=sl.organization_id and ss.id=sl.settlement_statement_id
    left join freight_transactions f on f.organization_id=sl.organization_id and f.id=sl.freight_transaction_id
    where ss.organization_id=$1 and ss.source_type='synthetic_performance_fixture' and sl.line_type='contractor_compensation'
  `, params));

  sections.push(await query('future_dated_financial_rows', `
    select current_date::text audit_current_date,
      (select count(*)::text from settlement_statements where organization_id=$1 and period_end>current_date) future_settlement_statements,
      (select count(*)::text from journal_entries where organization_id=$1 and entry_date>current_date) future_journal_entries,
      (select count(*)::text from escrow_transactions where organization_id=$1 and transaction_date>current_date) future_escrow_transactions,
      (select count(*)::text from freight_transactions where organization_id=$1 and freight_date>current_date) future_freight_transactions
  `, params));

  sections.push(await query('dashboard_settlement_control', `
    select count(*)::text statements,coalesce(sum(gross_linehaul_cents),0)::text freight,coalesce(sum(contractor_compensation_cents),0)::text compensation,coalesce(sum(net_settlement_cents),0)::text net,count(*) filter(where net_settlement_cents < 0)::text negative,
      coalesce(sum(gross_linehaul_cents) filter(where date_part('year',period_end)=date_part('year',current_date)),0)::text ytd_freight,
      coalesce(sum(gross_linehaul_cents) filter(where date_trunc('month',period_end)=date_trunc('month',current_date)),0)::text month_freight
    from settlement_statements where organization_id=$1 and status='posted'
  `, params));

  sections.push(await query('reports_settlement_control', `
    select status,count(*)::text statements,coalesce(sum(gross_linehaul_cents),0)::text linehaul,coalesce(sum(contractor_compensation_cents),0)::text compensation,coalesce(sum(total_deductions_cents),0)::text deductions,coalesce(sum(net_settlement_cents),0)::text net
    from settlement_statements where organization_id=$1
    group by status order by status
  `, params));

  sections.push(await query('dashboard_escrow_control', `
    select a.account_type,coalesce(sum(coalesce(t.principal_effect_cents,0)+coalesce(t.interest_effect_cents,0)),0)::text balance
    from escrow_accounts a left join escrow_transactions t on t.escrow_account_id=a.id and t.organization_id=a.organization_id
    where a.organization_id=$1
    group by a.account_type order by a.account_type
  `, params));

  sections.push(await query('reports_escrow_control', `
    select ea.account_type,count(distinct ea.id)::text accounts,coalesce(sum(et.principal_effect_cents),0)::text principal,coalesce(sum(et.interest_effect_cents),0)::text interest
    from escrow_accounts ea left join escrow_transactions et on et.escrow_account_id=ea.id and et.organization_id=ea.organization_id
    where ea.organization_id=$1 group by ea.account_type order by ea.account_type
  `, params));

  sections.push(await query('general_ledger_export_control', `
    with export_rows as (
      select je.id journal_entry_id,jl.id journal_line_id,jl.debit_cents,jl.credit_cents
      from journal_lines jl
      join journal_entries je on je.id=jl.journal_entry_id and je.organization_id=jl.organization_id
      join posting_batches pb on pb.id=je.posting_batch_id and pb.organization_id=je.organization_id
      where jl.organization_id=$1
      order by je.entry_date desc,je.created_at desc,jl.created_at
      limit 5000
    ), all_rows as (
      select count(*)::text all_rows,coalesce(sum(debit_cents),0)::text all_debits,coalesce(sum(credit_cents),0)::text all_credits
      from journal_lines where organization_id=$1
    )
    select count(*)::text export_rows,coalesce(sum(debit_cents),0)::text export_debit_cents,coalesce(sum(credit_cents),0)::text export_credit_cents,
      all_rows.all_rows,all_rows.all_debits,all_rows.all_credits,
      (count(*)::text=all_rows.all_rows and coalesce(sum(debit_cents),0)::text=all_rows.all_debits and coalesce(sum(credit_cents),0)::text=all_rows.all_credits) export_covers_all_rows
    from export_rows cross join all_rows group by all_rows.all_rows,all_rows.all_debits,all_rows.all_credits
  `, params));

  sections.push(await query('posting_source_breakdown', `
    select pb.source_type,pb.status,count(distinct pb.id)::text batches,count(distinct je.id)::text entries,count(jl.id)::text lines,
      coalesce(sum(jl.debit_cents),0)::text debit_cents,coalesce(sum(jl.credit_cents),0)::text credit_cents
    from posting_batches pb
    left join journal_entries je on je.posting_batch_id=pb.id and je.organization_id=pb.organization_id
    left join journal_lines jl on jl.journal_entry_id=je.id and jl.organization_id=pb.organization_id
    where pb.organization_id=$1
    group by pb.source_type,pb.status order by pb.source_type,pb.status
  `, params));

  let gitCommit = 'unknown';
  try { gitCommit = execSync('git rev-parse HEAD', { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch {}
  const output = {
    generatedAt: new Date().toISOString(),
    gitCommit,
    database: requestedDatabase,
    organizationCandidates: organizations.rows,
    sections
  };
  console.log(JSON.stringify(output, null, 2));
  await client.query('rollback');
  await client.end();
}

main().catch((error) => {
  console.error(error && error.stack ? error.stack : error);
  process.exit(1);
});
