import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Documented-rights repair — invocation-census re-verification (CTO directive 2026-12-29):
// "zero invocation paths becomes ≥1 protected-population invocation path, byte-cited."
// Plus the crash-channel ban: initiation-path refusals must route through the enforcement
// conversion machinery or keyed redirects, never an unhandled throw.

const read = (path: string) => readFileSync(join(process.cwd(), path), 'utf-8');

describe('floor-deferral dispute — invocation census re-verification', () => {
  it('the protected-population invocation path exists: portal settlement detail wires initiateFloorDeferralDisputeAction', () => {
    const portal = read('app/portal/settlements/[id]/page.tsx');
    expect(portal).toContain('initiateFloorDeferralDisputeAction');
    expect(portal).toContain("from '@/lib/actions/settlements'");
    // the form is genuinely bound to the action — not a decorative import
    expect(portal).toContain('action={initiateFloorDeferralDisputeAction}');
  });

  it('the contractor-plane action exists and is contractor-scoped, never management-permissioned', () => {
    const actions = read('lib/actions/settlements.ts');
    const fnStart = actions.indexOf('export async function initiateFloorDeferralDisputeAction');
    expect(fnStart).toBeGreaterThan(-1);
    const fnBody = actions.slice(fnStart, fnStart + 4000);
    expect(fnBody).toContain("requireContractorContext('settlement.read')");
    expect(fnBody).not.toContain("requirePermission('settlement.correct')");
    // contractor identity scoping: the deferral validation binds contractor_id to the session
    expect(fnBody).toContain('contractor_id=$3');
  });

  it('management-plane response wiring exists: settlement detail wires transitionFloorDeferralDisputeAction', () => {
    const detail = read('app/(authenticated)/settlements/[id]/page.tsx');
    expect(detail).toContain('action={transitionFloorDeferralDisputeAction}');
    // both lifecycle arms wired: freeze recording and final determination
    expect(detail).toContain('disputed_frozen');
    expect(detail).toContain('finally_determined');
  });

  it('census closure: zero remaining unwired — both dispute actions have ≥1 app-plane invocation', () => {
    const actions = read('lib/actions/settlements.ts');
    expect(actions).toContain('export async function initiateFloorDeferralDisputeAction');
    expect(actions).toContain('export async function transitionFloorDeferralDisputeAction');
    const portal = read('app/portal/settlements/[id]/page.tsx');
    const detail = read('app/(authenticated)/settlements/[id]/page.tsx');
    expect(portal).toContain('initiateFloorDeferralDisputeAction');
    expect(detail).toContain('transitionFloorDeferralDisputeAction');
  });

  it('crash-channel never: the contractor action routes enforcement refusals through redirectOnEnforcementError', () => {
    const actions = read('lib/actions/settlements.ts');
    const fnStart = actions.indexOf('export async function initiateFloorDeferralDisputeAction');
    const fnEnd = actions.indexOf('export async function postSettlementAction', fnStart);
    const fnBody = actions.slice(fnStart, fnEnd);
    expect(fnBody).toContain('redirectOnEnforcementError');
    // contractor actor context passed — the flash is minted for the contractor principal
    expect(fnBody).toContain("actorType: 'contractor'");
  });

  it('refusal narration present on both surfaces: banners + enforcement flash consumption', () => {
    const portal = read('app/portal/settlements/[id]/page.tsx');
    expect(portal).toContain('RefusalBanner');
    expect(portal).toContain('consumeEnforcementFlash');
    const detail = read('app/(authenticated)/settlements/[id]/page.tsx');
    expect(detail).toContain('RefusalBanner');
    expect(detail).toContain('consumeEnforcementFlash');
  });

  it('server-verified success rendering: both surfaces verify dispute rows before rendering success', () => {
    const portal = read('app/portal/settlements/[id]/page.tsx');
    expect(portal).toContain('disputeVerified');
    expect(portal).toContain('settlement_floor_deferral_dispute_events');
    const detail = read('app/(authenticated)/settlements/[id]/page.tsx');
    expect(detail).toContain('transitionVerified');
  });

  it('machinery untouched: the 0289 migration carries no trigger, function, or table alteration of the enforcement plane', () => {
    const migration = read('db/migrations/0289_floor_deferral_dispute_contractor_initiation.sql');
    expect(migration).not.toMatch(/create trigger/i);
    expect(migration).not.toMatch(/create or replace function validate_settlement_floor_deferral/i);
    expect(migration).not.toMatch(/alter table settlement_floor_deferral/i);
    // exactly the write-path opening: policy + privilege-registry reclassification
    expect(migration).toContain('create policy settlement_floor_deferral_dispute_events_contractor_initiation');
    expect(migration).toContain("privilege_mode='append_only'");
    expect(migration).toContain("dispute_status='disputed_frozen'");
    expect(migration).toContain('determination_outcome is null');
  });

  it('audit plane: contractor initiation writes the audit event with contractor actor type', () => {
    const actions = read('lib/actions/settlements.ts');
    const fnStart = actions.indexOf('export async function initiateFloorDeferralDisputeAction');
    const fnEnd = actions.indexOf('export async function postSettlementAction', fnStart);
    const fnBody = actions.slice(fnStart, fnEnd);
    expect(fnBody).toContain('auditLog');
    expect(fnBody).toContain("'settlement.floor_deferral_dispute_initiated'");
    expect(fnBody).toContain("actorType: 'contractor'");
  });
});
