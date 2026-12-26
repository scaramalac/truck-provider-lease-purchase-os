import { requireManagementContext } from '@/lib/auth/guard';
import { Card, DataTable, MetricCard, PageHeader, Pill } from '@/components/ui/primitives';
import { formatBasisPoints, formatCents } from '@/components/intelligence/surface';
import { calculateSettlement, type SettlementComponentInput } from '@/lib/settlements';
import { aggregateProfitability, projectSettlementProfitability } from '@/lib/intelligence/profitability/projection';
import { classificationTone } from '@/lib/intelligence/surfacing/classification-tone';
import { KindPill } from '@/components/intelligence/surface';

function syntheticSettlementInput(overrides: Partial<SettlementComponentInput> = {}): SettlementComponentInput {
  return {
    grossLinehaulCents: 200000,
    contractorPercent: 70,
    accessorialPassThroughCents: 0,
    revenueProducingWorkAcceptedCompleted: true,
    fuelAdministrationChargeCents: 0,
    insuranceChargeCents: 0,
    iftaAdministrationChargeCents: 0,
    supplementalInsuranceChargeCents: 0,
    authorizedDeductionCents: 0,
    maintenanceReserveContributionCents: 0,
    tireReserveContributionCents: 0,
    adjustmentCreditCents: 0,
    adjustmentDebitCents: 0,
    tractorPaymentCents: 0,
    trailerRentalCents: 0,
    eldChargeCents: 0,
    irpChargeCents: 0,
    ...overrides,
  } as SettlementComponentInput;
}

export default async function ProfitabilityIntelligencePage() {
  await requireManagementContext('dashboard.executive.read');

  // Synthetic settlement outcomes produced by the canon settlement engine —
  // fixture construction, never recomputation of intelligence logic. The read
  // model consumes these outcomes verbatim.
  const projections = [
    projectSettlementProfitability(calculateSettlement(syntheticSettlementInput(), 'synthetic:2027-W01-unit101'), 'synthetic:2027-W01-unit101'),
    projectSettlementProfitability(calculateSettlement(syntheticSettlementInput({ grossLinehaulCents: 150000, tractorPaymentCents: 45000 }), 'synthetic:2027-W01-unit102'), 'synthetic:2027-W01-unit102'),
    projectSettlementProfitability(calculateSettlement(syntheticSettlementInput({ grossLinehaulCents: 100000, maintenanceReserveContributionCents: 5000, maintenanceReserveBasis: 'synthetic lease agreement schedule 4.2 — maintenance reserve provision' }), 'synthetic:2027-W01-unit103'), 'synthetic:2027-W01-unit103'),
  ];
  const rollup = aggregateProfitability(projections);
  const spec = classificationTone(rollup.verdict);

  return <div className="space-y-6">
    <PageHeader
      eyebrow={<><Pill tone="cyan">Profitability intelligence</Pill><Pill tone="red">Synthetic data exclusively</Pill></>}
      title="Profitability intelligence surface"
      description="Projection of the canon profitability read model over synthetic settlement outcomes. Carrier-margin decomposition in exact integer cents; canonical ordering ascending-by-stable-identity before aggregation. Vacuous positions render as explicit no-evidence — never as zero-profitability verdicts."
    />
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <MetricCard label="Rollup verdict" value={<KindPill spec={spec} />} detail={rollup.orderingDeclaration} tone="violet" />
      <MetricCard label="Aggregate margin" value={formatBasisPoints(rollup.aggregateMarginBasisPoints)} detail="integer basis points over exact cent totals" tone="blue" />
      <MetricCard label="Carrier net margin" value={formatCents(rollup.totalCarrierNetMarginCents)} detail={`across ${rollup.settlementCount} synthetic settlements`} tone={rollup.totalCarrierNetMarginCents >= 0 ? 'green' : 'red'} />
      <MetricCard label="Incomplete evidence" value={`${rollup.incompleteCount} of ${rollup.settlementCount}`} detail="incomplete projections never launder into complete" tone={rollup.incompleteCount > 0 ? 'amber' : 'gray'} />
    </div>
    <Card title="Rollup decomposition" subtitle="Exact integer cents, verbatim from the read model.">
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        <MetricCard label="Gross revenue" value={formatCents(rollup.totalGrossRevenueCents)} tone="blue" />
        <MetricCard label="Contractor compensation" value={formatCents(rollup.totalContractorCompensationCents)} tone="violet" />
        <MetricCard label="Deduction recovery" value={formatCents(rollup.totalDeductionRecoveryCents)} tone="cyan" />
      </div>
    </Card>
    <Card title="Per-settlement projections" subtitle="Canonical ordering ascending-by-stable-identity, verbatim. Evidence class is explicit per projection.">
      <DataTable
        headers={['Settlement', 'Evidence class', 'Gross revenue', 'Compensation', 'Net margin', 'Margin bp', 'Protected floor']}
        rows={projections.map((projection) => [
          projection.settlementIdentity,
          projection.evidenceClass === 'complete' ? 'complete' : `INCOMPLETE — ${projection.incompletenessReasons.join(', ')}`,
          formatCents(projection.grossRevenueCents),
          formatCents(projection.contractorCompensationCents),
          formatCents(projection.carrierNetMarginCents),
          formatBasisPoints(projection.marginBasisPoints),
          projection.protectedFloorActive ? 'active' : 'inactive',
        ])}
      />
    </Card>
  </div>;
}
