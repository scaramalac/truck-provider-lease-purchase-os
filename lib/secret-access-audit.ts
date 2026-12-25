/**
 * Secret-access audit — consumption half (CTO retasking round-3, data-analyst lane, PAPER-5).
 *
 * PAPER-5 (security-reviewer paper register): secret-access audit exists as
 * collection, not as an operating security control. This module is the
 * locally-implementable consumption half: the expected-reader inventory, the
 * classification arithmetic distinguishing expected from unexpected readers,
 * escalation semantics, and machine-checkable witnesses that audit events are
 * consumed (reviewed at cadence) not merely collected.
 *
 * Design doctrine (binding):
 * 1. FAIL-CLOSED CLASSIFICATION — anything not positively expected classifies
 *    toward alert, never toward silence. Unknown secrets, unknown readers,
 *    malformed inputs: all classify unexpected. The inventory is a whitelist,
 *    and whitelist-miss is never silent.
 * 2. PURITY — classification, escalation, and cadence arithmetic are pure
 *    functions of their inputs. No I/O, no clock access except through
 *    injected `now` parameters. The consumption control's logic is testable
 *    locally in full; provisioning-gated residue (actual CloudTrail wiring,
 *    alert delivery) is registered in the docs artifact, not pretended here.
 * 3. INVENTORY HYGIENE — the reader inventory names secrets and reader roles
 *    only. It contains no secret values, no ARNs embedding account ids, no
 *    environment-specific resource identifiers. Names+roles are the control
 *    plane; values are the data plane and never appear here.
 * 4. WITNESS MACHINE-CHECKABILITY — review attestations are validated by
 *    arithmetic, not judgment: cadence compliance, coverage monotonicity, and
 *    gap detection are decidable by the functions in this module. A review
 *    process that cannot produce passing attestations is, by construction,
 *    detectable as non-consumption.
 *
 * Known design compromises (registered, not silent):
 * - The expected-reader inventory is seeded from the architecture as documented
 *   in the security paper register and phase-13 deployment docs; actual deployed
 *   reader identities are provisioning-gated knowledge. The inventory format is
 *   the deliverable; its population with live identities is operational residue.
 * - Escalation thresholds are initial values chosen conservatively (alert at a
 *   single unexpected read). Tuning is an operational decision requiring live
 *   traffic data; the arithmetic supports reconfiguration without code change.
 *
 * ATTESTATION-FABRICATION CEILING (registered per ariel's PR170 verification —
 * the deepest residual of the design): attestations are self-asserted data.
 * Chain validation constrains internal consistency, not correspondence to
 * reality; deliberate fabrication of a well-formed chain is unaddressed except
 * at the ground-truth anchor (optional machine-computed event counts binding
 * eventsReviewed — partial anchoring at exactly one machine-computable point).
 * Full machine-binding of human review is impossible at the epistemic ceiling;
 * whether stronger binding (countersignature, append-only-store anchoring) is
 * required is an owner/CTO adjudication — same launderable-attestation genus
 * as PR159's custody booleans, one level up.
 */

// ---------------------------------------------------------------------------
// Expected-reader inventory
// ---------------------------------------------------------------------------

/**
 * Reader roles. The closed set of identities that can legitimately read secret
 * material in the deployed system, per the phase-13 architecture: the ECS
 * execution plane injects runtime secrets; the migration job reads database
 * credentials; controlled-operator covers breakglass-style human access, which
 * is expected to be rare and always reviewable.
 */
export type SecretReaderRole =
  | 'ecs-execution-plane'
  | 'migration-job'
  | 'controlled-operator'
  | 'deploy-workflow';

export const SECRET_READER_ROLES: readonly SecretReaderRole[] = [
  'ecs-execution-plane',
  'migration-job',
  'controlled-operator',
  'deploy-workflow'
];

/**
 * One inventory entry: a secret name (or exact prefix family) and the reader
 * roles expected to access it. `secretName` is the logical secret identifier
 * as it would appear in audit evidence — never the secret value.
 */
export type SecretReaderInventoryEntry = {
  secretName: string;
  expectedReaders: readonly SecretReaderRole[];
  rationale: string;
};

/**
 * The expected-reader inventory. Seeded from the documented architecture:
 * database role secrets are read by the ECS execution plane (injection) and
 * the migration job; application secrets are read by the execution plane;
 * operator-accessible secrets additionally admit controlled-operator.
 *
 * Additive maintenance rule: new secrets MUST be registered here before
 * deployment, or their first access classifies unexpected (fail-closed —
 * correct direction: unregistered secrets surface loudly).
 */
export const EXPECTED_SECRET_READERS: readonly SecretReaderInventoryEntry[] = [
  {
    secretName: 'lpos/database-url',
    expectedReaders: ['ecs-execution-plane', 'migration-job'],
    rationale: 'runtime anonymous-role connection string injected at task start; migration job reads for schema application'
  },
  {
    secretName: 'lpos/database-url-management',
    expectedReaders: ['ecs-execution-plane', 'migration-job'],
    rationale: 'management-role connection string; same injection shape'
  },
  {
    secretName: 'lpos/database-url-contractor',
    expectedReaders: ['ecs-execution-plane', 'migration-job'],
    rationale: 'contractor-role connection string; same injection shape'
  },
  {
    secretName: 'lpos/database-url-system',
    expectedReaders: ['ecs-execution-plane', 'migration-job'],
    rationale: 'system-role connection string; same injection shape'
  },
  {
    secretName: 'lpos/database-url-migration',
    expectedReaders: ['migration-job'],
    rationale: 'migration-owner connection string; execution plane has no need — narrower inventory entry by design'
  },
  {
    secretName: 'lpos/mfa-encryption-key',
    expectedReaders: ['ecs-execution-plane'],
    rationale: 'MFA encryption/decryption path is runtime-only; migration job never reads'
  },
  {
    secretName: 'lpos/session-signing-secret',
    expectedReaders: ['ecs-execution-plane'],
    rationale: 'session lifecycle is runtime-only'
  },
  {
    secretName: 'lpos/storage-signing-credentials',
    expectedReaders: ['ecs-execution-plane', 'deploy-workflow'],
    rationale: 'object-storage signing at runtime; deploy workflow validates wiring shape'
  }
] as const;

// ---------------------------------------------------------------------------
// Classification — fail-closed whitelist arithmetic
// ---------------------------------------------------------------------------

export type SecretAccessClassification =
  | 'expected'
  | 'unexpected-reader'
  | 'unknown-secret'
  | 'unknown-reader-role'
  | 'malformed-input';

export type SecretAccessInput = {
  secretName?: unknown;
  readerRole?: unknown;
};

/**
 * classifySecretAccess — pure, total, fail-closed. Returns 'expected' ONLY
 * when the secret is registered AND the reader role is valid AND the role is
 * in the entry's expected-reader list. Every other shape classifies toward
 * alert. Never throws.
 */
export function classifySecretAccess(input: SecretAccessInput): SecretAccessClassification {
  try {
    if (!input || typeof input.secretName !== 'string' || input.secretName.length === 0) {
      return 'malformed-input';
    }
    if (typeof input.readerRole !== 'string' || input.readerRole.length === 0) {
      return 'malformed-input';
    }
    if (!SECRET_READER_ROLES.includes(input.readerRole as SecretReaderRole)) {
      return 'unknown-reader-role';
    }
    const entry = EXPECTED_SECRET_READERS.find((e) => e.secretName === input.secretName);
    if (!entry) {
      return 'unknown-secret';
    }
    return entry.expectedReaders.includes(input.readerRole as SecretReaderRole)
      ? 'expected'
      : 'unexpected-reader';
  } catch {
    return 'malformed-input';
  }
}

/** True when the classification must raise a security event — everything except 'expected'. */
export function classificationRequiresAlert(classification: SecretAccessClassification): boolean {
  return classification !== 'expected';
}

// ---------------------------------------------------------------------------
// Escalation arithmetic — windowed counting over classified events
// ---------------------------------------------------------------------------

export type ClassifiedAccess = {
  occurredAtMs: number;
  classification: SecretAccessClassification;
};

export type EscalationLevel = 'none' | 'security-event' | 'incident';

/**
 * Escalation thresholds (initial conservative values; reconfigurable without
 * code change — see header compromise registration).
 *
 * - A single non-expected classification within the window is a security event.
 * - INCIDENT_THRESHOLD or more within the window escalates to incident.
 */
export const ESCALATION_WINDOW_MS = 60 * 60 * 1000; // one hour
export const INCIDENT_THRESHOLD = 3;

export function evaluateEscalation(
  events: readonly ClassifiedAccess[],
  nowMs: number,
  windowMs: number = ESCALATION_WINDOW_MS,
  incidentThreshold: number = INCIDENT_THRESHOLD
): { level: EscalationLevel; alertingCount: number; windowStartMs: number } {
  const windowStartMs = nowMs - windowMs;
  let alertingCount = 0;
  for (const event of events) {
    if (!event || typeof event.occurredAtMs !== 'number' || Number.isNaN(event.occurredAtMs)) continue;
    if (event.occurredAtMs >= windowStartMs && event.occurredAtMs <= nowMs) {
      if (classificationRequiresAlert(event.classification)) {
        alertingCount += 1;
      }
    }
  }
  const level: EscalationLevel =
    alertingCount === 0 ? 'none' : alertingCount >= incidentThreshold ? 'incident' : 'security-event';
  return { level, alertingCount, windowStartMs };
}

// ---------------------------------------------------------------------------
// Review attestations — machine-checkable witnesses of consumption
// ---------------------------------------------------------------------------

/**
 * A review attestation: the reviewer's signed-off statement that audit
 * evidence covering [windowStartMs, windowEndMs] was reviewed at reviewedAtMs.
 * The witness chain of attestations over consecutive windows is the
 * machine-checkable evidence that audit events are consumed, not merely
 * collected.
 */
export type ReviewAttestation = {
  reviewerId: string;
  windowStartMs: number;
  windowEndMs: number;
  reviewedAtMs: number;
  eventsReviewed: number;
  unexpectedFindings: number;
};

/** Required review cadence: every window must be reviewed within this much
 *  time of its close. Initial value: 24 hours — daily review rhythm. */
export const REVIEW_CADENCE_MS = 24 * 60 * 60 * 1000;

export type AttestationViolation = {
  kind:
    | 'late-review'
    | 'coverage-gap'
    | 'coverage-overlap'
    | 'non-monotonic-windows'
    | 'invalid-attestation-shape'
    | 'review-before-window-close'
    | 'empty-reviewer'
    | 'ground-truth-mismatch';
  detail: string;
  attestationIndex?: number;
};

function attestationShapeValid(a: ReviewAttestation): boolean {
  if (!a || typeof a !== 'object') return false;
  if (typeof a.reviewerId !== 'string' || a.reviewerId.length === 0) return false;
  for (const key of ['windowStartMs', 'windowEndMs', 'reviewedAtMs', 'eventsReviewed', 'unexpectedFindings'] as const) {
    if (typeof a[key] !== 'number' || Number.isNaN(a[key])) return false;
  }
  if (a.windowEndMs <= a.windowStartMs) return false;
  if (a.eventsReviewed < 0 || a.unexpectedFindings < 0) return false;
  return true;
}

/**
 * validateReviewAttestations — pure arithmetic over the witness chain.
 * Returns every violation found; an empty array means the chain is
 * machine-checkably consistent with consumption at the required cadence.
 *
 * Checks:
 * - shape validity per attestation
 * - review performed after window close, within cadence of close
 * - windows monotonically non-overlapping in review order
 * - coverage-gap detection: consecutive windows must chain (each window starts
 *   at or before the prior window's end plus tolerance) — a gap in coverage is
 *   a gap in consumption, and non-consumption must surface.
 */
export function validateReviewAttestations(
  attestations: readonly ReviewAttestation[],
  cadenceMs: number = REVIEW_CADENCE_MS,
  chainToleranceMs: number = 0,
  groundTruthEventCounts?: Readonly<Record<string, number>>
): AttestationViolation[] {
  const violations: AttestationViolation[] = [];
  attestations.forEach((a, index) => {
    if (!attestationShapeValid(a)) {
      violations.push({
        kind: 'invalid-attestation-shape',
        detail: 'attestation fails shape validation (missing/invalid fields or inverted window)',
        attestationIndex: index
      });
      return;
    }
    if (groundTruthEventCounts) {
      const machineCount = groundTruthEventCounts[String(a.windowEndMs)];
      if (typeof machineCount === 'number' && Number.isInteger(machineCount) && machineCount >= 0 && a.eventsReviewed !== machineCount) {
        violations.push({
          kind: 'ground-truth-mismatch',
          detail: `eventsReviewed ${a.eventsReviewed} does not match machine-computed count ${machineCount} for the window — attestation departs from anchored ground truth`,
          attestationIndex: index
        });
      }
    }
    if (a.reviewedAtMs < a.windowEndMs) {
      violations.push({
        kind: 'review-before-window-close',
        detail: 'review timestamp precedes window close — the review cannot have covered the full window',
        attestationIndex: index
      });
    }
    if (a.reviewedAtMs - a.windowEndMs > cadenceMs) {
      violations.push({
        kind: 'late-review',
        detail: `review occurred ${a.reviewedAtMs - a.windowEndMs}ms after window close, exceeding cadence ${cadenceMs}ms`,
        attestationIndex: index
      });
    }
  });
  for (let i = 1; i < attestations.length; i++) {
    const prev = attestations[i - 1];
    const curr = attestations[i];
    if (!prev || !curr) continue;
    if (!attestationShapeValid(prev) || !attestationShapeValid(curr)) continue;
    if (curr.windowStartMs < prev.windowStartMs) {
      violations.push({
        kind: 'non-monotonic-windows',
        detail: 'window ordering regresses — the chain cannot represent consecutive coverage',
        attestationIndex: i
      });
      continue;
    }
    if (curr.windowStartMs < prev.windowEndMs) {
      violations.push({
        kind: 'coverage-overlap',
        detail: 'overlapping windows — double-review evidence suggests reconstruction, not routine',
        attestationIndex: i
      });
    }
    if (curr.windowStartMs > prev.windowEndMs + chainToleranceMs) {
      violations.push({
        kind: 'coverage-gap',
        detail: `coverage gap of ${curr.windowStartMs - prev.windowEndMs}ms between consecutive windows — audit events in the gap are unreviewed`,
        attestationIndex: i
      });
    }
  }
  return violations;
}

/**
 * consumptionWitnessPasses — the single machine-checkable verdict: true iff
 * the witness chain is violation-free. This is the function a CI or gate
 * harness calls to assert consumption-not-merely-collection.
 */
export function consumptionWitnessPasses(
  attestations: readonly ReviewAttestation[],
  groundTruthEventCounts?: Readonly<Record<string, number>>
): boolean {
  return validateReviewAttestations(attestations, undefined, undefined, groundTruthEventCounts).length === 0;
}
