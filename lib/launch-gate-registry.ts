import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// R-7: consequential-action launch-gate coverage registry. Every consequential
// production action must be migration-gated behind a launch_gate_approved check.
// The ratchet compares this registry against the gate codes actually wired in
// migration triggers — drift in either direction fails naming the surface.

export type ConsequentialAction = {
  surface: string;
  gateCode: string;
  description: string;
};

export const consequentialActionRegistry: readonly ConsequentialAction[] = [
  { surface: 'contractor_activation', gateCode: 'production_enrollment', description: 'Non-synthetic contractor activation to production status' },
  { surface: 'contract_execution_transition', gateCode: 'contract_execution', description: 'Contract transition into executed/active legal state' },
  { surface: 'escrow_contribution', gateCode: 'escrow_contributions', description: 'Escrow contribution or deposit movements' },
  { surface: 'escrow_disbursement', gateCode: 'escrow_disbursements', description: 'Escrow deduction, disbursement, refund or withdrawal movements' },
  { surface: 'settlement_posting', gateCode: 'settlement_posting', description: 'Settlement posting to the ledger' },
  { surface: 'bank_payment_execution', gateCode: 'bank_payments', description: 'Bank payment execution movements' },
  { surface: 'title_transfer', gateCode: 'title_transfer', description: 'Purchase completion / title transfer activation' }
] as const;

export function scanMigrationGateCoverage(migrationsDir: string): { gateCode: string; migrationFile: string }[] {
  const results: { gateCode: string; migrationFile: string }[] = [];
  const seen = new Set<string>();
  for (const file of readdirSync(migrationsDir).filter((f) => f.endsWith('.sql')).sort()) {
    const content = readFileSync(join(migrationsDir, file), 'utf-8');
    for (const match of content.matchAll(/launch_gate_approved\([^,]+,\s*'([a-z_]+)'\)/g)) {
      const gateCode = match[1];
      if (gateCode === undefined) continue;
      const key = `${gateCode}|${file}`;
      if (!seen.has(key)) {
        seen.add(key);
        results.push({ gateCode, migrationFile: file });
      }
    }
  }
  return results;
}

export type RatchetViolation =
  | { kind: 'ungated_action'; surface: string; gateCode: string }
  | { kind: 'coverage_without_registry'; gateCode: string; migrationFile: string };

export function ratchetLaunchGateCoverage(
  registry: readonly ConsequentialAction[],
  scanned: readonly { gateCode: string; migrationFile: string }[]
): RatchetViolation[] {
  const violations: RatchetViolation[] = [];
  const scannedCodes = new Set(scanned.map((s) => s.gateCode));
  const registryCodes = new Set(registry.map((r) => r.gateCode));
  for (const entry of registry) {
    if (!scannedCodes.has(entry.gateCode)) {
      violations.push({ kind: 'ungated_action', surface: entry.surface, gateCode: entry.gateCode });
    }
  }
  for (const scan of scanned) {
    if (!registryCodes.has(scan.gateCode)) {
      violations.push({ kind: 'coverage_without_registry', gateCode: scan.gateCode, migrationFile: scan.migrationFile });
    }
  }
  return violations;
}
