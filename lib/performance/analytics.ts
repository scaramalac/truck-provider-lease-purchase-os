export type PerformanceCorrelationInput = {
  safetyScore: number | null;
  reliabilityScore: number | null;
  productivityScore: number | null;
  equipmentScore: number | null;
  financialScore?: number | null;
  complianceScore?: number | null;
  violationCount?: number;
  grossLinehaulCents: number;
  netSettlementCents: number;
  repairCostCents: number;
  overdueCents: number;
};

export function pearsonCorrelation(rows: PerformanceCorrelationInput[], x: keyof PerformanceCorrelationInput, y: keyof PerformanceCorrelationInput) {
  const pairs = rows.map((row) => [row[x], row[y]] as const).filter(([xv, yv]) => typeof xv === 'number' && Number.isFinite(xv) && typeof yv === 'number' && Number.isFinite(yv)) as [number, number][];
  if (pairs.length < 5) return null;
  const meanX = pairs.reduce((sum, [xv]) => sum + xv, 0) / pairs.length;
  const meanY = pairs.reduce((sum, [, yv]) => sum + yv, 0) / pairs.length;
  let numerator = 0;
  let varianceX = 0;
  let varianceY = 0;
  for (const [xv, yv] of pairs) {
    numerator += (xv - meanX) * (yv - meanY);
    varianceX += (xv - meanX) ** 2;
    varianceY += (yv - meanY) ** 2;
  }
  const denominator = Math.sqrt(varianceX * varianceY);
  if (denominator === 0) return null;
  return numerator / denominator;
}

export function correlationLabel(value: number | null) {
  if (value === null) return 'insufficient comparable data';
  const absolute = Math.abs(value);
  const strength = absolute >= 0.7 ? 'strong' : absolute >= 0.4 ? 'moderate' : absolute >= 0.2 ? 'weak' : 'minimal';
  return `${strength} ${value >= 0 ? 'positive' : 'negative'} synthetic association`;
}

export function estimatePerformanceBenefit(input: {
  verifiedGrossCents: number;
  verifiedRepairCostCents: number;
  estimatedClaimExposureCents: number;
  administrativeCostCents: number;
  preventableDamageReductionPercent: number;
  claimExpenseReductionPercent: number;
  onTimeImprovementPercent: number;
  deadheadReductionPercent: number;
  productivityImprovementPercent: number;
  retentionImprovementPercent: number;
}) {
  const damageBenefit = input.verifiedRepairCostCents * input.preventableDamageReductionPercent / 100;
  const claimBenefit = input.estimatedClaimExposureCents * input.claimExpenseReductionPercent / 100;
  const serviceBenefit = input.verifiedGrossCents * 0.02 * input.onTimeImprovementPercent / 100;
  const deadheadBenefit = input.verifiedGrossCents * 0.015 * input.deadheadReductionPercent / 100;
  const productivityBenefit = input.verifiedGrossCents * 0.03 * input.productivityImprovementPercent / 100;
  const retentionBenefit = input.administrativeCostCents * input.retentionImprovementPercent / 100;
  return {
    damageBenefit: Math.round(damageBenefit),
    claimBenefit: Math.round(claimBenefit),
    serviceBenefit: Math.round(serviceBenefit),
    deadheadBenefit: Math.round(deadheadBenefit),
    productivityBenefit: Math.round(productivityBenefit),
    retentionBenefit: Math.round(retentionBenefit),
    totalBenefit: Math.round(damageBenefit + claimBenefit + serviceBenefit + deadheadBenefit + productivityBenefit + retentionBenefit)
  };
}
