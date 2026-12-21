const fs = require('node:fs');
const path = require('node:path');

const artifactDir = __dirname;
const files = process.argv.length > 2 ? process.argv.slice(2) : ['atlas-audit-output.json', 'rob-audit-output.json', 'alva-audit-output.json'];
const sectionNames = [
  'identity',
  'journal_batch_balance',
  'journal_entry_balance',
  'settlement_math_summary',
  'settlement_stated_total_math',
  'settlement_math_by_source_status',
  'settlement_freight_control',
  'settlement_source_breakdown',
  'selected_contractor',
  'contractor_statement_export_control',
  'contractor_statement_line_control',
  'escrow_contractor_ledger_reconciliation_summary',
  'escrow_transaction_integrity',
  'escrow_daily_balance_reconciliation',
  'performance_rolling90_distribution',
  'performance_rolling90_window_check',
  'performance_rolling90_day_count_distribution',
  'performance_rolling90_latest_source_month_population',
  'performance_settlement_gross_variability',
  'performance_deduction_ratio_distribution',
  'performance_exposure_distribution',
  'performance_metric_rate_distribution',
  'freight_transaction_realism',
  'flatbed_load_offer_realism',
  'flatbed_load_offer_response_distribution',
  'performance_load_offer_freight_lineage',
  'performance_settlement_line_type_integrity',
  'performance_compensation_freight_lineage',
  'future_dated_financial_rows',
  'dashboard_settlement_control',
  'reports_settlement_control',
  'dashboard_escrow_control',
  'reports_escrow_control',
  'general_ledger_export_control'
];

for (const file of files) {
  const artifactPath = path.isAbsolute(file) ? file : path.join(artifactDir, file);
  const output = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));
  console.log(`\n${path.basename(artifactPath)} ${output.database}`);
  for (const name of sectionNames) {
    const section = output.sections.find((candidate) => candidate.name === name);
    console.log(`${name}: ${JSON.stringify(section ? section.rows : null)}`);
  }
}
