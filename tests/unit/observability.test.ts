import { describe, expect, it } from 'vitest';
import {
  emitAuthEvent,
  emitMigrationExecution,
  emitObservabilityEvent,
  emitPrivilegedAction,
  emitStorageRetentionCommit
} from '@/lib/observability';

function captureSink() {
  const lines: string[] = [];
  return { lines, sink: (line: string) => lines.push(line) };
}

function parse(line: string) {
  return JSON.parse(line) as Record<string, unknown>;
}

describe('observability producers — machine-checked parseability', () => {
  it('every typed producer emits exactly one parseable JSON line per emission', () => {
    const { lines, sink } = captureSink();
    emitPrivilegedAction({ action: 'audit-insert', entityType: 'document', actorType: 'management', outcome: 'success' }, sink);
    emitStorageRetentionCommit({ storageKey: 'deadbeef-key', outcome: 'success' }, sink);
    emitMigrationExecution({ migrationFilename: '0259_x.sql', outcome: 'success' }, sink);
    emitMigrationExecution({ outcome: 'success', appliedCount: 3, alreadyAppliedCount: 250 }, sink);
    emitAuthEvent({ action: 'password-reset-issued', outcome: 'success', entityId: 'some-id' }, sink);
    expect(lines).toHaveLength(5);
    for (const line of lines) {
      const parsed = parse(line);
      expect(parsed.v).toBe(1);
      expect(typeof parsed.occurredAt).toBe('string');
      expect(typeof parsed.eventType).toBe('string');
      expect(typeof parsed.severity).toBe('string');
      expect(typeof parsed.action).toBe('string');
      expect(typeof parsed.outcome).toBe('string');
    }
  });

  it('event types and severities conform to the taxonomy', () => {
    const { lines, sink } = captureSink();
    emitPrivilegedAction({ action: 'x', entityType: 'y', actorType: 'management', outcome: 'success' }, sink);
    emitStorageRetentionCommit({ storageKey: 'k', outcome: 'failure', errorClass: 'Error' }, sink);
    emitMigrationExecution({ outcome: 'success', appliedCount: 1 }, sink);
    emitAuthEvent({ action: 'z', outcome: 'success' }, sink);
    expect(parse(lines[0]!).eventType).toBe('privileged-action');
    expect(parse(lines[0]!).severity).toBe('security');
    expect(parse(lines[1]!).eventType).toBe('storage-retention-commit');
    expect(parse(lines[2]!).eventType).toBe('migration-execution');
    expect(parse(lines[2]!).severity).toBe('operational');
    expect(parse(lines[3]!).eventType).toBe('auth');
  });

  it('failure outcomes carry errorClass only — never messages', () => {
    const { lines, sink } = captureSink();
    emitStorageRetentionCommit({ storageKey: 'k', outcome: 'failure', errorClass: 'S3ServiceException' }, sink);
    const detail = parse(lines[0]!).detail as Record<string, unknown>;
    expect(detail.errorClass).toBe('S3ServiceException');
    expect(JSON.stringify(detail)).not.toContain('message');
  });
});

describe('totality — additive-only invariant by construction', () => {
  it('emission never throws even when the sink throws', () => {
    const throwingSink = () => { throw new Error('sink exploded'); };
    expect(() => emitObservabilityEvent({
      eventType: 'auth', severity: 'security', action: 'x', outcome: 'success'
    }, throwingSink)).not.toThrow();
  });

  it('emission never throws on malformed input — schema-violation emitted instead', () => {
    const { lines, sink } = captureSink();
    emitObservabilityEvent({
      eventType: 'not-a-type' as never, severity: 'security', action: 'x', outcome: 'success'
    }, sink);
    expect(lines).toHaveLength(1);
    expect(parse(lines[0]!).action).toBe('observability-schema-violation');
    expect(parse(lines[0]!).severity).toBe('security');
  });

  it('sink throwing during schema-violation fallback still does not propagate', () => {
    const throwingSink = () => { throw new Error('sink exploded'); };
    expect(() => emitObservabilityEvent({
      eventType: 'bad' as never, severity: 'security', action: 'x', outcome: 'success'
    }, throwingSink)).not.toThrow();
  });

  it('emission is synchronous — returns void, never a promise', () => {
    const { sink } = captureSink();
    const result = emitObservabilityEvent({
      eventType: 'auth', severity: 'security', action: 'x', outcome: 'success'
    }, sink);
    expect(result).toBeUndefined();
  });
});

describe('hygiene — ids and counts only', () => {
  it('denylist keys are redacted — secret-shaped material never emitted in the clear', () => {
    const { lines, sink } = captureSink();
    emitObservabilityEvent({
      eventType: 'auth', severity: 'security', action: 'x', outcome: 'success',
      detail: { sessionTokenHash: 'abc123', secretArn: 'arn:aws:secretsmanager:xyz', userCount: 7 }
    }, sink);
    const detail = parse(lines[0]!).detail as Record<string, unknown>;
    expect(detail.sessionTokenHash).toBe('[redacted]');
    expect(detail.secretArn).toBe('[redacted]');
    expect(detail.userCount).toBe(7);
    expect(lines[0]!).not.toContain('abc123');
    expect(lines[0]!).not.toContain('arn:aws:secretsmanager');
  });

  it('non-primitive detail values are omitted, never serialized deep', () => {
    const { lines, sink } = captureSink();
    emitObservabilityEvent({
      eventType: 'auth', severity: 'security', action: 'x', outcome: 'success',
      detail: { nested: { deep: 'material' } as never }
    }, sink);
    const detail = parse(lines[0]!).detail as Record<string, unknown>;
    expect(detail.nested).toBe('[non-primitive-omitted]');
    expect(lines[0]!).not.toContain('material');
  });

  it('oversize strings are omitted — log-volume hygiene', () => {
    const { lines, sink } = captureSink();
    emitObservabilityEvent({
      eventType: 'auth', severity: 'security', action: 'x', outcome: 'success',
      detail: { big: 'x'.repeat(600) }
    }, sink);
    const detail = parse(lines[0]!).detail as Record<string, unknown>;
    expect(detail.big).toBe('[oversize-omitted]');
  });
});

describe('schema fail-closed', () => {
  it('empty action is a schema violation, not an emission', () => {
    const { lines, sink } = captureSink();
    emitObservabilityEvent({ eventType: 'auth', severity: 'security', action: '', outcome: 'success' }, sink);
    expect(parse(lines[0]!).action).toBe('observability-schema-violation');
  });

  it('null event does not throw — violation emitted', () => {
    const { lines, sink } = captureSink();
    expect(() => emitObservabilityEvent(null as never, sink)).not.toThrow();
    expect(lines).toHaveLength(1);
  });
});
