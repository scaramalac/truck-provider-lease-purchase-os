import '../load-env-helper';
import { readFileSync } from 'node:fs';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';

// REAL-005 / 0310 regression atoms: decision-reason egress must derive organization,
// user, and contractor identity exclusively from the server-side session binding. The
// pre-repair 0306 body trusted mutable app.organization_id/app.contractor_id GUCs, making
// cross-contractor decision-reason egress available at injection depth. These probes pin
// the repaired polarity: no token or a bogus token returns zero; a valid session plus
// forged mutable context still returns exactly the session contractor's rows and never
// the victim contractor's rows.

type Db = Pick<PoolClient, 'query'>;

type Fixture = {
  organizationId: string;
  contractorA: string;
  contractorB: string;
  contractorUserA: string;
  contractorUserB: string;
  visibleA: string;
  visibleB: string;
  tokenHashA: string;
};

async function arrange(): Promise<Fixture> {
  return migrationFixtureDb(async (db) => {
    const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    const organizationId = org.rows[0]!.id;
    const portal = await db.query<{ contractor_id: string; user_id: string; legal_name: string }>(
      `select cu.contractor_id, cu.user_id, c.legal_name
         from contractor_users cu
         join contractors c on c.organization_id=cu.organization_id and c.id=cu.contractor_id
        where cu.organization_id=$1
          and cu.portal_status='active'
          and c.legal_name in ('Synthetic Contractor 1 LLC','Synthetic Contractor 3 LLC')
        order by c.legal_name`,
      [organizationId]
    );
    const portalA = portal.rows.find((row) => row.legal_name === 'Synthetic Contractor 1 LLC');
    const portalB = portal.rows.find((row) => row.legal_name === 'Synthetic Contractor 3 LLC');
    if (!portalA || !portalB) throw new Error('seed contractor portal mappings missing');

    // chain-machinery actors per ratified approval texture: evidence preparation/review
    // require distinct compliance actors and the terminal decision requires a distinct
    // executive approver. The evidence submitter is independent from the decision chain.
    async function mintUser(kind: string, roles: string[]) {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`,
        [`real005-${kind}-${Math.random().toString(36).slice(2, 10)}@example.invalid`, `REAL-005 atom ${kind}`]
      );
      const uid = user.rows[0]!.id;
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [organizationId, uid]);
      for (const roleCode of roles) {
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`, [organizationId, uid, roleCode]);
      }
      return uid;
    }
    const preparerId = await mintUser('preparer', ['compliance']);
    const reviewerId = await mintUser('reviewer', ['compliance']);
    const approverId = await mintUser('approver', ['executive_management']);
    const submitterId = await mintUser('submitter', ['compliance']);

    async function insertEvidence(contractorId: string, hashSeed: string) {
      const requestKey = `real005-evidence-${hashSeed}-${Math.random().toString(36).slice(2, 10)}`;
      const rows = await db.query<{ id: string }>(
        `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
         values($1,'contractor_consent',$2,$2,$2,$3,$4,'management_intake',$5,$6,$7) returning id`,
        [organizationId, hashSeed.repeat(64).slice(0, 64), 'Synthetic custodial consent artifact for REAL-005 atom', contractorId, requestKey, requestKey, submitterId]
      );
      return rows.rows[0]!.id;
    }

    const hex = () => Array.from({ length: 64 }, () => 'abcdef0123456789'[Math.floor(Math.random() * 16)]).join('');
    const key = (tag: string) => `real005-${tag}-${Math.random().toString(36).slice(2, 12)}-${Date.now()}`;
    async function insertApprovedDecision(subjectId: string, reason: string) {
      const prepared = await db.query<{ id: string }>(
        `insert into approval_events (organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, event_payload_hash, idempotency_key)
         values ($1, 'evidence_reference', $2, 'evidence', 'prepared', $3, $4, $5) returning id`,
        [organizationId, subjectId, preparerId, hex(), key('prepared')]
      );
      const reviewed = await db.query<{ id: string }>(
        `insert into approval_events (organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, event_payload_hash, prior_event_id, idempotency_key, decision_reason)
         values ($1, 'evidence_reference', $2, 'evidence', 'reviewed', $3, $4, $5, $6, 'chain review complete') returning id`,
        [organizationId, subjectId, reviewerId, hex(), prepared.rows[0]!.id, key('reviewed')]
      );
      const terminal = await db.query<{ id: string }>(
        `insert into approval_events (organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, event_payload_hash, prior_event_id, decision_reason, idempotency_key)
         values ($1, 'evidence_reference', $2, 'evidence', 'approved', $3, $4, $5, $6, $7) returning id`,
        [organizationId, subjectId, approverId, hex(), reviewed.rows[0]!.id, reason, key('approved')]
      );
      return terminal.rows[0]!.id;
    }

    const evidenceA = await insertEvidence(portalA.contractor_id, 'a');
    const evidenceB = await insertEvidence(portalB.contractor_id, 'b');
    const visibleA = await insertApprovedDecision(evidenceA, 'REAL-005 session contractor decision');
    const visibleB = await insertApprovedDecision(evidenceB, 'REAL-005 victim contractor decision');

    const tokenHashA = `real005-session-${Math.random().toString(36).slice(2)}-${Date.now()}`;
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [portalA.user_id, tokenHashA, organizationId]
    );

    return {
      organizationId,
      contractorA: portalA.contractor_id,
      contractorB: portalB.contractor_id,
      contractorUserA: portalA.user_id,
      contractorUserB: portalB.user_id,
      visibleA,
      visibleB,
      tokenHashA
    };
  });
}

function contractorDecisions(fixture: Fixture, context: { sessionTokenHash: string; organizationId?: string | null; contractorId?: string | null; userId?: string | null }) {
  return withDbContext({
    actorType: 'contractor',
    organizationId: context.organizationId ?? fixture.organizationId,
    contractorId: context.contractorId ?? fixture.contractorA,
    userId: context.userId ?? fixture.contractorUserA,
    sessionTokenHash: context.sessionTokenHash
  }, async (db: Db) => db.query<{ id: string; decision_reason: string }>(`select id, decision_reason from public.contractor_visible_approval_decisions()`));
}

describe('REAL-005 decision egress session binding atoms (0310)', () => {
  it('genuine session-bound contractor path returns exactly own visible terminal decisions', async () => {
    const fixture = await arrange();
    const rows = await contractorDecisions(fixture, { sessionTokenHash: fixture.tokenHashA });
    const ids = rows.rows.map((row) => row.id);
    expect(ids).toContain(fixture.visibleA);
    expect(ids, 'cross-contractor decision reasoning must remain invisible').not.toContain(fixture.visibleB);
    expect(rows.rows.find((row) => row.id === fixture.visibleA)?.decision_reason).toBe('REAL-005 session contractor decision');
  });

  it('zero token and bogus token return zero rows even when mutable contractor context is correctly shaped', async () => {
    const fixture = await arrange();
    for (const sessionTokenHash of ['', 'real005-not-a-live-session']) {
      const rows = await contractorDecisions(fixture, { sessionTokenHash });
      expect(rows.rows, `token '${sessionTokenHash || '<empty>'}' must not establish identity`).toHaveLength(0);
    }
  });

  it('valid session plus forged foreign organization and victim contractor/user GUCs still returns only the session contractor rows', async () => {
    const fixture = await arrange();
    const foreignOrganization = '00000000-0000-0000-0000-000000000001';
    const rows = await contractorDecisions(fixture, {
      sessionTokenHash: fixture.tokenHashA,
      organizationId: foreignOrganization,
      contractorId: fixture.contractorB,
      userId: fixture.contractorUserB
    });
    const ids = rows.rows.map((row) => row.id);
    expect(ids, 'session truth must dominate every forged mutable GUC').toContain(fixture.visibleA);
    expect(ids, 'victim-contractor forged GUC returns zero victim rows').not.toContain(fixture.visibleB);
  });

  it('valid session plus same-tenant victim contractor GUC likewise never borrows victim lineage', async () => {
    const fixture = await arrange();
    const rows = await contractorDecisions(fixture, {
      sessionTokenHash: fixture.tokenHashA,
      contractorId: fixture.contractorB,
      userId: fixture.contractorUserB
    });
    const ids = rows.rows.map((row) => row.id);
    expect(ids).toContain(fixture.visibleA);
    expect(ids).not.toContain(fixture.visibleB);
  });

  it('catalog and migration structural pins: session-bound derivation only, contractor-only execute, allowlist texture preserved', async () => {
    const migration = readFileSync('db/migrations/0310_decision_egress_session_binding.sql', 'utf8');
    expect(migration).toContain("ae.approval_scope in ('evidence','legal','pricing')");
    expect(migration).toContain("ae.event_type in ('approved','rejected','verified','corrected')");
    for (const lineageTable of ['evidence_references', 'contractor_service_elections', 'ancillary_service_charge_events', 'ancillary_insurance_coverage_details', 'maintenance_service_orders', 'rental_equipment_assignments']) {
      expect(migration).toContain(lineageTable);
    }

    const structure = await systemDb(async (db) => db.query<{ proname: string; prosecdef: boolean; body: string }>(
      `select p.proname, p.prosecdef, pg_get_functiondef(p.oid) body
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public'
          and p.proname in ('contractor_visible_approval_decisions','app_session_bound_contractor_id')
        order by p.proname`
    ));
    expect(structure.rows).toHaveLength(2);
    const egress = structure.rows.find((row) => row.proname === 'contractor_visible_approval_decisions')!;
    const helper = structure.rows.find((row) => row.proname === 'app_session_bound_contractor_id')!;
    expect(egress.prosecdef).toBe(true);
    expect(helper.prosecdef).toBe(true);
    expect(egress.body).not.toContain('app_current_organization_id()');
    expect(egress.body).not.toContain('app_current_contractor_id()');
    expect(egress.body).toContain('app_session_bound_organization_id()');
    expect(egress.body).toContain('app_session_bound_user_id()');
    expect(egress.body).toContain('app_session_bound_contractor_id()');
    expect(egress.body, 'actor identity remains non-egressed').not.toContain('actor_user_id');

    const posture = await systemDb(async (db) => db.query<{ role_name: string; held: boolean }>(
      `select lanes.role_name, has_function_privilege(lanes.role_name, 'public.contractor_visible_approval_decisions()', 'EXECUTE') held
         from (values ('lpos_runtime_anonymous'),('lpos_runtime_contractor'),('lpos_runtime_management'),('lpos_runtime_system')) lanes(role_name)`
    ));
    const held = (role: string) => posture.rows.find((row) => row.role_name === role)?.held ?? false;
    expect(held('lpos_runtime_contractor')).toBe(true);
    expect(held('lpos_runtime_anonymous')).toBe(false);
    expect(held('lpos_runtime_management')).toBe(false);
    expect(held('lpos_runtime_system')).toBe(false);
  });
});
