import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PRIVILEGED_PERMISSION_ACTION_CLASS, ADJUDICATED_STEP_UP_EXEMPTIONS } from '@/lib/step-up-inventory';

// P1-SEC-3 repair: machine-enforced inventory of privileged actions. Any action gated by
// a privileged permission must invoke the step-up oracle with the correct action class
// inside its database callback, or carry an adjudicated exemption in the registry.
// CI fails on ungated privileged actions — the review's "conformance bypass by omission"
// becomes a loud build failure rather than silent drift.

type ActionSpan = { name: string; body: string };

function extractActions(source: string): ActionSpan[] {
  const spans: ActionSpan[] = [];
  const re = /export async function (\w+)\(/g;
  const matches = [...source.matchAll(re)];
  for (let i = 0; i < matches.length; i++) {
    const current = matches[i]!;
    const following = matches[i + 1];
    const start = current.index!;
    const end = following ? following.index! : source.length;
    spans.push({ name: current[1]!, body: source.slice(start, end) });
  }
  return spans;
}

describe('P1-SEC-3 privileged step-up coverage inventory', () => {
  const actionsDir = join(process.cwd(), 'lib', 'actions');
  const files = readdirSync(actionsDir).filter((f) => f.endsWith('.ts') && f !== 'step-up.ts');

  it('every privileged-permission action is step-up gated with the correct class or exempted', () => {
    const violations: string[] = [];
    const inventory: string[] = [];
    for (const file of files) {
      const source = readFileSync(join(actionsDir, file), 'utf-8');
      for (const action of extractActions(source)) {
        for (const [permission, actionClass] of Object.entries(PRIVILEGED_PERMISSION_ACTION_CLASS)) {
          if (!action.body.includes(`requirePermission('${permission}')`)) continue;
          const key = `lib/actions/${file}:${action.name}`;
          const wired = action.body.includes('requirePrivilegedStepUp') && action.body.includes(`'${actionClass}'`);
          const exempted = key in ADJUDICATED_STEP_UP_EXEMPTIONS;
          inventory.push(`${key} [${permission}→${actionClass}] ${wired ? 'WIRED' : exempted ? 'EXEMPT' : 'UNGATED'}`);
          if (!wired && !exempted) {
            violations.push(`${key} — permission '${permission}' requires '${actionClass}' step-up but the action neither invokes the oracle nor carries an adjudicated exemption`);
          }
        }
      }
    }
    if (violations.length > 0) {
      throw new Error(
        `privileged step-up coverage violations (${violations.length}):\n${violations.join('\n')}\n\nfull inventory:\n${inventory.join('\n')}`
      );
    }
    expect(inventory.length).toBeGreaterThan(0);
  });

  it('the inventory registry covers exactly the 0253 taxonomy permissions', () => {
    const permissions = Object.keys(PRIVILEGED_PERMISSION_ACTION_CLASS).sort();
    expect(permissions).toEqual([
      'escrow.approve_disbursement',
      'integrations.manage',
      'settlement.approve',
      'settlement.post',
      'users.manage',
    ]);
  });

  it('exemption entries always carry a non-empty adjudication reason', () => {
    for (const [key, reason] of Object.entries(ADJUDICATED_STEP_UP_EXEMPTIONS)) {
      expect(reason.trim().length, `exemption ${key} must carry an adjudicated reason`).toBeGreaterThan(20);
    }
  });
});
