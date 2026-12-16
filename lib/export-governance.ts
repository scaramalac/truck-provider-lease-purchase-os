// Controlled-export governance enforcement.
//
// Machine enforcement for controlled data exports: every governed export is
// audited with actor, grain, and content fingerprint, and anti-exfiltration
// guards constrain export rate and scope per actor role. Guards fail closed —
// a rejected export is never generated, and rejection produces no controlled
// export evidence event (only successful exports count against rate limits).
//
// Rate counting reads audit_events through the system database context
// because contractors are denied SELECT on audit history by policy
// (0036_contractor_audit_insert.sql); enforcement machinery inherently
// requires cross-actor visibility. Concurrency note: simultaneous requests
// can both pass the guard before either records evidence — a documented
// synthetic-control limitation, not a bypass.

import crypto from 'node:crypto';
import { systemDb } from '@/lib/db';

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
  const result = await systemDb(async (db) => db.query<{ count: string }>(
    `select count(*)::text as count from audit_events
      where organization_id=$1 and actor_user_id=$2 and actor_type=$3 and entity_type='controlled_export'
        and created_at > now() - make_interval(mins => $4)`,
    [input.organizationId, input.actorUserId, input.actorType, limit.windowMinutes]
  ));
  const count = Number(result.rows[0]?.count ?? '0');
  return Number.isFinite(count) ? count : 0;
}

export async function enforceControlledExportGuard(input: {
  organizationId: string;
  actorUserId: string;
  actorType: ControlledExportActorType;
  grain: ControlledExportGrain;
  rowCount: number;
}): Promise<ControlledExportGuardDecision> {
  const recentExportCount = await countRecentControlledExports({
    organizationId: input.organizationId,
    actorUserId: input.actorUserId,
    actorType: input.actorType
  });
  return evaluateControlledExportGuard({
    actorType: input.actorType,
    grain: input.grain,
    rowCount: input.rowCount,
    recentExportCount
  });
}
