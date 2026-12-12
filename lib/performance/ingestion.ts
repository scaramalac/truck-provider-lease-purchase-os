import { z } from 'zod';
import { parseCsv, payloadHash, sha256Text } from '@/lib/integrations/csv';
import { mergeSourceRecordsByCanonicalKey } from './engine';

const telematicsCsvSchema = z.object({
  source_identifier: z.string().min(1),
  canonical_key: z.string().min(1),
  contractor_reference: z.string().min(1),
  driver_reference: z.string().min(1),
  event_type: z.enum(['speeding','harsh_braking','harsh_acceleration','harsh_cornering','distraction','seatbelt','hos_violation','unassigned_driving','eld_malfunction','collision_alert','idling','positive_behavior']),
  occurred_at: z.string().refine((value) => !Number.isNaN(Date.parse(value)), 'must be a valid timestamp'),
  severity: z.enum(['minor','moderate','serious','critical']),
  operational_status: z.enum(['driving','on_duty_not_driving','off_duty_operational','yard_move','personal_conveyance','unknown']).default('driving'),
  provider: z.string().min(1).default('synthetic-telematics'),
  generalized_location: z.string().max(200).optional(),
  posted_speed_mph: z.string().optional(),
  observed_speed_mph: z.string().optional(),
  speed_limit_confidence: z.enum(['verified','probable','unverified','invalid']).default('unverified'),
  duration_seconds: z.string().optional(),
  gps_accuracy_meters: z.string().optional()
});

export type PerformanceTelematicsCsvRow = z.infer<typeof telematicsCsvSchema>;

export function validatePerformanceTelematicsCsv(text: string) {
  const rawRows = parseCsv(text);
  return rawRows.map((row, index) => {
    const errors: string[] = [];
    const parsed = telematicsCsvSchema.safeParse(row);
    if (!parsed.success) errors.push(...parsed.error.issues.map((issue) => `${issue.path.join('.')}: ${issue.message}`));
    if ('latitude' in row || 'longitude' in row || 'precise_location' in row) {
      errors.push('precise location fields are prohibited in the generic performance ingestion fixture');
    }
    if (row.operational_status === 'personal_conveyance' && (row.generalized_location || row.latitude || row.longitude)) {
      errors.push('personal-conveyance rows must not include unnecessary location detail');
    }
    for (const field of ['posted_speed_mph', 'observed_speed_mph', 'gps_accuracy_meters']) {
      if (row[field] && (!/^\d+(\.\d{1,2})?$/.test(row[field]!) || Number(row[field]) < 0)) errors.push(`${field}: must be a nonnegative number`);
    }
    if (row.duration_seconds && (!/^\d+$/.test(row.duration_seconds) || Number(row.duration_seconds) < 0)) errors.push('duration_seconds: must be nonnegative integer seconds');
    return { row, parsedRow: parsed.success ? parsed.data : null, lineNumber: index + 2, errors, payloadHash: payloadHash(row) };
  });
}

export function summarizeTelematicsIngestion(validatedRows: ReturnType<typeof validatePerformanceTelematicsCsv>) {
  const valid = validatedRows.filter((row) => row.errors.length === 0 && row.parsedRow);
  const canonicalGroups = mergeSourceRecordsByCanonicalKey(valid.map((row) => ({
    sourceType: 'telematics',
    sourceIdentifier: row.parsedRow!.source_identifier,
    canonicalKey: row.parsedRow!.canonical_key,
    payloadHash: row.payloadHash
  })));
  return {
    rowsRead: validatedRows.length,
    validRows: valid.length,
    rejectedRows: validatedRows.length - valid.length,
    canonicalEvents: canonicalGroups.length,
    duplicateRows: canonicalGroups.reduce((sum, group) => sum + group.duplicateCount, 0),
    sourceHash: sha256Text(JSON.stringify(validatedRows.map((row) => row.payloadHash).sort()))
  };
}

export function telematicsSpeedLimitDataQuality(row: PerformanceTelematicsCsvRow): 'complete' | 'provisional' | 'invalid' {
  if (row.event_type !== 'speeding') return 'complete';
  if (row.speed_limit_confidence === 'invalid') return 'invalid';
  if (row.speed_limit_confidence !== 'verified' || !row.posted_speed_mph || !row.observed_speed_mph) return 'provisional';
  return 'complete';
}
