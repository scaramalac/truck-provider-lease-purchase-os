import { round6, type ConfidenceStatus } from './scoring';

export const internalSeverityWeights = {
  minor: 1,
  moderate: 3,
  serious: 6,
  critical: 10
} as const;

export type EventSeverity = keyof typeof internalSeverityWeights;

export interface CanonicalEventInput {
  id: string;
  eventType: string;
  severity: EventSeverity;
  occurredAt: Date;
  attributionStatus:
    | 'pending_investigation'
    | 'verified_attributable'
    | 'verified_partially_attributable'
    | 'not_attributable'
    | 'non_preventable'
    | 'protected_or_excluded'
    | 'disputed'
    | 'corrected'
    | 'dismissed';
  attributionPercent?: number;
  scoringIncluded: boolean;
  safetyGateLevel?: 'none' | 'serious' | 'major' | 'critical';
}

/**
 * @deprecated Test-only reference model. Production recency weighting is
 * month-grain with four buckets (including days91Plus) in
 * `calculation-service.ts` `combineRollingObservations`/`recencyWeight` —
 * do not wire this day-grain 3-bucket variant into production paths.
 */
export interface RecencyWeights {
  days0To30: number;
  days31To60: number;
  days61To90: number;
}

/** @deprecated Test-only reference model; see `RecencyWeights`. */
export const defaultRecencyWeights: RecencyWeights = {
  days0To30: 1,
  days31To60: 0.75,
  days61To90: 0.5
};

export function isNumericallyScorableEvent(event: CanonicalEventInput): boolean {
  return event.scoringIncluded && ['verified_attributable', 'verified_partially_attributable'].includes(event.attributionStatus);
}

/** @deprecated Test-only reference model; see `RecencyWeights`. */
export function recencyWeight(occurredAt: Date, periodEnd: Date, weights: RecencyWeights = defaultRecencyWeights): number {
  const ageDays = Math.max(0, Math.floor((periodEnd.getTime() - occurredAt.getTime()) / 86_400_000));
  if (ageDays <= 30) return weights.days0To30;
  if (ageDays <= 60) return weights.days31To60;
  return weights.days61To90;
}

/** @deprecated Test-only reference model; see `RecencyWeights`. */
export function weightedEventTotal(
  events: CanonicalEventInput[],
  eventTypes: string[],
  periodEnd: Date,
  weights: RecencyWeights = defaultRecencyWeights
): number {
  const allowed = new Set(eventTypes);
  return round6(events
    .filter((event) => allowed.has(event.eventType) && isNumericallyScorableEvent(event))
    .reduce((sum, event) => {
      const severity = internalSeverityWeights[event.severity];
      const recency = recencyWeight(event.occurredAt, periodEnd, weights);
      const attribution = (event.attributionPercent ?? 100) / 100;
      return sum + severity * recency * attribution;
    }, 0));
}

export interface SafetyGateInput {
  status: 'review_required' | 'active' | 'temporarily_restricted' | 'resolved' | 'expired' | 'dismissed';
  ceilingScore: 39 | 59 | 79;
}

export function activeSafetyCeiling(gates: SafetyGateInput[]): number {
  const active = gates.filter((gate) => ['review_required', 'active', 'temporarily_restricted'].includes(gate.status));
  if (active.length === 0) return 100;
  return Math.min(...active.map((gate) => gate.ceilingScore));
}

export interface SourceEventRecord {
  sourceType: string;
  sourceIdentifier: string;
  canonicalKey: string;
  payloadHash: string;
  dataQualityStatus?: 'complete' | 'provisional' | 'missing_source_data' | 'duplicate' | 'invalid' | 'outage' | 'excluded';
}

export interface CanonicalMergeResult {
  canonicalKey: string;
  sourceRecords: SourceEventRecord[];
  duplicateCount: number;
  scoringEventCount: 1;
}

export function mergeSourceRecordsByCanonicalKey(records: SourceEventRecord[]): CanonicalMergeResult[] {
  const groups = new Map<string, SourceEventRecord[]>();
  for (const record of records) {
    const existing = groups.get(record.canonicalKey) ?? [];
    existing.push(record);
    groups.set(record.canonicalKey, existing);
  }
  return [...groups.entries()].map(([canonicalKey, sourceRecords]) => ({
    canonicalKey,
    sourceRecords,
    duplicateCount: Math.max(0, sourceRecords.length - 1),
    scoringEventCount: 1
  }));
}

export type AvailabilityStatus =
  | 'active_transportation'
  | 'driving'
  | 'on_duty'
  | 'declared_available'
  | 'planned_home_time'
  | 'voluntary_time_off'
  | 'legally_required_rest'
  | 'maintenance_downtime'
  | 'equipment_breakdown'
  | 'weather_downtime'
  | 'customer_delay'
  | 'carrier_delay'
  | 'awaiting_suitable_load'
  | 'illness_or_family'
  | 'other_protected';

export function availabilityScoringTreatment(status: AvailabilityStatus): 'informational' | 'applicable_exposure' | 'excluded_protected' | 'excluded_not_attributable' {
  if (['planned_home_time', 'voluntary_time_off', 'legally_required_rest', 'illness_or_family', 'other_protected'].includes(status)) return 'excluded_protected';
  if (['weather_downtime', 'customer_delay', 'carrier_delay', 'maintenance_downtime', 'equipment_breakdown'].includes(status)) return 'excluded_not_attributable';
  if (['active_transportation', 'driving', 'on_duty', 'declared_available'].includes(status)) return 'applicable_exposure';
  return 'informational';
}

export interface LoadOfferOutcomeInput {
  responseStatus: 'offered' | 'accepted' | 'declined' | 'cancelled' | 'expired' | 'safety_refusal' | 'protected_refusal' | 'carrier_cancelled' | 'customer_cancelled';
  outcomeStatus: 'pending' | 'completed' | 'failed_attributable' | 'failed_not_attributable' | 'cancelled' | 'excluded';
}

export function loadOfferScoringTreatment(input: LoadOfferOutcomeInput): 'accepted_commitment_applicable' | 'protected_excluded' | 'not_attributable_excluded' | 'not_applicable' {
  if (['safety_refusal', 'protected_refusal'].includes(input.responseStatus)) return 'protected_excluded';
  if (['carrier_cancelled', 'customer_cancelled', 'cancelled'].includes(input.responseStatus) || input.outcomeStatus === 'failed_not_attributable') return 'not_attributable_excluded';
  if (input.responseStatus === 'accepted') return 'accepted_commitment_applicable';
  return 'not_applicable';
}

export interface EquipmentIncidentInput {
  priorDocumentedDamage: boolean;
  normalWear: boolean;
  manufacturerDefect: boolean;
  carrierOrLessorMaintenanceFailure: boolean;
  outsideContractorControl: boolean;
  investigationStatus: 'open' | 'verified_attributable' | 'verified_partially_attributable' | 'not_attributable' | 'non_preventable' | 'disputed' | 'dismissed' | 'closed';
}

export function equipmentIncidentScoringExcluded(input: EquipmentIncidentInput): boolean {
  return input.priorDocumentedDamage
    || input.normalWear
    || input.manufacturerDefect
    || input.carrierOrLessorMaintenanceFailure
    || input.outsideContractorControl
    || ['open', 'not_attributable', 'non_preventable', 'disputed', 'dismissed'].includes(input.investigationStatus);
}

export function telematicsConfidence(input: { outagePercent: number; verifiedSpeedLimitPercent: number; gpsAccuracyAcceptablePercent: number }): ConfidenceStatus {
  if (input.outagePercent >= 25) return 'missing_source_data';
  if (input.outagePercent > 5 || input.verifiedSpeedLimitPercent < 90 || input.gpsAccuracyAcceptablePercent < 90) return 'provisional';
  return 'complete';
}

export function positiveInspectionCannotClearCriticalGate(args: { cleanInspectionCount: number; activeCriticalOrMajorGate: boolean }): boolean {
  return args.cleanInspectionCount > 0 && args.activeCriticalOrMajorGate;
}
