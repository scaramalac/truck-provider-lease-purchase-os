import crypto from 'node:crypto';
import fs from 'node:fs';
import { execSync } from 'node:child_process';

const sha256 = (buffer) => crypto.createHash('sha256').update(buffer).digest('hex');
const read = (file) => ({ exists: fs.existsSync(file), buffer: fs.existsSync(file) ? fs.readFileSync(file) : null });

const groups = {
  purchaseReversalIntegrity: [
    {
      file: 'db/migrations/0139_purchase_payment_idempotency.sql',
      needles: [
        'Purchase payments are append-only financial evidence',
        'purchase_payment_events_idempotency_or_source',
        'purchase_payment_events_idempotency_key_idx',
        'purchase_payment_events_source_reference_idx',
        'financial_migration_evidence_append_only'
      ]
    },
    {
      file: 'db/migrations/0234_purchase_settlement_payment_linkage.sql',
      needles: [
        'payment_event_type in (\'payment\',\'reversal\')',
        'purchase_payment_events_one_reversal_per_original',
        'purchase payment reversal cannot reverse another reversal',
        'purchase payment reversal must exactly mirror the original payment evidence and lineage',
        'settlement-funded purchase payment must originate from a tractor-payment settlement line'
      ]
    },
    {
      file: 'lib/lifecycle/purchase-payment-allocation.ts',
      needles: [
        'reversePurchasePaymentApplications',
        'purchase payment reversal requires original installment applications',
        'direction: -1',
        'restoredStatus'
      ]
    },
    {
      file: 'lib/actions/settlements.ts',
      needles: [
        'reverseSettlementAction',
        'settlement_reversal',
        'payment-reversal-',
        'reversePurchasePaymentApplications',
        'postEquipmentFinancingPaymentReversalJournal'
      ]
    }
  ],
  ownershipCharacterization: [
    {
      file: 'db/migrations/0038_purchase_title_launch_gates.sql',
      needles: ['purchase schedule activation blocked: transaction characterization requires counsel approval', 'title-transfer workflow blocked']
    },
    {
      file: 'db/migrations/0067_synthetic_purchase_activation_controls.sql',
      needles: ['transaction characterization requires counsel approval', 'true_lease_approved', 'purchase_option_lease_approved', 'secured_financing_approved']
    },
    {
      file: 'lib/lifecycle.ts',
      needles: ['Payment progress is contractual progress only', 'not vested ownership equity', 'allocateLevelPayment']
    },
    {
      file: 'lib/contracts/field-dictionary.ts',
      needles: ['financingChargeCents must reconcile exactly', 'paymentContinuationIndependentOfCarrier must be preserved where legally feasible', 'Equipment Group LLC must not be represented as independent']
    }
  ],
  stressAndMissingDataBoundary: [
    {
      file: 'lib/performance/scoring.ts',
      needles: ['missing data is never treated as zero violations or perfect performance', 'must not be the sole basis for termination, repossession, compensation withholding, financing repricing or other adverse action', 'insufficient_data']
    },
    {
      file: 'lib/performance/reports.ts',
      needles: ['not FMCSA/CSA/SMS/government/insurance ratings', 'termination, repossession, compensation withholding']
    }
  ],
  capitalFormation: [
    {
      file: 'db/migrations/0092_equipment_group_financing_portfolio.sql',
      needles: [
        'equipment_market_valuations',
        'equipment_acquisition_records',
        'total_landed_cost_cents = auction_purchase_price_cents + auction_buyer_fees_cents + transportation_cents + inspection_certification_cents + reconditioning_repairs_cents + taxes_title_cents + inventory_holding_cents + depreciation_before_placement_cents',
        'financing_disclosure_status',
        'related_party_disclosure_required',
        'equipment_financing_portfolio_snapshots'
      ]
    },
    {
      file: 'lib/finance/equipment-group.ts',
      needles: [
        'FIXED_PROGRAM_MARKUP_RATE',
        'documented market valuation evidence',
        'Principal repayment is never profit',
        'NPV and IRR are calculated',
        'IRR is null when no mathematically supported sign-changing solution exists',
        'Contractor escrow and refundable maintenance reserves are never available'
      ]
    }
  ],
  duplicateOverlapAndRelatedParty: [
    {
      file: 'db/migrations/0001_foundation.sql',
      needles: ['vin text', 'unique (organization_id, vin)', 'prevent_equipment_assignment_overlap']
    },
    {
      file: 'db/migrations/0003_concurrency_exclusion_constraints.sql',
      needles: ['no_overlapping_equipment_assignments', 'exclude using gist', 'equipment_unit_id with =', 'active_range with &&']
    },
    {
      file: 'db/migrations/0053_ancillary_revenue_optional_services.sql',
      needles: ['invoice_number text not null', 'unique (organization_id, invoice_number)', 'no_overlapping_rental_equipment_assignments']
    },
    {
      file: 'db/migrations/0096_related_party_financing_control_matrix.sql',
      needles: ['conflict_related_party_unblock_requires_evidence', 'approved_with_controls', 'common_ownership is not null', 'decision_independence is not null', 'Equipment Group independence must never be inferred']
    },
    {
      file: 'lib/actions/governance.ts',
      needles: ['related-party-control', 'conflict_related_party_unblock_requires_evidence', 'counselReviewStatus', 'executionBlocking']
    }
  ]
};

const files = {};
for (const rows of Object.values(groups)) for (const row of rows) files[row.file] = read(row.file);

const result = {
  generatedUtc: new Date().toISOString(),
  gitHead: execSync('git rev-parse HEAD', { encoding: 'utf8' }).trim(),
  limitation: 'static implementing-surface inventory only; presence is not runtime proof and absence in this scan is not proof no adjacent capability exists',
  groups: {}
};

let totalMissingFiles = 0;
let totalMissingNeedles = 0;
for (const [group, rows] of Object.entries(groups)) {
  result.groups[group] = rows.map(({ file, needles }) => {
    const entry = files[file];
    if (!entry.exists) {
      totalMissingFiles += 1;
      return { file, exists: false, missingNeedles: needles };
    }
    const text = entry.buffer.toString('utf8');
    const lower = text.toLowerCase();
    const lines = text.split(/\r?\n/);
    const hits = {};
    const missingNeedles = [];
    for (const needle of needles) {
      if (!lower.includes(needle.toLowerCase())) {
        missingNeedles.push(needle);
        continue;
      }
      hits[needle] = lines.flatMap((line, index) => line.toLowerCase().includes(needle.toLowerCase()) ? [index + 1] : []).slice(0, 10);
    }
    totalMissingNeedles += missingNeedles.length;
    return { file, exists: true, sha256: sha256(entry.buffer), bytes: entry.buffer.length, hits, missingNeedles };
  });
}

const acquisitionText = files['db/migrations/0092_equipment_group_financing_portfolio.sql'].buffer.toString('utf8').toLowerCase();
result.crossChecks = {
  acquisitionInvoiceSurface: {
    invoiceNeedleOccurrencesInEquipmentAcquisitionMigration: (acquisitionText.match(/invoice/g) ?? []).length,
    exactDuplicateAcquisitionInvoiceControlFound: false,
    note: 'equipment acquisition migration has no invoice field/unique invoice control in the scanned bytes; ancillary invoice uniqueness is adjacent but not exact acquisition-invoice evidence'
  }
};
result.summary = {
  totalMissingFiles,
  totalMissingNeedles,
  surfaceScanPass: totalMissingFiles === 0 && totalMissingNeedles === 0,
  exactDuplicateAcquisitionInvoiceControlPresent: false
};

fs.writeFileSync('lane-evidence/dana/probe-output/co-financial-health-capital-static-surfaces.json', `${JSON.stringify(result, null, 2)}\n`);
console.log(JSON.stringify({ status: 'written', output: 'lane-evidence/dana/probe-output/co-financial-health-capital-static-surfaces.json', pass: result.summary.surfaceScanPass, totalMissingFiles, totalMissingNeedles }));
