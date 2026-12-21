import { combineRollingObservations } from '../../../lib/performance/calculation-service';
const lookbackDays = 365;
const lookbackMonths = Math.max(1, Math.min(12, Math.ceil(lookbackDays / 30)));
console.log('lookbackDays', lookbackDays, '-> lookbackMonths', lookbackMonths);
const rows = [{
  contractor_id: 'c1', driver_id: null, subject_type: 'contractor' as const, metric_code: 'm',
  period_start: '2025-06-01', period_end: '2025-06-30', numerator: '1', denominator: '10',
  confidence_status: 'complete' as const, applicable: true, exclusion_reason: null, source_references: []
}];
const out = combineRollingObservations(rows, '2026-06-30', lookbackMonths, {});
console.log('combined:', out.map(o => ({ start: o.period_start, end: o.period_end, num: o.numerator })));
