import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Live-silence severe-repair structural atoms for the settlements surface
// (lane-evidence/cto/live-silence-settlements-census-2027-01-01.md F1/F2).
// These are byte-level control pins; behavioral dispute-terminal coverage lives in
// settlement-floor-lifecycle-actions.test.ts against the scratch migration estate.

const actionSource = readFileSync(join(process.cwd(), 'lib/actions/settlements.ts'), 'utf8');
const pageSource = readFileSync(join(process.cwd(), 'app/(authenticated)/settlements/page.tsx'), 'utf8');

describe('settlements live-silence severe repairs', () => {
  it('F1: draft creation refuses before mutation when the reconciliation legal-entity coordinate is missing', () => {
    const actionStart = actionSource.indexOf('export async function createSettlementDraftAction');
    const actionEnd = actionSource.indexOf('export async function approveSettlementAction');
    const createDraft = actionSource.slice(actionStart, actionEnd);
    const entityGate = createDraft.indexOf("if (!reconciliationLegalEntityId) redirect('/settlements?error=settlement-reconciliation-control-unavailable')");
    const firstMutation = createDraft.indexOf('insert into settlement_statements');
    expect(entityGate).toBeGreaterThan(-1);
    expect(firstMutation).toBeGreaterThan(-1);
    expect(entityGate).toBeLessThan(firstMutation);
    expect(createDraft).not.toContain('if (entity.rows[0])');
    expect(createDraft).toContain('insert into reconciliation_records');
  });

  it('F1 copy is refusal-definite and may assert non-completion because the gate is pre-write', () => {
    expect(pageSource).toContain("'settlement-reconciliation-control-unavailable':");
    const copy = pageSource.match(/'settlement-reconciliation-control-unavailable':\s*'([^']+)'/)?.[1] ?? '';
    expect(copy).toContain('Settlement draft refused');
    expect(copy).toContain('No draft was created');
    expect(copy).toContain('no freight allocation was changed');
  });

  it('F1 approval defense treats missing control evidence as a refusal, not as cleanliness', () => {
    expect(actionSource).toContain("reconciliation_type='settlement_source_to_statement'");
    expect(actionSource).toContain("redirect('/settlements?error=settlement-reconciliation-control-missing')");
    expect(pageSource).toContain("'settlement-reconciliation-control-missing':");
    const copy = pageSource.match(/'settlement-reconciliation-control-missing':\s*'([^']+)'/)?.[1] ?? '';
    expect(copy).toContain('Settlement approval refused');
    expect(copy).toContain('was not approved');
    expect(pageSource).toContain("rr.reconciliation_type='settlement_source_to_statement'");
    expect(pageSource).toContain('reconciled to source freight');
  });

  it('F2: dispute-transition idempotency is payload-exact and distinct payloads reach lifecycle enforcement', () => {
    const transitionStart = actionSource.indexOf('export async function transitionFloorDeferralDisputeAction');
    const transitionEnd = actionSource.indexOf('export async function postSettlementAction');
    const transition = actionSource.slice(transitionStart, transitionEnd);
    expect(transition).toContain('const transitionPayloadHash = objectHash({ targetStatus, disputeOutcome: normalizedDisputeOutcome, reason })');
    expect(transition).toContain('const sourceReference = `${legacySourceReference}-${transitionPayloadHash}`');
    expect(transition).toContain('row.reason === reason');
    expect(transition).toContain('(row.determination_outcome ?? null) === normalizedDisputeOutcome');
    expect(transition).toContain('returning id`');
    expect(transition).toContain("redirectOnEnforcementError(error, '/settlements'");
    expect(transition).toContain('objectHash({ targetStatus, disputeOutcome: normalizedDisputeOutcome, reason })');
  });

  it('F2 success echo carries the exact dispute-event id and the page verifies that exact row', () => {
    expect(actionSource).toContain('redirect(`/settlements?disputeTransition=${encodeURIComponent(disputeTransitionEventId)}`)');
    expect(pageSource).toContain('from settlement_floor_deferral_dispute_events where id=$1 and organization_id=$2');
    expect(pageSource).not.toContain('from settlement_floor_deferral_dispute_events where settlement_floor_deferral_id=$1 and organization_id=$2');
    expect(pageSource).toContain('Dispute lifecycle transition is recorded');
  });

  it('F2 outcome-uncertain key never asserts write state in either direction', () => {
    expect(actionSource).toContain("redirect('/settlements?error=dispute-transition-outcome-missing')");
    const copy = pageSource.match(/'dispute-transition-outcome-missing':\s*'([^']+)'/)?.[1] ?? '';
    expect(copy).toContain('could not be confirmed');
    expect(copy).toContain('may or may not have completed');
    expect(copy).not.toContain('Nothing was written');
    expect(copy).not.toContain('was written');
    expect(pageSource).toContain("params.error === 'dispute-transition-outcome-missing' ? <p className=\"mt-2 rounded-lg border border-warning/30 bg-warning/10");
  });
});
