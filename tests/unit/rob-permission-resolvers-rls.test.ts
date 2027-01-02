import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import { describe, expect, it, vi } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { arrangeAndActivateActorSession, firstOrganization, hash64, suffix } from './helpers';
import { recordEvidenceReference } from '@/lib/evidence/approval-primitives';
import { migrationOwnerDbClient } from '@/scripts/fixture-db';

// 0307-genus harness completion: the truthful enforcement-chain execution atom writes
// evidence audit rows through the management request lane. Arrange the same session
// binding production login provides and let the real cookie-token hash derivation install it.
vi.mock('next/headers', async () => (await import('./helpers')).sessionHarnessNextHeadersMock());

async function buildPermissionFixture(tag: string) {
  const organizationId = await firstOrganization();
  return migrationOwnerDbClient(async (db) => {
    const legalEntity = await db.query<{ id: string }>(
      `select id from legal_entities where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    );
    const mkUser = async (label: string, roleCode: string | null) => {
      const user = await db.query<{ id: string }>(
        `insert into users(email,full_name,status,mfa_required) values($1,$2,'active',false) returning id`,
        [`synthetic.0231.${label}.${tag}@example.invalid`, `Synthetic 0231 ${label} ${tag}`]
      );
      await db.query(`insert into organization_memberships(organization_id,user_id) values($1,$2)`, [organizationId, user.rows[0]!.id]);
      if (roleCode) {
        await db.query(
          `insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,$3,'organization',$1)`,
          [organizationId, user.rows[0]!.id, roleCode]
        );
      }
      return user.rows[0]!.id;
    };
    return {
      organizationId,
      legalEntityId: legalEntity.rows[0]!.id,
      // Ratified enumeration (D2): the authorized actor exercises ledger.prepare/post=accounting;
      // the batch approver must hold ledger.approve=financial_controller. company_owner holds
      // neither post-canon — resolver truthfulness is unchanged, the personas were masked-era.
      authorizedUserId: await mkUser('authorized', 'accounting'),
      approverUserId: await mkUser('approver', 'financial_controller'),
      // ancillary.consent.reconcile = compliance+company_owner only (ratified enumeration) — the
      // external_reconciliation evidence chain is a compliance-plane function; accounting does not
      // hold it post-canon, so evidence submissions require this dedicated coherent actor.
      complianceUserId: await mkUser('compliance', 'compliance'),
      deniedUserId: await mkUser('denied', null)
    };
  });
}

describe('0231 enforcement permission resolvers under forced control-plane RLS', () => {
  it.each(['management', 'system'] as const)(
    'resolves granted and denied permissions truthfully under the %s lane', async (lane) => {
      const tag = suffix();
      const fx = await buildPermissionFixture(tag);
      await withDbContext({ actorType: lane, organizationId: fx.organizationId, userId: fx.authorizedUserId }, async (db) => {
        const granted = await db.query<{ uhp: boolean; ahp: boolean }>(
          `select public.user_has_permission($1,$2,'ledger.post') uhp, public.approval_actor_has_permission($1,$2,'ledger.post') ahp`,
          [fx.organizationId, fx.authorizedUserId]
        );
        expect(granted.rows[0]).toEqual({ uhp: true, ahp: true });

        const denied = await db.query<{ uhp: boolean; ahp: boolean }>(
          `select public.user_has_permission($1,$2,'ledger.post') uhp, public.approval_actor_has_permission($1,$2,'ledger.post') ahp`,
          [fx.organizationId, fx.deniedUserId]
        );
        expect(denied.rows[0]).toEqual({ uhp: false, ahp: false });

        const unknownPermission = await db.query<{ v: boolean }>(
          `select public.user_has_permission($1,$2,'synthetic.no_such_permission') v`,
          [fx.organizationId, fx.authorizedUserId]
        );
        expect(unknownPermission.rows[0]!.v).toBe(false);

        const failClosed = await db.query<Record<string, boolean>>(
          `select
             public.user_has_permission(null,$2,'ledger.post') a,
             public.user_has_permission($1,null,'ledger.post') b,
             public.user_has_permission($1,$2,null) c,
             public.user_has_permission($1,$2,'') d,
             public.approval_actor_has_permission(null,$2,'ledger.post') e,
             public.approval_actor_has_permission($1,null,'ledger.post') f,
             public.approval_actor_has_permission($1,$2,null) g,
             public.approval_actor_has_permission($1,$2,'') h`,
          [fx.organizationId, fx.authorizedUserId]
        );
        for (const value of Object.values(failClosed.rows[0]!)) expect(value).toBe(false);

        const catalogVisibility = await db.query<{ n: string }>(`select count(*)::text n from public.role_permissions`);
        if (lane === 'management') {
          expect(Number(catalogVisibility.rows[0]!.n)).toBeGreaterThan(0);
        } else {
          expect(catalogVisibility.rows[0]!.n).toBe('0');
        }
      });
    }
  );

  it.each(['contractor', 'anonymous'] as const)(
    'denies direct resolver execution under the %s lane', async (lane) => {
      const tag = suffix();
      const fx = await buildPermissionFixture(tag);
      await expect(
        withDbContext({ actorType: lane, organizationId: fx.organizationId }, async (db) =>
          db.query(`select public.user_has_permission($1,$2,$3)`, [fx.organizationId, fx.authorizedUserId, 'ledger.post']))
      ).rejects.toThrow(/permission denied/);
      await expect(
        withDbContext({ actorType: lane, organizationId: fx.organizationId }, async (db) =>
          db.query(`select public.approval_actor_has_permission($1,$2,$3)`, [fx.organizationId, fx.authorizedUserId, 'ledger.post']))
      ).rejects.toThrow(/permission denied/);
      if (lane === 'contractor') {
        await withDbContext({ actorType: lane, organizationId: fx.organizationId }, async (db) => {
          const probe = await db.query<{ v: boolean }>(
            `select public.evidence_submission_org_permission($1,$2,'ancillary.consent.reconcile') v`,
            [fx.organizationId, fx.complianceUserId]
          );
          expect(probe.rows[0]!.v).toBe(true);
          const deniedProbe = await db.query<{ v: boolean }>(
            `select public.evidence_submission_org_permission($1,$2,'ancillary.consent.reconcile') v`,
            [fx.organizationId, fx.deniedUserId]
          );
          expect(deniedProbe.rows[0]!.v).toBe(false);
        });
      } else {
        await expect(
          withDbContext({ actorType: lane, organizationId: fx.organizationId }, async (db) =>
            db.query(`select public.evidence_submission_org_permission($1,$2,'ancillary.consent.reconcile')`, [fx.organizationId, fx.authorizedUserId])
          )
        ).rejects.toThrow(/permission denied/);
      }
    }
  );

  it('pins resolver ownership, definer flags, pinned search paths, and registry-scoped grants', async () => {
    await migrationOwnerDbClient(async (db) => {
      const owner = (await db.query<{ u: string }>(`select current_user u`)).rows[0]!.u;
      const fns = await db.query<{ proname: string; prosecdef: boolean; owner: string; config: string }>(
        `select p.proname, p.prosecdef, r.rolname owner, coalesce(array_to_string(p.proconfig,','),'') config
           from pg_proc p
           join pg_namespace n on n.oid=p.pronamespace
           join pg_roles r on r.oid=p.proowner
          where n.nspname='public'
            and p.proname in ('user_has_permission','approval_actor_has_permission','evidence_submission_org_permission','validate_evidence_reference')
          order by p.proname`
      );
      expect(fns.rows).toHaveLength(4);
      for (const row of fns.rows) {
        if (row.proname === 'validate_evidence_reference') {
          expect(row.prosecdef, 'the evidence trigger stays invoker so app_actor_type keeps lane context').toBe(false);
        } else {
          expect(row.prosecdef, `${row.proname} must be security definer`).toBe(true);
          expect(row.owner, `${row.proname} must be owned by the migration owner`).toBe(owner);
        }
        expect(row.config, `${row.proname} must pin search_path through pg_catalog`).toContain('pg_catalog');
      }

      const registry = await db.query<{
        function_identity: string;
        allow_management_execute: boolean;
        allow_contractor_execute: boolean;
        allow_system_execute: boolean;
        allow_anonymous_execute: boolean;
      }>(
        `select function_identity,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute
           from public.runtime_security_definer_function_policy
          where function_identity in (
            'public.user_has_permission(uuid, uuid, text)',
            'public.approval_actor_has_permission(uuid, uuid, text)',
            'public.evidence_submission_org_permission(uuid, uuid, text)'
          )`
      );
      expect(registry.rows).toEqual(expect.arrayContaining([
        { function_identity: 'public.user_has_permission(uuid, uuid, text)', allow_management_execute: true, allow_contractor_execute: false, allow_system_execute: true, allow_anonymous_execute: false },
        { function_identity: 'public.approval_actor_has_permission(uuid, uuid, text)', allow_management_execute: true, allow_contractor_execute: false, allow_system_execute: true, allow_anonymous_execute: false },
        { function_identity: 'public.evidence_submission_org_permission(uuid, uuid, text)', allow_management_execute: true, allow_contractor_execute: true, allow_system_execute: true, allow_anonymous_execute: false }
      ]));

      const roles = await db.query<{ role_name: string; actor_class: string }>(
        `select role_name,actor_class from public.runtime_actor_role_policy where enabled and lane in ('request_runtime','controlled_system')`
      );
      for (const fn of ['public.user_has_permission(uuid,uuid,text)', 'public.approval_actor_has_permission(uuid,uuid,text)']) {
        for (const role of roles.rows) {
          const allowed = role.actor_class === 'management' || role.actor_class === 'system';
          const check = await db.query<{ ok: boolean }>(
            `select has_function_privilege($1,$2,'EXECUTE') ok`, [role.role_name, fn]
          );
          expect(check.rows[0]!.ok, `${role.role_name} EXECUTE on ${fn}`).toBe(allowed);
        }
      }
      for (const role of roles.rows) {
        const allowed = role.actor_class !== 'anonymous';
        const check = await db.query<{ ok: boolean }>(
          `select has_function_privilege($1,'public.evidence_submission_org_permission(uuid,uuid,text)','EXECUTE') ok`, [role.role_name]
        );
        expect(check.rows[0]!.ok, `${role.role_name} EXECUTE on evidence resolver (evidence INSERT lanes only)`).toBe(allowed);
      }
    });
  });

  it('executes posting-batch and evidence-reference enforcement chains truthfully under the management lane', async () => {
    const tag = suffix();
    const fx = await buildPermissionFixture(tag);
    const contractor = await migrationOwnerDbClient(async (db) => db.query<{ id: string }>(
      `insert into contractors(organization_id,legal_name,status,synthetic) values($1,$2,'active',true) returning id`,
      [fx.organizationId, `Synthetic 0231 Contractor ${tag}`]
    ));
    const contractorId = contractor.rows[0]!.id;

    const docSha = hash64(`reconciliation-doc-${tag}`);
    const prepared = await migrationOwnerDbClient(async (db) => {
      const doc = await db.query<{ id: string }>(
        `insert into document_objects(organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,scan_evidence_reference,contractor_visible,contractor_shared_purpose)
         values($1,$2,'contractor',$2,$3,$4,'text/plain',100,$5,'internal',$6,'clean',now(),$7,true,'synthetic reconciliation validation') returning id`,
        [fx.organizationId, contractorId, `test/reconciliation/${tag}.txt`, `reconciliation-${tag}.txt`, docSha, fx.authorizedUserId, `synthetic-0231-scan-${tag}`]
      );
      const subject = await recordEvidenceReference(db, {
        organizationId: fx.organizationId,
        evidenceType: 'vendor_invoice',
        evidenceHash: hash64(`subject-${tag}`),
        purpose: 'Synthetic subject artifact',
        contractorId,
        externalReference: `subject-${tag}`,
        submittedBy: fx.complianceUserId,
        actorType: 'management'
      });
      if (subject.status !== 'created') throw new Error('subject evidence fixture failed');
      return { documentObjectId: doc.rows[0]!.id, subjectEvidenceId: subject.id };
    });

    // the evidence chain executes under the compliance identity — controlled-evidence enforcement
    // requires submittedBy == session user, and ancillary.consent.reconcile is the compliance-plane
    // permission. batch attribution rows (prepared=accounting, approved=FC) are chain texture the
    // evidence references point at, not the session actor.
    await arrangeAndActivateActorSession(fx.organizationId, fx.complianceUserId);
    await withDbContext({ actorType: 'management', organizationId: fx.organizationId, userId: fx.complianceUserId }, async (db) => {
      await db.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,approved_by,synthetic)
         values($1,$2,'test',$3,'approved',$4,$5,true)`,
        [fx.organizationId, fx.legalEntityId, `batch-${tag}`, fx.authorizedUserId, fx.approverUserId]
      );

      const created = await recordEvidenceReference(db, {
        organizationId: fx.organizationId,
        evidenceType: 'external_reconciliation',
        documentObjectId: prepared.documentObjectId,
        evidenceHash: docSha,
        purpose: 'Synthetic external reconciliation artifact',
        contractorId,
        sourceSystem: 'synthetic_external_reconciliation',
        externalReference: `external-reconciliation-${tag}`,
        idempotencyKey: `recon-${tag}-${randomUUID()}`.slice(0, 128),
        submittedBy: fx.complianceUserId,
        relatedEvidenceReferenceId: prepared.subjectEvidenceId,
        actorType: 'management'
      });
      expect(created.status).toBe('created');
    });

    await expect(withDbContext({ actorType: 'management', organizationId: fx.organizationId, userId: fx.authorizedUserId }, async (db) =>
      db.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,prepared_by,synthetic)
         values($1,$2,'test',$3,'prepared',$4,true)`,
        [fx.organizationId, fx.legalEntityId, `denied-batch-${tag}`, fx.deniedUserId]
      )
    )).rejects.toThrow(/lacks ledger\.(prepare|approve) permission/);

    // Post-0320 the controlled-actor trigger is session-truthful. Authenticate the
    // denied user as itself so the probe reaches the reconciliation-permission control
    // instead of stopping at an arrangement-only actor mismatch.
    await arrangeAndActivateActorSession(fx.organizationId, fx.deniedUserId);
    await expect(withDbContext({ actorType: 'management', organizationId: fx.organizationId, userId: fx.deniedUserId }, async (db) =>
      recordEvidenceReference(db, {
        organizationId: fx.organizationId,
        evidenceType: 'external_reconciliation',
        documentObjectId: prepared.documentObjectId,
        evidenceHash: docSha,
        purpose: 'Synthetic unauthorized reconciliation artifact',
        contractorId,
        sourceSystem: 'synthetic_external_reconciliation',
        externalReference: `external-reconciliation-denied-${tag}`,
        idempotencyKey: `recon-denied-${tag}-${randomUUID()}`.slice(0, 128),
        submittedBy: fx.deniedUserId,
        relatedEvidenceReferenceId: prepared.subjectEvidenceId,
        actorType: 'management'
      })
    )).rejects.toThrow(/requires ancillary consent reconciliation permission/);
  });
});
