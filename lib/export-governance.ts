// Controlled-export governance enforcement.
//
// Machine enforcement for controlled data exports: every governed export is
// audited with actor, grain, and content fingerprint, and anti-exfiltration
// guards constrain export rate and scope per actor role. Guards fail closed —
// a rejected export is never generated. Rejection is recorded occurrence-exact
// at the audit plane under the distinct controlled_export_refusal entity type
// (legibility-of-refusal doctrine); only successful exports count against rate
// limits, so refusal recording cannot inflate the rate cardinality.
//
// Rate counting executes through the governed SECURITY DEFINER function
// controlled_export_rate_count_scoped (migration 0237) on the actor's own
// request-runtime credential — never the system database context, which
// production-like request serving deliberately does not carry. The function
// derives actor class from the registered runtime role, pins the counted
// actor to the transaction user context, and returns cardinality only, so
// contractors — denied SELECT on audit history by policy
// (0036_contractor_audit_insert.sql) — are enforced exactly as management is.
// Concurrency note: simultaneous requests can both pass the guard before
// either records evidence — a documented synthetic-control limitation, not a
// bypass.

import crypto from 'node:crypto';
import { auditLog, countActorControlledExportEvents } from '@/lib/audit';

export type ControlledExportGrain = 'organization' | 'contractor' | 'record';
export type ControlledExportActorType = 'management' | 'contractor';

export interface ControlledExportRateLimit {
  windowMinutes: number;
  maxExports: number;
}

export const controlledExportRateLimits: Record<ControlledExportActorType, ControlledExportRateLimit> = {
  management: { windowMinutes: 60, maxExports: 60 },
  contractor: { windowMinutes: 60, maxExports: 12 }
};

// Per-role row caps by export grain. Contractors hold no organization-grain
// export capability at all; management caps are generous but bounded so a
// single export cannot carry the full dataset without review signal.
export const controlledExportScopeCaps: Record<ControlledExportActorType, Partial<Record<ControlledExportGrain, number>>> = {
  management: { organization: 250000, contractor: 100000, record: 10000 },
  contractor: { contractor: 25000, record: 5000 }
};

export function fingerprintExportContent(content: string | Buffer): string {
  return crypto.createHash('sha256').update(content).digest('hex');
}

export interface ControlledExportGuardInput {
  actorType: ControlledExportActorType;
  grain: ControlledExportGrain;
  rowCount: number;
  recentExportCount: number;
}

export interface ControlledExportGuardDecision {
  allowed: boolean;
  code?: 'rate_limited' | 'scope_exceeded' | 'grain_forbidden';
  status?: number;
  detail?: string;
}

export function evaluateControlledExportGuard(input: ControlledExportGuardInput): ControlledExportGuardDecision {
  const cap = controlledExportScopeCaps[input.actorType][input.grain];
  if (cap === undefined) {
    return {
      allowed: false,
      code: 'grain_forbidden',
      status: 403,
      detail: `${input.actorType} actors may not perform ${input.grain}-grain controlled exports`
    };
  }
  if (!Number.isInteger(input.rowCount) || input.rowCount < 0) {
    return { allowed: false, code: 'scope_exceeded', status: 403, detail: 'export row count is not a verifiable non-negative integer' };
  }
  if (input.rowCount > cap) {
    return {
      allowed: false,
      code: 'scope_exceeded',
      status: 403,
      detail: `export scope ${input.rowCount} rows exceeds the ${input.actorType} ${input.grain}-grain cap of ${cap} rows`
    };
  }
  const limit = controlledExportRateLimits[input.actorType];
  if (input.recentExportCount >= limit.maxExports) {
    return {
      allowed: false,
      code: 'rate_limited',
      status: 429,
      detail: `export rate limit reached: ${input.recentExportCount} controlled exports within ${limit.windowMinutes} minutes meets the ${input.actorType} limit of ${limit.maxExports}`
    };
  }
  return { allowed: true };
}

export async function countRecentControlledExports(input: {
  organizationId: string;
  actorUserId: string;
  actorType: ControlledExportActorType;
}): Promise<number> {
  const limit = controlledExportRateLimits[input.actorType];
  // The count executes inside lib/audit.ts through the governed definer
  // function on the actor request-runtime credential; no module touches the
  // raw system database context for enforcement reads.
  return countActorControlledExportEvents({
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    actorType: input.actorType,
    windowMinutes: limit.windowMinutes
  });
}

export async function enforceControlledExportGuard(input: {
  organizationId: string;
  actorUserId: string;
  actorType: ControlledExportActorType;
  grain: ControlledExportGrain;
  rowCount: number;
  artifact?: string;
  format?: string;
  contractorId?: string;
}): Promise<ControlledExportGuardDecision> {
  const recentExportCount = await countRecentControlledExports({
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    actorType: input.actorType
  });
  const decision = evaluateControlledExportGuard({
    actorType: input.actorType,
    grain: input.grain,
    rowCount: input.rowCount,
    recentExportCount
  });
  // Legibility-of-refusal doctrine (CTO 2026-12-30, binding estate-wide): a control
  // refusal that leaves no legible trace is defective at every plane — silent refusals
  // make probing costless and miseducate the operator simultaneously. Rejected exports
  // are recorded occurrence-exact (who/what/which-control) under a DISTINCT entity type
  // so refusal recording can never inflate the success-only rate cardinality (which
  // would invert the control into self-DoS). The audit write is awaited uncaught:
  // enforcement already refuses the operation either way, and a silent audit failure
  // would re-create the darkness this recording exists to eliminate.
  if (!decision.allowed) {
    await auditLog({
      organizationId: input.organizationId,
      contractorId: input.contractorId ?? null,
      actorUserId: input.actorUserId,
      actorType: input.actorType,
      action: `${input.artifact ?? 'unknown_artifact'}.${input.format ?? 'unknown_format'}_export_refused`,
      entityType: 'controlled_export_refusal',
      afterReference: {
        artifact: input.artifact ?? null,
        format: input.format ?? null,
        grain: input.grain,
        rowCount: input.rowCount,
        refusalCode: decision.code ?? null,
        refusalStatus: decision.status ?? null,
        detail: decision.detail ?? null
      }
    });
  }
  return decision;
}
