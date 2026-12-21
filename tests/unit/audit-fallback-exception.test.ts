import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { controlledSystemAuditFallbackException } from '@/lib/audit-fallback-exception';
import { cutCallPathInventory } from '@/lib/cut-call-path-inventory';

describe('controlled-system audit fallback named exception', () => {
  it('machine-registers the exact sole fallback file, function, actor boundary, and justification', () => {
    expect(controlledSystemAuditFallbackException).toEqual({
      id: 'audit-log-system-fallback',
      file: 'lib/audit.ts',
      functionName: 'auditLog',
      lane: 'controlled-system-nonrequest',
      directAccessKind: 'systemdb',
      residualBranchActorTypes: ['system', 'anonymous'],
      permittedFallbackActorTypes: ['system', 'anonymous'],
      prohibitedRequestRuntimeActorTypes: ['system', 'anonymous'],
      justification: 'Controlled non-request system jobs can require append-only audit evidence when no caller transaction client exists; audit_insert_scoped intentionally supports only management and contractor request-runtime actors. No active anonymous fallback use is justified or present.',
      boundary: 'The fallback branch inside auditLog is the sole permitted direct systemDb audit insertion exception in request-runtime source. Management/contractor no-client calls must use audit_insert_scoped, and system/anonymous no-client request-runtime call sites must remain zero.'
    });

    const inventoryEntry = cutCallPathInventory.find((entry) => entry.id === controlledSystemAuditFallbackException.id);
    expect(inventoryEntry).toMatchObject({
      file: controlledSystemAuditFallbackException.file,
      functions: [controlledSystemAuditFallbackException.functionName],
      accessClasses: [controlledSystemAuditFallbackException.directAccessKind],
      lanes: ['system'],
      coveredDirectCalls: { systemdb: 1 },
      cutoverStatus: 'pending'
    });
    expect(inventoryEntry?.currentUse).toContain('audit_insert_scoped');
    expect(inventoryEntry?.currentUse).toContain('no current machine-enumerated request-runtime system/anonymous no-client call');
    expect(inventoryEntry?.cutoverRequirement).toContain('machine-registered');
  });

  it('ratchets governed caller-class routing before the residual direct fallback branch', () => {
    const source = readFileSync(controlledSystemAuditFallbackException.file, 'utf8');
    const scopedBranch = source.indexOf("if (!client && (input.actorType === 'management' || input.actorType === 'contractor'))");
    const directInsert = source.indexOf('insert into audit_events(');
    const systemFallback = source.indexOf('else await systemDb');

    expect(scopedBranch).toBeGreaterThan(-1);
    expect(directInsert).toBeGreaterThan(scopedBranch);
    expect(systemFallback).toBeGreaterThan(directInsert);
    const scopedBlock = source.slice(scopedBranch, directInsert);
    expect(scopedBlock).toContain('await insertScopedAudit(input);');
    expect(scopedBlock).toContain('return;');
    expect(source.slice(0, scopedBranch)).toContain('select public.audit_insert_scoped($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14,$15) id');
  });

  it('ratchets the sole dynamic no-client actor expression to the management/contractor document access type', () => {
    const route = readFileSync('app/api/documents/[documentId]/download/route.ts', 'utf8');
    const access = readFileSync('lib/documents/access.ts', 'utf8');
    expect(route).toContain('actorType: document.actor_type');
    expect(access).toContain("actor_type: 'management' | 'contractor';");
  });
});
