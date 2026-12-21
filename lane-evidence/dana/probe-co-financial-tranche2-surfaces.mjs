import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

function sha256File(path) {
  return crypto.createHash('sha256').update(fs.readFileSync(path)).digest('hex');
}
function needleLines(path, needles) {
  const lines = fs.readFileSync(path, 'utf8').split(/\r?\n/);
  return Object.fromEntries(needles.map((needle) => {
    const index = lines.findIndex((line) => line.toLowerCase().includes(needle.toLowerCase()));
    return [needle, { found: index >= 0, line: index >= 0 ? index + 1 : null }];
  }));
}
function surface(id, path, needles) {
  return { id, path, sha256: sha256File(path), needles: needleLines(path, needles) };
}
function trackedSurfaceFiles() {
  return execSync('git ls-files app lib db tests scripts', { encoding: 'utf8' }).split(/\r?\n/).filter(Boolean);
}
function scanTracked(pattern, limit = 8) {
  const regex = new RegExp(pattern, 'i');
  const matches = [];
  const files = new Set();
  for (const path of trackedSurfaceFiles()) {
    let lines;
    try {
      lines = fs.readFileSync(path, 'utf8').split(/\r?\n/);
    } catch {
      continue;
    }
    lines.forEach((text, index) => {
      if (regex.test(text)) {
        files.add(path);
        if (matches.length < limit) matches.push({ path, line: index + 1, text: text.trim().slice(0, 220) });
      }
    });
  }
  return { fileCount: files.size, sampleMatches: matches };
}

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  productDiffFromTranche1BaselineFiles: Number(execSync('git diff --name-only 72b052ea403831147996df1dce8efda8474860ab HEAD -- app lib db tests scripts docs/evidence | wc -l', { encoding: 'utf8' }).trim()),
  surfaces: [
    surface('freight-settlement-bridge-schema', 'db/migrations/0041_settlement_freight_contract_reconciliation.sql', ['create table if not exists freight_transactions', 'linehaul_cents', 'accessorial_cents', 'loaded_miles', 'empty_miles', "approved_for_settlement", 'unique (organization_id, provider, contractor_id, external_record_id, revision_identifier)']),
    surface('settlement-reversal-and-control-actions', 'lib/actions/settlements.ts', ['source_linehaul_control_cents', 'insert into reconciliation_records', 'export async function reverseSettlementAction', 'posting batch cannot be posted again', 'bank_reconciliation', 'settlement-funded purchase payment already has reversal evidence']),
    surface('settlement-line-integrity-schema', 'db/migrations/0040_settlement_escrow_operational_accounting.sql', ['reversal_of_id', 'deduction and reserve contribution lines require documented contractual or legal basis', 'reversal_credit', 'reversal_debit']),
    surface('journal-immutability-and-reversal-schema', 'db/migrations/0012_journal_reversal_integrity.sql', ['posted journal entries cannot be deleted; create a reversal', 'posted journal entries cannot be changed; create a reversal', 'reversal entry must reference a posted journal entry']),
    surface('journal-transactional-posting-schema', 'db/migrations/0013_reversal_posting_function.sql', ['posting batch cannot be posted again', 'p_reversal_of_id', "set status='posted'"]),
    surface('integration-csv-control-totals', 'lib/integrations/csv.ts', ['export function controlTotals', 'gross_amount_cents', 'settlement_line: import processing is not implemented', 'delivery_document: required']),
    surface('integration-idempotency-primitive', 'lib/integrations/idempotency.ts', ['executeIdempotentIntegrationOperation', 'same key used for a different request', 'runExclusive', 'retryable_failure']),
    surface('integration-provider-contracts', 'lib/integrations/contracts.ts', ['mockOnly: true', 'productionActivated: false', 'productionWritebackEnabled: false', 'integrationControlTotals', 'never deduction application']),
    surface('datatruck-import-state-machine', 'lib/integrations/datatruck-import.ts', ['status: \'duplicate\'', 'Import control totals do not reconcile', 'duplicate external record/revision', 'does not overwrite master records']),
    surface('hybrid-financial-scenario-engine', 'lib/finance/engine.ts', ['actualVsProjected', 'fleetMix', 'profitBeforeSeparatelyModeledCostsAnnual', 'carrierOnly', 'workingCapitalRequirement']),
    surface('ancillary-service-economics', 'lib/finance/ancillary.ts', ['calculateAncillaryPortfolio', 'unapprovedAnnualNetContributionCents', 'alreadyIncludedInLegacyModel', 'pass-through']),
    surface('performance-forecast-benefit', 'lib/performance/analytics.ts', ['estimatePerformanceBenefit', 'totalBenefit', 'pearsonCorrelation']),
    surface('maintenance-repair-profitability-schema', 'db/migrations/0053_ancillary_revenue_optional_services.sql', ['create table maintenance_service_orders', 'actual_parts_cost_cents', 'actual_labor_cost_cents', 'vendor_expense_cents', 'gross_margin_percent numeric', 'covered_by_agreement = false or selling_price_cents = 0']),
    surface('maintenance-repair-profitability-ui', 'app/(authenticated)/ancillary-revenue/page.tsx', ['Maintenance and repair profitability', 'actual_parts_cost_cents', 'actual_labor_cost_cents', 'gross_margin_percent'])
  ],
  acceptanceNeedleScans: {
    managedOwnerOperatorExactNeedles: scanTracked('managed owner|owner.operator services|85.?90|M3-0[1-5]'),
    outcomeLedgerExactNeedles: scanTracked('value_ledger|outcome_ledger|realized_cash|actual_cost_avoided|cash_timing|administrative_capacity_value'),
    intercompanyEliminationExactNeedles: scanTracked('intercompany elimination|eliminate.*intercompany|internal repair transfer'),
    restrictedCashExactNeedles: scanTracked('restricted cash|restricted_cash'),
    bankTransactionExactNeedles: scanTracked('bank transaction|bank_transactions'),
    co04EarnedInvoicedCollectedNeedles: scanTracked('earned.*invoiced.*collected|unbilled'),
    co07GenericAnnualNpvNeedles: scanTracked('-100000,\\s*30000')
  }
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-financial-tranche2-surfaces.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-financial-tranche2-surfaces.json', surfaces: result.surfaces.length }));
