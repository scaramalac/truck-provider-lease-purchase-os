import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  consequentialActionRegistry,
  ratchetLaunchGateCoverage,
  scanMigrationGateCoverage
} from '@/lib/launch-gate-registry';

const migrationsDir = join(process.cwd(), 'db', 'migrations');

describe('R-7: consequential-action launch-gate coverage ratchet', () => {
  it('RAT-REG-1: every enumerated consequential action is migration-gated and every migration gate reference is registered', () => {
    const scanned = scanMigrationGateCoverage(migrationsDir);
    expect(scanned.length).toBeGreaterThan(0);
    const violations = ratchetLaunchGateCoverage(consequentialActionRegistry, scanned);
    expect(violations.map((v) => JSON.stringify(v))).toEqual([]);
  });

  it('RAT-REG-2: a consequential action added without gate coverage fails the ratchet naming the ungated action', () => {
    const scanned = scanMigrationGateCoverage(migrationsDir);
    const expanded = [
      ...consequentialActionRegistry,
      { surface: 'hypothetical_new_consequential_action', gateCode: 'hypothetical_gate_never_wired', description: 'probe fixture' }
    ];
    const violations = ratchetLaunchGateCoverage(expanded, scanned);
    const ungated = violations.filter((v) => v.kind === 'ungated_action');
    expect(ungated).toHaveLength(1);
    const firstUngated = ungated[0]!;
    expect(firstUngated.kind === 'ungated_action' && firstUngated.surface).toBe('hypothetical_new_consequential_action');
  });

  it('RAT-REG-3: dropping migration coverage for a registered action fails the ratchet naming it', () => {
    const scanned = scanMigrationGateCoverage(migrationsDir).filter((s) => s.gateCode !== 'settlement_posting');
    const violations = ratchetLaunchGateCoverage(consequentialActionRegistry, scanned);
    const ungated = violations.filter((v) => v.kind === 'ungated_action');
    expect(ungated.some((v) => v.kind === 'ungated_action' && v.surface === 'settlement_posting')).toBe(true);
    // reverse-direction: unregistered gate wiring in migrations is also caught
    const violationsReverse = ratchetLaunchGateCoverage(
      consequentialActionRegistry.filter((r) => r.gateCode !== 'title_transfer'),
      scanMigrationGateCoverage(migrationsDir)
    );
    expect(violationsReverse.some((v) => v.kind === 'coverage_without_registry' && v.gateCode === 'title_transfer')).toBe(true);
  });
});
