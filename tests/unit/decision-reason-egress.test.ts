import '../load-env-helper';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';

type Db = Pick<PoolClient, 'query'>;

// wave-2A item 2 (0306): decision-reason egress verification atoms.
// contractor_visible_approval_decisions is the governed definer mediation giving the
// contractor lane reach into exactly the contractor-visible decision record — scopes
// evidence/legal/pricing, terminal decision types, non-null reasoning, subject linked
// to the authenticated contractor. Cross-contractor invisibility, excluded-scope
// invisibility, non-terminal invisibility, lane-exclusive execute, and structural pins
// for post-termination reach + actor-identity non-egress are verified at injection depth.

async function arrange() {
  return migrationFixtureDb(async (db) => {
    const org = await db.query<{ id: string }>(`select id from organizations order by created_at limit 1`);
    const organizationId = org.rows[0]!.id;
    const contractors = await db.query<{ id: string }>(`select id from contractors where organization_id=$1 order by created_at limit 2`, [organizationId]);
    const [contractorA, contractorB] = [contractors.rows[0]!.id, contractors.rows[1]?.id ?? contractors.rows[0]!.id];
    // 0310 session-binding harness completion: post-conversion the egress mediation derives
    // organization/user/contractor identity exclusively from the server-side session binding,
    // so the contractor-lane probes must arrange exactly what production login provides — a
    // real auth_sessions row for a portal user mapped to the contractor — and pass its hash
    // as the lane's session token. Mutable org/contractor GUCs are deliberately dead.
    async function arrangeContractorSession(contractorId: string, tag: string) {
      const portal = await db.query<{ user_id: string }>(
        `select user_id from contractor_users where organization_id=$1 and contractor_id=$2 and portal_status='active' order by created_at limit 1`,
        [organizationId, contractorId]
      );
      if (!portal.rows[0]) throw new Error('seed contractor portal mapping missing');
      const tokenHash = `egress-session-${tag}-${Math.random().toString(36).slice(2)}-${Date.now()}`;
      await db.query(
        `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
         values ($1, $2, true, now() + interval '1 hour', $3)`,
        [portal.rows[0]!.user_id, tokenHash, organizationId]
      );
      return { userId: portal.rows[0]!.user_id, tokenHash };
    }
    const sessionA = await arrangeContractorSession(contractorA, 'a');
    const sessionB = await arrangeContractorSession(contractorB, 'b');
    // chain-machinery actors per ratified texture: preparer (compliance), reviewer (compliance,
    // distinct from approver), approver (executive_management); financial-scope chain needs
    // accounting/financial_controller preparation/review roles on the same actors
    async function mintUser(kind: string, roles: string[]) {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',true) returning id`,
        [`egress-${kind}-${Math.random().toString(36).slice(2, 10)}@example.invalid`, `Egress atom ${kind}`]
      );
      const uid = user.rows[0]!.id;
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2) on conflict do nothing`, [organizationId, uid]);
      for (const roleCode of roles) {
        await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1) on conflict do nothing`, [organizationId, uid, roleCode]);
      }
      return uid;
    }
    const preparerId = await mintUser('preparer', ['compliance', 'accounting']);
    const reviewerId = await mintUser('reviewer', ['compliance', 'financial_controller']);
    const approverId = await mintUser('approver', ['executive_management']);
    const submitterId = await mintUser('submitter', ['compliance']);
    async function insertEvidence(contractorId: string, hashSeed: string) {
      // custodial management-intake shape — the exact texture proven green in
      // ancillary-consent-test-helper: external_reference non-null carries the custodial lineage
      const requestKey = `egress-atom-${hashSeed}-${Math.random().toString(36).slice(2, 10)}`;
      const rows = await db.query<{ id: string }>(
        `insert into evidence_references(organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,contractor_id,source_system,external_reference,idempotency_key,submitted_by)
         values($1,'contractor_consent',$2,$2,$2,$3,$4,'management_intake',$5,$6,$7) returning id`,
        [organizationId, hashSeed.repeat(64).slice(0, 64), 'Synthetic custodial consent artifact for egress atom', contractorId, requestKey, requestKey, submitterId]
      );
      return rows.rows[0]!.id;
    }
    const evidenceAId = await insertEvidence(contractorA, 'a');
    const evidenceA2Id = await insertEvidence(contractorA, 'c');
    const evidenceA3Id = await insertEvidence(contractorA, 'd');
    const evidenceBId = await insertEvidence(contractorB, 'b');
    // terminal decisions require exact prior-event lineage — build the ratified chain
    // prepared -> submitted -> reviewed -> terminal, each stage actor-correct per scope
    async function insertEvent(opts: { subjectId: string; scope: string; type: string; reason: string | null }) {
      // lifecycle-verbatim chain: prepared is prior-less; reviewed references prepared with a
      // distinct actor; the terminal references reviewed
      const hex = () => Array.from({ length: 64 }, () => 'abcdef0123456789'[Math.floor(Math.random() * 16)]).join('');
      const key = (tag: string) => `egress-${tag}-${Math.random().toString(36).slice(2, 12)}-${Date.now()}`;
      const prepared = await db.query<{ id: string }>(
        `insert into approval_events (organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, event_payload_hash, idempotency_key)
         values ($1, 'evidence_reference', $2, $3, 'prepared', $4, $5, $6) returning id`,
        [organizationId, opts.subjectId, opts.scope, preparerId, hex(), key('prepared')]
      );
      const reviewed = await db.query<{ id: string }>(
        `insert into approval_events (organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, event_payload_hash, prior_event_id, idempotency_key, decision_reason)
         values ($1, 'evidence_reference', $2, $3, 'reviewed', $4, $5, $6, $7, 'chain review complete') returning id`,
        [organizationId, opts.subjectId, opts.scope, reviewerId, hex(), prepared.rows[0]!.id, key('reviewed')]
      );
      const priorId = reviewed.rows[0]!.id;
      const hash = Array.from({ length: 64 }, () => 'abcdef0123456789'[Math.floor(Math.random() * 16)]).join('');
      const terminal = await db.query<{ id: string }>(
        `insert into approval_events (organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, event_payload_hash, prior_event_id, decision_reason, idempotency_key)
         values ($1, 'evidence_reference', $2, $3, $4, $5, $6, $7, $8, $9) returning id`,
        [organizationId, opts.subjectId, opts.scope, opts.type, approverId, hash, priorId, opts.reason, `egress-terminal-${Math.random().toString(36).slice(2, 12)}-${Date.now()}`]
      );
      return terminal.rows[0]!.id;
    }
    const visible = await insertEvent({ subjectId: evidenceAId, scope: 'evidence', type: 'approved', reason: 'documentation complete and consistent' });
    const otherContractor = await insertEvent({ subjectId: evidenceBId, scope: 'evidence', type: 'approved', reason: 'other contractor reasoning' });
    const excludedScope = await insertEvent({ subjectId: evidenceA2Id, scope: 'financial', type: 'rejected', reason: 'internal adjudication texture' });
    const nonTerminalRows = await db.query<{ id: string }>(
      `insert into approval_events (organization_id, subject_type, subject_id, approval_scope, event_type, actor_user_id, event_payload_hash, decision_reason, idempotency_key)
       values ($1, 'evidence_reference', $2, 'evidence', 'prepared', $3, $4, 'in-flight deliberation', $5) returning id`,
      [organizationId, evidenceA3Id, preparerId, Array.from({ length: 64 }, () => 'abcdef0123456789'[Math.floor(Math.random() * 16)]).join(''), `egress-prepared-${Math.random().toString(36).slice(2, 12)}-${Date.now()}`]
    );
    const nonTerminal = nonTerminalRows.rows[0]!.id;
    return { organizationId, contractorA, contractorB, visible, otherContractor, excludedScope, nonTerminal, sessionA, sessionB };
  });
}

describe('decision-reason egress (wave-2A 0306)', () => {
  it('contractor lane sees exactly own-linked terminal visible-scope decisions with reasoning', async () => {
    const fixture = await arrange();
    const rows = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorA, userId: fixture.sessionA.userId, sessionTokenHash: fixture.sessionA.tokenHash }, async (db: Db) =>
      db.query<{ id: string; decision_reason: string }>(`select id, decision_reason from public.contractor_visible_approval_decisions()`)
    );
    const ids = rows.rows.map((r) => r.id);
    expect(ids).toContain(fixture.visible);
    expect(ids, 'cross-contractor invisibility').not.toContain(fixture.otherContractor);
    expect(ids, 'excluded scope invisible even when own-linked').not.toContain(fixture.excludedScope);
    expect(ids, 'non-terminal deliberation invisible').not.toContain(fixture.nonTerminal);
    const visible = rows.rows.find((r) => r.id === fixture.visible);
    expect(visible?.decision_reason).toBe('documentation complete and consistent');
  });

  it('contractor B lane sees the inverse polarity — only their own evidence decision', async () => {
    const fixture = await arrange();
    const rows = await withDbContext({ actorType: 'contractor', organizationId: fixture.organizationId, contractorId: fixture.contractorB, userId: fixture.sessionB.userId, sessionTokenHash: fixture.sessionB.tokenHash }, async (db: Db) =>
      db.query<{ id: string }>(`select id from public.contractor_visible_approval_decisions()`)
    );
    const ids = rows.rows.map((r) => r.id);
    expect(ids).toContain(fixture.otherContractor);
    expect(ids).not.toContain(fixture.visible);
  });

  it('execute posture: management/system/anonymous lanes cannot invoke the mediation at all', async () => {
    const fixture = await arrange();
    for (const actorType of ['management', 'system', 'anonymous'] as const) {
      await expect(withDbContext({ actorType, organizationId: fixture.organizationId } as never, async (db: Db) =>
        db.query(`select count(*) from public.contractor_visible_approval_decisions()`)
      )).rejects.toThrow(/permission denied/i);
    }
  });

  it('structural pins: definer posture, no status filtering (post-termination reach), no actor identity egress', async () => {
    const structure = await systemDb(async (db) => db.query<{ prosecdef: boolean; body: string }>(
      `select p.prosecdef, pg_get_functiondef(p.oid) body
         from pg_proc p join pg_namespace n on n.oid = p.pronamespace
        where n.nspname = 'public' and p.proname = 'contractor_visible_approval_decisions'`
    ));
    expect(structure.rows).toHaveLength(1);
    const { prosecdef, body } = structure.rows[0]!;
    expect(prosecdef, 'must be security definer — contractor lane has no direct approval_events reach').toBe(true);
    expect(body, 'post-termination reach: no contractor status predicate').not.toMatch(/status\s*(=|in|<>)/i);
    expect(body, 'actor identity is not egressed').not.toContain('actor_user_id');
    expect(body, 'identity derived from session context, never parameters').toContain('app_session_bound_contractor_id()');
    expect(body, 'mutable contractor GUC is not a security boundary').not.toContain('app_current_contractor_id()');
    expect(body, 'mutable organization GUC is not a security boundary').not.toContain('app_current_organization_id()');
  });
});
