import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { beforeAll, describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { arrangeSessionBindingForLiteralHash, firstContractor, firstOrganization, firstUser, hash64, suffix } from './helpers';

// Tranche F01 atoms (migration 0324). The positive lane always carries a real
// auth_sessions row whose selected organization/user is the session truth. Negative
// probes deliberately assert the victim tenant/user through mutable compatibility GUCs;
// post-conversion those bytes must be inert at every target-table RLS boundary.

type Fixture = {
  organizationId: string;
  foreignOrganizationId: string;
  userId: string;
  victimUserId: string;
  contractorId: string;
  victimContractorId: string;
  homeDocumentId: string;
  foreignDocumentId: string;
  decisionId: string;
  controlId: string;
  workflowInstanceId: string;
};

const evidenceHash = 'e'.repeat(64);
const evidencePayloadHash = 'f'.repeat(64);
const sha = 'd'.repeat(64);

type Db = { query: (sql: string, params?: unknown[]) => Promise<unknown> };

async function insertDocument(db: Db, organizationId: string, tag: string) {
  const result = await db.query(
    `insert into document_objects(organization_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at)
     values ($1,'organization',$1,$2,$3,'text/plain',32,$4,'confidential',null,'clean',now()) returning id`,
    [organizationId, `f01/${tag}/document.txt`, `f01-${tag}.txt`, hash64(`f01-doc-${tag}`)]
  ) as { rows: { id: string }[] };
  return result.rows[0]!.id;
}

async function insertTarget(db: Db, fixture: Fixture, target: string, organizationId: string, actorUserId: string, tag: string) {
  if (target === 'evidence_references') {
    return db.query(
      `insert into evidence_references(organization_id,evidence_type,evidence_hash,evidence_payload_hash,purpose,external_reference,submitted_by)
       values ($1,'other',$2,$3,'F01 evidence atom',$4,$5)`,
      [organizationId, evidenceHash, evidencePayloadHash, `f01-${target}-${tag}`, actorUserId]
    );
  }
  if (target === 'document_objects') {
    return db.query(
      `insert into document_objects(organization_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at)
       values ($1,'organization',$1,$2,$3,'text/plain',32,$4,'confidential',$5,'clean',now())`,
      [organizationId, `f01/${tag}/direct-object.txt`, `f01-${tag}.txt`, hash64(`f01-object-${tag}`), actorUserId]
    );
  }
  if (target === 'document_scan_events') {
    const documentId = organizationId === fixture.organizationId ? fixture.homeDocumentId : fixture.foreignDocumentId;
    return db.query(
      `insert into document_scan_events(organization_id,document_object_id,scanner_adapter,scan_status,evidence_reference,detail,sha256)
       values ($1,$2,'f01_test_scanner','clean',$3,'F01 scan atom',$4)`,
      [organizationId, documentId, `f01-scan-${tag}`, hash64(`f01-scan-${tag}`)]
    );
  }
  if (target === 'integration_ingestion_receipts') {
    return db.query(
      `insert into integration_ingestion_receipts(organization_id,adapter_scope,source_system,content_hash,byte_size,record_count,control_totals,extraction_occurred_at)
       values ($1,$2,'f01_test',$3,10,1,'{}'::jsonb,now())`,
      [organizationId, `f01/adapter/${tag}`, `sha256:${hash64(`f01-receipt-${tag}`)}`]
    );
  }
  if (target === 'status_transition_shadow_events') {
    return db.query(
      `insert into status_transition_shadow_events(organization_id,table_name,column_name,row_key,operation,to_status,actor_class,write_path_texture,table_enforcement_mode)
       values ($1,'f01_atom_table','status',$2,'INSERT','open','management','lane_direct','shadow')`,
      [organizationId, randomUUID()]
    );
  }
  if (target === 'management_decision_events') {
    return db.query(
      `insert into management_decision_events(organization_id,management_decision_id,actor_user_id,event_type,before_status,after_status,notes)
       values ($1,$2,$3,'f01_status_update','open','management_selected',$4)`,
      [organizationId, fixture.decisionId, actorUserId, `f01 decision ${tag}`]
    );
  }
  if (target === 'governance_control_events') {
    return db.query(
      `insert into governance_control_events(organization_id,governance_control_id,actor_user_id,event_type,payload)
       values ($1,$2,$3,'f01_control_review',$4::jsonb)`,
      [organizationId, fixture.controlId, actorUserId, JSON.stringify({ tag })]
    );
  }
  if (target === 'workflow_events') {
    return db.query(
      `insert into workflow_events(organization_id,workflow_instance_id,actor_user_id,event_type,payload)
       values ($1,$2,$3,'f01_workflow_note',$4::jsonb)`,
      [organizationId, fixture.workflowInstanceId, actorUserId, JSON.stringify({ tag })]
    );
  }
  throw new Error(`unknown F01 target ${target}`);
}

const targets = [
  'evidence_references',
  'document_objects',
  'document_scan_events',
  'integration_ingestion_receipts',
  'status_transition_shadow_events',
  'management_decision_events',
  'governance_control_events',
  'workflow_events'
] as const;

const actorBoundTargets = new Set(['evidence_references', 'management_decision_events', 'governance_control_events', 'workflow_events']);

async function arrangeFixture(): Promise<Fixture> {
  const organizationId = await firstOrganization();
  const userId = await firstUser();
  const contractorId = await firstContractor(organizationId);
  const tag = suffix();
  return migrationFixtureDb(async (db) => {
    const foreign = await db.query<{ id: string }>(
      `insert into organizations(legal_name,organization_type) values($1,'carrier') returning id`,
      [`F01 Victim Organization ${tag}`]
    );
    const victim = await db.query<{ id: string }>(
      `insert into users(email,full_name,status) values($1,$2,'active') returning id`,
      [`f01-victim-${tag}@example.invalid`, `F01 Victim ${tag}`]
    );
    await db.query(
      `insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`,
      [foreign.rows[0]!.id, userId]
    );
    const victimContractor = await db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,activated_at,synthetic) values($1,$2,'active',now(),true) returning id`,
      [organizationId, `F01 Victim Contractor ${tag}`]
    );
    const homeDocumentId = await insertDocument(db, organizationId, `home-${tag}`);
    const foreignDocumentId = await insertDocument(db, foreign.rows[0]!.id, `foreign-${tag}`);
    const decision = await db.query<{ id: string }>(`select id from management_decisions where organization_id=$1 order by created_at limit 1`, [organizationId]);
    const control = await db.query<{ id: string }>(`select id from governance_controls where organization_id=$1 order by created_at limit 1`, [organizationId]);
    const workflow = await db.query<{ id: string }>(`select id from workflow_instances where organization_id=$1 order by opened_at limit 1`, [organizationId]);
    if (!decision.rows[0] || !control.rows[0] || !workflow.rows[0]) throw new Error('seed F01 parent lineage missing');
    return {
      organizationId,
      foreignOrganizationId: foreign.rows[0]!.id,
      userId,
      victimUserId: victim.rows[0]!.id,
      contractorId,
      victimContractorId: victimContractor.rows[0]!.id,
      homeDocumentId,
      foreignDocumentId,
      decisionId: decision.rows[0]!.id,
      controlId: control.rows[0]!.id,
      workflowInstanceId: workflow.rows[0]!.id
    };
  });
}

describe('tranche F01 evidence-plane session binding (migration 0324)', () => {
  let fixture: Fixture;

  beforeAll(async () => {
    fixture = await arrangeFixture();
  });

  for (const target of targets) {
    it(`positive: session-bound management write succeeds on ${target}`, async () => {
      const tokenHash = `f01-positive-${target}-${suffix()}`;
      await arrangeSessionBindingForLiteralHash(fixture.organizationId, fixture.userId, tokenHash);
      const result = await withDbContext(
        { actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId, sessionTokenHash: tokenHash },
        async (db) => insertTarget(db, fixture, target, fixture.organizationId, fixture.userId, `positive-${suffix()}`)
      ) as { rowCount?: number | null };
      expect(result.rowCount).toBe(1);
    });

    it(`negative polarity: no-session mutable context cannot write ${target}`, async () => {
      await expect(
        withDbContext(
          { actorType: 'management', organizationId: fixture.organizationId, userId: fixture.userId },
          async (db) => insertTarget(db, fixture, target, fixture.organizationId, fixture.userId, `nosession-${suffix()}`)
        )
      ).rejects.toThrow(/row-level security|controlled evidence actor/);
    });

    it(`negative polarity: valid org-A session cannot write victim org-B ${target}`, async () => {
      const tokenHash = `f01-cross-${target}-${suffix()}`;
      await arrangeSessionBindingForLiteralHash(fixture.organizationId, fixture.userId, tokenHash);
      await expect(
        withDbContext(
          { actorType: 'management', organizationId: fixture.foreignOrganizationId, userId: fixture.userId, sessionTokenHash: tokenHash },
          async (db) => insertTarget(db, fixture, target, fixture.foreignOrganizationId, fixture.userId, `cross-${suffix()}`)
        )
      ).rejects.toThrow(/row-level security|controlled evidence actor/);
    });

    if (actorBoundTargets.has(target)) {
      it(`negative polarity: victim-user impersonation is refused on ${target}`, async () => {
        const tokenHash = `f01-victim-${target}-${suffix()}`;
        await arrangeSessionBindingForLiteralHash(fixture.organizationId, fixture.userId, tokenHash);
        await expect(
          withDbContext(
            { actorType: 'management', organizationId: fixture.organizationId, userId: fixture.victimUserId, sessionTokenHash: tokenHash },
            async (db) => insertTarget(db, fixture, target, fixture.organizationId, fixture.victimUserId, `victim-${suffix()}`)
          )
        ).rejects.toThrow(/row-level security|controlled evidence actor/);
      });
    }

    it(`system-arm control: controlled system write remains possible on ${target}`, async () => {
      const result = await systemDb(async (db) => insertTarget(db, fixture, target, fixture.organizationId, fixture.userId, `system-${suffix()}`)) as { rowCount?: number | null };
      expect(result.rowCount).toBe(1);
    });
  }

  it('contractor positive and victim-contractor negative polarity on evidence_references', async () => {
    const mapping = await migrationFixtureDb(async (db) => (await db.query<{ organization_id: string; contractor_id: string; user_id: string }>(
      `select organization_id,contractor_id,user_id from contractor_users where organization_id=$1 and contractor_id=$2 order by created_at limit 1`,
      [fixture.organizationId, fixture.contractorId]
    )).rows[0]!);
    const tokenHash = `f01-contractor-evidence-${suffix()}`;
    await arrangeSessionBindingForLiteralHash(mapping.organization_id, mapping.user_id, tokenHash);
    const positive = await withDbContext(
      { actorType: 'contractor', organizationId: mapping.organization_id, contractorId: mapping.contractor_id, userId: mapping.user_id, sessionTokenHash: tokenHash },
      async (db) => db.query(
        `insert into evidence_references(organization_id,evidence_type,evidence_hash,evidence_payload_hash,purpose,contractor_id,external_reference,submitted_by)
         values ($1,'other',$2,$3,'F01 contractor positive',$4,$5,$6)`,
        [mapping.organization_id, evidenceHash, evidencePayloadHash, mapping.contractor_id, `f01-contractor-positive-${suffix()}`, mapping.user_id]
      )
    );
    expect(positive.rowCount).toBe(1);

    await expect(
      withDbContext(
        { actorType: 'contractor', organizationId: mapping.organization_id, contractorId: fixture.victimContractorId, userId: mapping.user_id, sessionTokenHash: tokenHash },
        async (db) => db.query(
          `insert into evidence_references(organization_id,evidence_type,evidence_hash,evidence_payload_hash,purpose,contractor_id,external_reference,submitted_by)
           values ($1,'other',$2,$3,'F01 victim contractor probe',$4,$5,$6)`,
          [mapping.organization_id, evidenceHash, evidencePayloadHash, fixture.victimContractorId, `f01-contractor-victim-${suffix()}`, mapping.user_id]
        )
      )
    ).rejects.toThrow(/row-level security|contractor identity|authenticated contractor|controlled evidence actor|contractor evidence must be submitted/);
  });

  it('contractor document portal read survives while direct document write is refused', async () => {
    const mapping = await migrationFixtureDb(async (db) => (await db.query<{ organization_id: string; contractor_id: string; user_id: string }>(
      `select organization_id,contractor_id,user_id from contractor_users where organization_id=$1 and contractor_id=$2 order by created_at limit 1`,
      [fixture.organizationId, fixture.contractorId]
    )).rows[0]!);
    const tag = suffix();
    const documentId = await migrationFixtureDb(async (db) => (await db.query<{ id: string }>(
      `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,malware_scan_status,contractor_visible,contractor_shared_purpose)
       values ($1,$2,'contractor',$2,$3,$4,'text/plain',24,$5,'confidential','clean',true,'F01 contractor portal regression') returning id`,
      [mapping.organization_id, mapping.contractor_id, `f01/${tag}/portal-visible.txt`, `f01-${tag}.txt`, hash64(`f01-portal-${tag}`)]
    )).rows[0]!.id);
    const tokenHash = `f01-contractor-document-${suffix()}`;
    await arrangeSessionBindingForLiteralHash(mapping.organization_id, mapping.user_id, tokenHash);
    const context = { actorType: 'contractor' as const, organizationId: mapping.organization_id, contractorId: mapping.contractor_id, userId: mapping.user_id, sessionTokenHash: tokenHash };
    const visible = await withDbContext(context, async (db) => db.query<{ id: string }>(
      `select id from document_objects where id=$1 and organization_id=$2`,
      [documentId, mapping.organization_id]
    ));
    expect(visible.rows.map((row) => row.id)).toEqual([documentId]);
    await expect(
      withDbContext(context, async (db) => db.query(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,malware_scan_status,contractor_visible,contractor_shared_purpose)
         values ($1,$2,'contractor',$2,$3,$4,'text/plain',24,$5,'confidential','clean',true,'F01 contractor no-write regression')`,
        [mapping.organization_id, mapping.contractor_id, `f01/${tag}/contractor-write.txt`, `f01-write-${tag}.txt`, hash64(`f01-write-${tag}`)]
      ))
    ).rejects.toThrow(/permission denied for table document_objects|row-level security/);
  });

  it('catalog-pins all nine converted policy instances as session-bound and mutable-GUC-free', async () => {
    const rows = await systemDb(async (db) => db.query<{
      table_name: string; policy_name: string; using_definition: string | null; check_definition: string | null;
    }>(
      `select c.relname table_name,p.polname policy_name,
              pg_get_expr(p.polqual,p.polrelid) using_definition,
              pg_get_expr(p.polwithcheck,p.polrelid) check_definition
         from pg_policy p join pg_class c on c.oid=p.polrelid join pg_namespace n on n.oid=c.relnamespace
        where n.nspname='public'
          and (c.relname,p.polname) in (
            ('evidence_references','evidence_references_actor_isolation'),
            ('document_objects','document_objects_tenant_contractor_isolation'),
            ('document_scan_events','document_scan_events_management_tenant'),
            ('integration_ingestion_receipts','integration_ingestion_receipts_tenant_isolation'),
            ('status_transition_shadow_events','status_transition_shadow_events_insert'),
            ('status_transition_shadow_events','status_transition_shadow_events_read'),
            ('management_decision_events','tenant_management_isolation'),
            ('governance_control_events','tenant_isolation'),
            ('workflow_events','workflow_events_tenant_contractor_isolation')
          )`
    ));
    expect(rows.rows).toHaveLength(9);
    for (const row of rows.rows) {
      const expressions = [row.using_definition, row.check_definition].filter((value): value is string => value !== null);
      expect(expressions.length, `${row.policy_name} must carry a catalog expression`).toBeGreaterThan(0);
      for (const expression of expressions) {
        expect(expression, `${row.policy_name} organization binding`).toContain('app_session_bound_organization_id');
        expect(expression, `${row.policy_name} mutable org residue`).not.toContain('app_current_organization_id');
        expect(expression, `${row.policy_name} mutable contractor residue`).not.toContain('app_current_contractor_id');
        expect(expression, `${row.policy_name} mutable user residue`).not.toContain('app_current_user_id');
        expect(expression, `${row.policy_name} system arm`).toContain('system');
      }
    }
  });
});
