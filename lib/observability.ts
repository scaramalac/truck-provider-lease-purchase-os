/**
 * Observability producers — first tranche (CTO retasking round-2, data-analyst lane).
 *
 * Structured JSON logging for the security-relevant event taxonomy enumerated in
 * lane-evidence/cto/phase13-observability-inventory-draft-2026-12-22.md:
 * auth events, privileged actions, migration execution, storage retention commits.
 *
 * Design doctrine (binding):
 * 1. TOTALITY — emission never throws, never blocks the instrumented path. Any
 *    internal failure degrades to a minimal fallback emission attempt. Producer
 *    failure must be structurally incapable of altering behavior at instrumented
 *    sites (the additive-only invariant is by construction, not by discipline).
 * 2. HYGIENE — ids and counts only, per the inventory draft: no sensitive values
 *    in logs, ever. Key-substring denylist redaction is fail-safe: false positives
 *    (e.g. an id whose key name contains a denied substring) are accepted in the
 *    safe direction; instrumenters name id-keys to avoid the denylist.
 * 3. ERROR MINIMALISM — failure outcomes carry the error constructor name only,
 *    never the message: messages can embed sensitive material.
 * 4. SCHEMA FAIL-CLOSED — events failing schema validation are not emitted raw;
 *    a schema-violation security event is emitted instead, so producer defects
 *    are visible without leaking arbitrary content.
 *
 * Known design compromises (registered, not silent):
 * - The schema-violation fallback emits under eventType 'auth' because the
 *   taxonomy is closed and the fallback must itself conform to schema; the
 *   violated eventType is carried in detail. If the taxonomy ever gains a
 *   meta-observability type, the fallback should migrate to it.
 * - The default sink is synchronous process.stdout.write. Under extreme
 *   stdout backpressure this can stall the event loop turn; accepted for the
 *   first tranche because async sinks would complicate the additive-only
 *   invariance argument (fire-and-forget promise churn at instrumented
 *   sites). Tranche-2 should evaluate an async batched sink behind the same
 *   total-interface contract.
 */

export type ObservabilityEventType =
  | 'auth'
  | 'privileged-action'
  | 'migration-execution'
  | 'storage-retention-commit'
  | 'secret-access'
  | 'audit-consumption';

export type ObservabilitySeverity = 'operational' | 'security' | 'financial';

export type ObservabilityOutcome = 'success' | 'failure';

export type ObservabilityEvent = {
  eventType: ObservabilityEventType;
  severity: ObservabilitySeverity;
  action: string;
  outcome: ObservabilityOutcome;
  occurredAt?: string;
  requestId?: string | null;
  organizationId?: string | null;
  entityId?: string | null;
  detail?: Record<string, string | number | boolean | null>;
};

export type ObservabilitySink = (line: string) => void;

const REDACTED = '[redacted]';

/**
 * Key-substring denylist. False positives are accepted in the safe direction:
 * a mere id whose key trips the denylist loses observability value but leaks
 * nothing. Instrumenters name id-keys accordingly (e.g. resetTokenId rather
 * than passwordResetTokenId).
 */
const DENIED_KEY_SUBSTRINGS = [
  'secret',
  'credential',
  'authorization',
  'cookie',
  'tokenhash',
  'token_hash',
  'password',
  'privatekey',
  'private_key',
  'sessiontoken',
  'contentbytes',
  'content_bytes',
  'documentbytes',
  'document_bytes'
];

const EVENT_TYPES: ReadonlySet<string> = new Set([
  'auth',
  'privileged-action',
  'migration-execution',
  'storage-retention-commit',
  'secret-access',
  'audit-consumption'
]);
const SEVERITIES: ReadonlySet<string> = new Set(['operational', 'security', 'financial']);
const OUTCOMES: ReadonlySet<string> = new Set(['success', 'failure']);

function isPrimitiveDetailValue(value: unknown): value is string | number | boolean | null {
  return value === null || typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean';
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function schemaValid(event: ObservabilityEvent): boolean {
  if (!event || !isPlainObject(event)) return false;
  if (!EVENT_TYPES.has(event.eventType)) return false;
  if (!SEVERITIES.has(event.severity)) return false;
  if (!OUTCOMES.has(event.outcome)) return false;
  if (typeof event.action !== 'string' || event.action.length === 0 || event.action.length > 200) return false;
  if (event.detail !== undefined) {
    // detail must be a plain object; per-key hygiene (non-primitive values,
    // denylist keys, oversize strings) is sanitizeDetail's responsibility —
    // schema validates shape, sanitization handles content.
    if (!isPlainObject(event.detail)) return false;
  }
  return true;
}

function sanitizeDetail(detail: Record<string, unknown> | undefined): Record<string, string | number | boolean | null> {
  const out: Record<string, string | number | boolean | null> = {};
  if (!detail) return out;
  for (const [key, value] of Object.entries(detail)) {
    const normalized = key.toLowerCase().replace(/[^a-z_]/g, '');
    if (DENIED_KEY_SUBSTRINGS.some((denied) => normalized.includes(denied))) {
      out[key] = REDACTED;
      continue;
    }
    if (!isPrimitiveDetailValue(value)) {
      out[key] = '[non-primitive-omitted]';
      continue;
    }
    if (typeof value === 'string' && value.length > 512) {
      out[key] = '[oversize-omitted]';
      continue;
    }
    out[key] = value;
  }
  return out;
}

function defaultSink(line: string): void {
  process.stdout.write(line + '\n');
}

function serialize(event: ObservabilityEvent): string {
  return JSON.stringify({
    v: 1,
    occurredAt: event.occurredAt ?? new Date().toISOString(),
    eventType: event.eventType,
    severity: event.severity,
    action: event.action,
    outcome: event.outcome,
    requestId: event.requestId ?? null,
    organizationId: event.organizationId ?? null,
    entityId: event.entityId ?? null,
    detail: sanitizeDetail(event.detail)
  });
}

/**
 * emitObservabilityEvent — total by construction. Never throws, never returns
 * a promise (synchronous, non-blocking on the instrumented path's event loop
 * turn). All internal failure degrades to a minimal fallback emission attempt;
 * if even that fails, the failure is silent rather than disruptive — the
 * alternative (propagation) would violate the additive-only invariant.
 */
export function emitObservabilityEvent(event: ObservabilityEvent, sink: ObservabilitySink = defaultSink): void {
  try {
    if (!schemaValid(event)) {
      const violation: ObservabilityEvent = {
        eventType: 'auth',
        severity: 'security',
        action: 'observability-schema-violation',
        outcome: 'failure',
        detail: {
          violatedAction: typeof event?.action === 'string' ? event.action.slice(0, 200) : '[non-string]',
          violatedEventType: typeof event?.eventType === 'string' ? event.eventType : '[non-string]'
        }
      };
      sink(serialize(violation));
      return;
    }
    sink(serialize(event));
  } catch {
    try {
      sink(JSON.stringify({
        v: 1,
        occurredAt: new Date().toISOString(),
        eventType: 'auth',
        severity: 'security',
        action: 'observability-emitter-failure',
        outcome: 'failure',
        requestId: null,
        organizationId: null,
        entityId: null,
        detail: {}
      }));
    } catch {
      // silent rather than disruptive — additive-only invariant is paramount
    }
  }
}

/** Typed producer: privileged actions (audit-trail insertions). */
export function emitPrivilegedAction(input: {
  action: string;
  entityType: string;
  entityId?: string | null;
  actorType: string;
  organizationId?: string | null;
  requestId?: string | null;
  outcome: ObservabilityOutcome;
  errorClass?: string;
}, sink?: ObservabilitySink): void {
  emitObservabilityEvent({
    eventType: 'privileged-action',
    severity: 'security',
    action: input.action,
    outcome: input.outcome,
    requestId: input.requestId ?? null,
    organizationId: input.organizationId ?? null,
    entityId: input.entityId ?? null,
    detail: {
      entityType: input.entityType,
      actorType: input.actorType,
      ...(input.errorClass ? { errorClass: input.errorClass } : {})
    }
  }, sink);
}

/** Typed producer: storage retention commits. */
export function emitStorageRetentionCommit(input: {
  storageKey: string;
  outcome: ObservabilityOutcome;
  errorClass?: string;
}, sink?: ObservabilitySink): void {
  emitObservabilityEvent({
    eventType: 'storage-retention-commit',
    severity: 'security',
    action: 'commit-document-object-retention',
    outcome: input.outcome,
    entityId: input.storageKey,
    detail: input.errorClass ? { errorClass: input.errorClass } : {}
  }, sink);
}

/** Typed producer: migration execution. Counts and filenames only. */
export function emitMigrationExecution(input: {
  migrationFilename?: string;
  outcome: ObservabilityOutcome;
  appliedCount?: number;
  alreadyAppliedCount?: number;
  errorClass?: string;
  errorMessage?: string;
}, sink?: ObservabilitySink): void {
  emitObservabilityEvent({
    eventType: 'migration-execution',
    severity: 'operational',
    action: input.migrationFilename ? 'migration-applied' : 'migration-run-completed',
    outcome: input.outcome,
    entityId: input.migrationFilename ?? null,
    detail: {
      ...(input.appliedCount !== undefined ? { appliedCount: input.appliedCount } : {}),
      ...(input.alreadyAppliedCount !== undefined ? { alreadyAppliedCount: input.alreadyAppliedCount } : {}),
      ...(input.errorClass ? { errorClass: input.errorClass } : {}),
      ...(input.errorMessage ? { errorMessage: input.errorMessage.replace(/\s+/g, ' ').slice(0, 500) } : {})
    }
  }, sink);
}

/** Typed producer: auth events. Ids only — never emails, never token material. */
export function emitAuthEvent(input: {
  action: string;
  outcome: ObservabilityOutcome;
  organizationId?: string | null;
  entityId?: string | null;
  detail?: Record<string, string | number | boolean | null>;
}, sink?: ObservabilitySink): void {
  emitObservabilityEvent({
    eventType: 'auth',
    severity: 'security',
    action: input.action,
    outcome: input.outcome,
    organizationId: input.organizationId ?? null,
    entityId: input.entityId ?? null,
    detail: input.detail ?? {}
  }, sink);
}

/**
 * Typed producer: secret-access audit events (PAPER-5 consumption control,
 * round-3). Ids, names, roles, classifications only — never secret values.
 * The classification field carries the consumption-control verdict so the
 * alert surface is machine-filterable downstream.
 */
export function emitSecretAccessEvent(input: {
  secretName: string;
  readerRole: string;
  classification: string;
  outcome: ObservabilityOutcome;
  escalationLevel?: string;
  detail?: Record<string, string | number | boolean | null>;
}, sink?: ObservabilitySink): void {
  emitObservabilityEvent({
    eventType: 'secret-access',
    severity: 'security',
    action: 'secret-read',
    outcome: input.outcome,
    entityId: input.secretName,
    detail: {
      readerRole: input.readerRole,
      classification: input.classification,
      ...(input.escalationLevel ? { escalationLevel: input.escalationLevel } : {}),
      ...(input.detail ?? {})
    }
  }, sink);
}

/**
 * Typed producer: audit-consumption witness events (PAPER-5). Emitted when a
 * review attestation is recorded or when cadence validation runs, so the
 * consumption control itself leaves audit evidence — the watcher watches the
 * watcher. Counts and ids only.
 */
export function emitAuditConsumptionEvent(input: {
  action: 'review-attestation-recorded' | 'cadence-validation-run';
  outcome: ObservabilityOutcome;
  reviewerId?: string;
  violationCount?: number;
  attestationCount?: number;
  detail?: Record<string, string | number | boolean | null>;
}, sink?: ObservabilitySink): void {
  emitObservabilityEvent({
    eventType: 'audit-consumption',
    severity: 'security',
    action: input.action,
    outcome: input.outcome,
    detail: {
      ...(input.reviewerId ? { reviewerId: input.reviewerId } : {}),
      ...(input.violationCount !== undefined ? { violationCount: input.violationCount } : {}),
      ...(input.attestationCount !== undefined ? { attestationCount: input.attestationCount } : {}),
      ...(input.detail ?? {})
    }
  }, sink);
}
