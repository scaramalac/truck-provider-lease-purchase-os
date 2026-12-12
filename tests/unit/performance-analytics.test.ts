import { describe, expect, it } from 'vitest';
import { estimatePerformanceBenefit, pearsonCorrelation, type PerformanceCorrelationInput } from '@/lib/performance/analytics';
import { performanceRowsToCsv, performanceRowsToXlsx } from '@/lib/performance/reports';

function row(safety: number, repair: number, productivity = 80, gross = 1000000): PerformanceCorrelationInput {
  return { safetyScore: safety, reliabilityScore: 90, productivityScore: productivity, equipmentScore: safety, grossLinehaulCents: gross, netSettlementCents: gross / 2, repairCostCents: repair, overdueCents: 0 };
}

describe('performance profitability analytics', () => {
  it('calculates deterministic Pearson correlations and insufficient-data states', () => {
    const inverse = [row(100, 0), row(90, 10000), row(80, 20000), row(70, 30000), row(60, 40000)];
    expect(pearsonCorrelation(inverse, 'safetyScore', 'repairCostCents')).toBeCloseTo(-1, 6);
    expect(pearsonCorrelation(inverse.slice(0, 4), 'safetyScore', 'repairCostCents')).toBeNull();
    expect(pearsonCorrelation([row(90, 1), row(90, 2), row(90, 3), row(90, 4), row(90, 5)], 'safetyScore', 'repairCostCents')).toBeNull();
  });


  it('generates escaped CSV and structurally valid XLSX report bytes', async () => {
    const rows = [{ snapshotId: 's', contractorId: 'c', legalName: '=Synthetic Contractor, LLC', periodEnd: '2026-11-30', finalScore: 91.2, grade: 'A', ratingStatus: 'standard', coveragePercent: 96, safetyScore: 95, reliabilityScore: 92, productivityScore: 90, equipmentScore: 88, financialScore: 100, complianceScore: 98, violationCount: 0, loadedRpm: 4.1, grossLinehaulCents: 100000, netSettlementCents: 70000, repairCostCents: 0, overdueCents: 0, titleTransfers: 0, periodsIncluded: 12 }];
    const csv = performanceRowsToCsv(rows);
    expect(csv).toContain("'=Synthetic Contractor, LLC");
    expect(csv).toContain('synthetic association only; no automated adverse action');
    expect(csv).toContain('rolling_average_score');
    expect(csv).toContain('periods_included');
    const workbook = await performanceRowsToXlsx(rows);
    expect(workbook.length).toBeGreaterThan(1000);
    expect(workbook.subarray(0, 2).toString()).toBe('PK');
  });

  it('keeps forecast benefit components separate from actual profit', () => {
    const result = estimatePerformanceBenefit({ verifiedGrossCents: 100000000, verifiedRepairCostCents: 5000000, estimatedClaimExposureCents: 8000000, administrativeCostCents: 2000000, preventableDamageReductionPercent: 20, claimExpenseReductionPercent: 10, onTimeImprovementPercent: 5, deadheadReductionPercent: 10, productivityImprovementPercent: 5, retentionImprovementPercent: 15 });
    expect(result.damageBenefit).toBe(1000000);
    expect(result.claimBenefit).toBe(800000);
    expect(result.serviceBenefit).toBe(100000);
    expect(result.deadheadBenefit).toBe(150000);
    expect(result.productivityBenefit).toBe(150000);
    expect(result.retentionBenefit).toBe(300000);
    expect(result.totalBenefit).toBe(2500000);
  });
});
