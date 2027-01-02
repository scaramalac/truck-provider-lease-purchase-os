import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

/**
 * Static-analysis instrument for the wave-2A throw-refusal repair of
 * lib/actions/lifecycle.ts. Pins:
 *  - every refusal-definite validation/authority/existence gate converted to a
 *    registered kebab-case keyed redirect;
 *  - the lone invariant/machinery crash ('purchase schedule not created')
 *    remains a loud internal throw;
 *  - error.message is used only for internal pattern classification in the
 *    schedule-create catch, never as operator-visible passthrough;
 *  - outcome-uncertain/unclassified failure paths carry no copy asserting
 *    write state in either direction;
 *  - withDbContext remains transactional, so the one converted authority gate
 *    that can fire after the title-event insert still rolls back before the
 *    keyed redirect propagates.
 */

const source = readFileSync(join(process.cwd(), 'lib/actions/lifecycle.ts'), 'utf8');

const CONVERTED_KEYS = [
  'application-not-found',
  'onboarding-task-not-found',
  'onboarding-tasks-incomplete',
  'authenticated-session-required',
  'in-house-financing-entity-missing',
  'equipment-acquisition-record-required',
  'invalid-in-house-financing-term',
  'canonical-purchase-option-nonzero',
  'canonical-residual-obligation-nonzero',
  'canonical-startup-deferral-invalid',
  'equipment-acquisition-record-not-found',
  'acquisition-equipment-unit-mismatch',
  'vehicle-purchase-evidence-required',
  'reconditioning-evidence-required',
  'canonical-acquisition-basis-invalid',
  'canonical-cash-price-mismatch',
  'canonical-payment-stream-mismatch'
] as const;

const REMOVED_THROW_TEXT = [
  'application not found',
  'task not found',
  'onboarding tasks remain incomplete',
  'Authenticated session token is required',
  'Equipment Group LLC legal entity is required for in-house financing',
  'documented equipment acquisition record is required for in-house financing',
  'in-house financing term must correspond to 12, 18, 24, 30, or 36 months',
  'canonical program schedules must not carry a nonzero purchase option amount',
  'canonical program schedules must not carry a residual obligation',
  'canonical program schedules require the fixed two-week startup deferral',
  'equipment acquisition record not found in organization',
  'acquisition record does not evidence the same equipment unit as the schedule',
  'canonical program schedules require documented vehicle purchase cost evidence retained in the transaction file',
  'documented reconditioning cost requires reconditioning evidence retained in the transaction file',
  'canonical acquisition-cost basis must be exactly divisible by four for the exact 25 percent markup',
  'agreed equipment value must exactly equal the canonical cash price derived from the evidence-bound acquisition-cost basis',
  'initial payment plus the full payment stream must exactly equal the canonical cash price with zero residual'
] as const;

describe('throw-refusal repair — lib/actions/lifecycle.ts', () => {
  it('pins every converted keyed redirect is present with its registered key', () => {
    for (const key of CONVERTED_KEYS) {
      const surface = key === 'application-not-found' || key === 'onboarding-task-not-found' || key === 'onboarding-tasks-incomplete'
        ? '/contractors'
        : '/ownership-progress';
      expect(source).toContain(`redirect('${surface}?error=${key}')`);
    }
  });

  it('pins the three converted session-token authority gates, including the intra-write title-event gate', () => {
    const occurrences = source.match(/redirect\('\/ownership-progress\?error=authenticated-session-required'\)/g) ?? [];
    expect(occurrences.length).toBe(3);
    const titleInsert = source.indexOf('insert into title_transfer_events');
    const titleSessionGate = source.indexOf("redirect('/ownership-progress?error=authenticated-session-required')", titleInsert);
    expect(titleInsert).toBeGreaterThan(-1);
    expect(titleSessionGate).toBeGreaterThan(titleInsert);
  });

  it('pins exactly one remaining throw new Error site: the impossible insert-shape invariant', () => {
    const sites = source.match(/throw new Error\(/g) ?? [];
    expect(sites.length).toBe(1);
    expect(source).toContain("throw new Error('purchase schedule not created')");
  });

  it('pins every converted refusal-definite throw literal is gone', () => {
    for (const text of REMOVED_THROW_TEXT) {
      expect(source).not.toContain(`throw new Error('${text}')`);
    }
  });

  it('pins all error keys are kebab-case and specific', () => {
    const keys = [...source.matchAll(/error=([a-z0-9-]+)/g)].map((match) => match[1]);
    expect(keys.length).toBeGreaterThanOrEqual(CONVERTED_KEYS.length);
    for (const key of keys) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)+$/);
      expect(key).not.toBe('error');
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
    }
  });

  it('pins no raw internal error passthrough reaches the operator', () => {
    expect(source).not.toMatch(/return\s+.*error\.message/);
    expect(source).not.toMatch(/redirect\(`[^`]*\$\{[^}]*message/);
    expect(source).not.toMatch(/error=.*encodeURIComponent\(message/);
    const errorMessageLines = source.split('\n').filter((line) => line.includes('error.message'));
    expect(errorMessageLines).toEqual(['    const message = String(error instanceof Error ? error.message : error);']);
  });

  it('pins the schedule-create catch uses extraction only for internal classification and preserves loud re-throw', () => {
    expect(source).toContain("message.includes('duplicate key')");
    expect(source).toContain("message.includes('foreign key')");
    expect(source).toContain("redirect('/ownership-progress?error=duplicate-purchase-schedule')");
    expect(source).toContain("redirect('/ownership-progress?error=invalid-schedule-reference')");
    expect(source).toContain('throw error;');
  });

  it('pins outcome-uncertain paths carry no write-state assertions in either direction', () => {
    expect(source).not.toMatch(/was not saved/i);
    expect(source).not.toMatch(/has been saved/i);
    expect(source).not.toMatch(/no changes were made/i);
    expect(source).not.toMatch(/write did not/i);
    expect(source).not.toMatch(/error=[a-z0-9-]*(succeeded|completed|failed|not-saved|rolled-back)/);
  });

  it('pins withDbContext transactionality so intra-write keyed refusals roll back before propagation', () => {
    const db = readFileSync(join(process.cwd(), 'lib/db.ts'), 'utf8');
    const fnStart = db.indexOf('export async function withDbContext');
    const fnSlice = db.slice(fnStart, fnStart + 3000);
    expect(fnSlice).toContain("await client.query('begin')");
    expect(fnSlice).toContain("await client.query('commit')");
    expect(fnSlice).toContain("await client.query('rollback')");
  });

  it('pins success-path echo texture and forbids silent bare redirects', () => {
    expect(source).toContain('`/contractors?application=${encodeURIComponent(outcome.applicationId)}`');
    expect(source).toContain('redirect(`/contractors?applicationReviewed=${encodeURIComponent(parsed.applicationId)}&decision=${encodeURIComponent(parsed.decision)}`)');
    expect(source).toContain('redirect(`/contractors?taskCompleted=${encodeURIComponent(parsed.taskId)}`)');
    expect(source).toContain('redirect(`/contractors?complianceRecord=${encodeURIComponent(result.rows[0]!.id)}`)');
    expect(source).toContain('redirect(`/contractors?complianceVerified=${encodeURIComponent(id)}`)');
    expect(source).toContain('redirect(`/contractors?contractorActivated=${encodeURIComponent(contractorId)}`)');
    expect(source).toContain('redirect(`/contractors?lifecycleEvent=${encodeURIComponent(lifecycleEventId)}`)');
    expect(source).toContain('redirect(`/equipment?event=${encodeURIComponent(equipmentEventId)}`)');
    expect(source).toContain('redirect(`/equipment?assignmentEnded=${encodeURIComponent(assignmentId)}`)');
    expect(source).toContain('redirect(`/ownership-progress?schedule=${encodeURIComponent(result)}`)');
    expect(source).toContain('redirect(`/ownership-progress?payment=${encodeURIComponent(outcome.paymentId)}`)');
    expect(source).toContain('`/ownership-progress?titleEvent=${encodeURIComponent(outcome.titleEventId)}`');
    expect(source).toContain('redirect(`/disputes?dispute=${encodeURIComponent(parsed.disputeId)}&status=${encodeURIComponent(parsed.status)}`)');
    expect(source).not.toContain("redirect('/contractors')");
    expect(source).not.toContain("redirect('/ownership-progress')");
    expect(source).not.toContain("redirect('/equipment')");
    expect(source).not.toContain("redirect('/disputes')");
  });
});
