import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane, createDedicatedWebhookTargetEnvelope } from './legal-signature-fixture';

// R-1/R-2 probes — lane-evidence/compliance/canon-compliance-remediation-spec-2026-12-21.md
// Acceptance probes execute against the database itself (spec R-1 probe 4: adversarial-suite
// doctrine), not merely the application layer. Probe identifiers R-1/R-2 are stable per the
// spec; do not rename without updating the spec.

const EXEC_RAISE = /execution-reconciliation-gate/;
const DECISION_RAISE = /decision-professional-review-gate/;

async function userId(organizationId: string) {
  return migrationFixtureDb(async (db) => (await db.query<{ id: string }>(`select u.id from users u join organization_memberships om on om.user_id=u.id and om.organization_id=$1 where om.membership_status='active' order by u.created_at limit 1`, [organizationId])).rows[0]!.id);
}

describe('R-1 execution-reconciliation gate (spec item R-1)', () => {
  it('R-1: electronic execution without reconciliation raises, mismatched raises, matched succeeds with reference chain', async () => {
    const organizationId = await firstOrganization();
    const target = await createDedicatedWebhookTargetEnvelope(organizationId);
    const setup = await systemDb(async (db) => {
      const linkage = await db.query<{ id: string; required_document_instance_id: string; signature_envelope_id: string }>(
        `select id,required_document_instance_id,signature_envelope_id from signature_envelope_documents where organization_id=$1 and signature_envelope_id=$2`,
        [organizationId, target.signatureEnvelopeId]
      );
      const documentInstanceId = linkage.rows[0]!.required_document_instance_id;
      const workflow = await db.query<{ workflow_instance_id: string }>(
        `select workflow_instance_id from legal_required_document_instances where organization_id=$1 and id=$2`,
        [organizationId, documentInstanceId]
      );
      return { documentInstanceId, envelopeDocumentId: linkage.rows[0]!.id, workflowInstanceId: workflow.rows[0]!.workflow_instance_id };
    });
    const transition = (db: { query: (q: string, p?: unknown[]) => Promise<unknown> }) =>
      db.query(`update legal_required_document_instances set state='executed_copy_delivered',updated_at=now() where organization_id=$1 and id=$2`, [organizationId, setup.documentInstanceId]);

    // probe 1a: transition with no execution evidence at all — must raise
    await expect(systemDb(async (db) => { await transition(db); })).rejects.toThrow(EXEC_RAISE);

    // insert execution evidence without reconciliation; probe 1b — must raise
    await systemDb(async (db) => {
      await db.query(
        `insert into executed_legal_documents(organization_id,workflow_instance_id,required_document_instance_id,signature_envelope_document_id,execution_method,executed_pdf_sha256,execution_evidence,fully_executed_at,nonbinding_synthetic)
         values($1,$2,$3,$4,'electronic',repeat('a',64),'{}'::jsonb,now(),true)`,
        [organizationId, setup.workflowInstanceId, setup.documentInstanceId, setup.envelopeDocumentId]
      );
    });
    await expect(systemDb(async (db) => { await transition(db); })).rejects.toThrow(EXEC_RAISE);

    // probe 2: reconciliation present but mismatched — must raise
    await systemDb(async (db) => {
      await db.query(
        `insert into signature_reconciliation_runs(organization_id,signature_envelope_id,run_type,status,mismatch_type,completed_at)
         values($1,$2,'webhook_confirmation','mismatch','provider_status_mismatch',now())`,
        [organizationId, target.signatureEnvelopeId]
      );
    });
    await expect(systemDb(async (db) => { await transition(db); })).rejects.toThrow(EXEC_RAISE);

    // probe 3: reconciliation present and matched — must succeed, and the success row
    // carries the reconciliation reference chain (executed evidence -> envelope -> matched run)
    await systemDb(async (db) => {
      await db.query(
        `insert into signature_reconciliation_runs(organization_id,signature_envelope_id,run_type,status,completed_at)
         values($1,$2,'webhook_confirmation','matched',now())`,
        [organizationId, target.signatureEnvelopeId]
      );
    });
    await systemDb(async (db) => { await transition(db); });
    await systemDb(async (db) => {
      const finalState = await db.query<{ state: string }>(`select state from legal_required_document_instances where organization_id=$1 and id=$2`, [organizationId, setup.documentInstanceId]);
      expect(finalState.rows[0]!.state).toBe('executed_copy_delivered');
      const chain = await db.query<{ count: string }>(
        `select count(*)::text count
           from executed_legal_documents eld
           join signature_envelope_documents sed on sed.id=eld.signature_envelope_document_id and sed.organization_id=eld.organization_id
           join signature_reconciliation_runs srr on srr.signature_envelope_id=sed.signature_envelope_id and srr.organization_id=sed.organization_id and srr.status='matched'
          where eld.organization_id=$1 and eld.required_document_instance_id=$2`,
        [organizationId, setup.documentInstanceId]
      );
      expect(Number(chain.rows[0]!.count)).toBeGreaterThan(0);
    });
  }, 120_000);

  it('R-1: manual execution requires verified review reconciliation — unverified raises, verified succeeds', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
    const users = await migrationFixtureDb(async (db) => (await db.query<{ id: string }>(`select u.id from users u join organization_memberships om on om.user_id=u.id and om.organization_id=$1 where om.membership_status='active' order by u.created_at limit 2`, [organizationId])).rows.map((row) => row.id));
    const submitter = users[0]!;
    const reviewer = users.length > 1 ? users[1]! : users[0]!;
    const setup = await systemDb(async (db) => {
      const objectRow = await db.query<{ id: string }>(`select id from document_objects where organization_id=$1 order by created_at limit 1`, [organizationId]);
      const manual = await db.query<{ id: string }>(
        `insert into manual_execution_records(organization_id,workflow_instance_id,required_document_instance_id,execution_method,received_document_object_id,submitted_by_user_id,evidence)
         values($1,$2,$3,'wet_signature',$4,$5,'{}'::jsonb) returning id`,
        [organizationId, fixture.workflow_instance_id, fixture.required_document_instance_id, objectRow.rows[0]?.id ?? null, submitter]
      );
      await db.query(
        `insert into executed_legal_documents(organization_id,workflow_instance_id,required_document_instance_id,execution_method,executed_pdf_sha256,execution_evidence,fully_executed_at,nonbinding_synthetic)
         values($1,$2,$3,'wet_signature',repeat('b',64),'{}'::jsonb,now(),true)`,
        [organizationId, fixture.workflow_instance_id, fixture.required_document_instance_id]
      );
      return { manualRecordId: manual.rows[0]!.id };
    });
    const transition = (db: { query: (q: string, p?: unknown[]) => Promise<unknown> }) =>
      db.query(`update legal_required_document_instances set state='executed_copy_delivered',updated_at=now() where organization_id=$1 and id=$2`, [organizationId, fixture.required_document_instance_id]);

    // pending review — must raise
    await expect(systemDb(async (db) => { await transition(db); })).rejects.toThrow(EXEC_RAISE);

    // verified review with reviewer identity and timestamp — must succeed
    await systemDb(async (db) => {
      await db.query(
        `update manual_execution_records set verification_status='verified',reviewer_user_id=$1,verified_at=now(),verification_notes='synthetic probe verification' where organization_id=$2 and id=$3`,
        [reviewer, organizationId, setup.manualRecordId]
      );
    });
    await systemDb(async (db) => { await transition(db); });
    await systemDb(async (db) => {
      const finalState = await db.query<{ state: string }>(`select state from legal_required_document_instances where organization_id=$1 and id=$2`, [organizationId, fixture.required_document_instance_id]);
      expect(finalState.rows[0]!.state).toBe('executed_copy_delivered');
    });
  }, 120_000);
});

describe('R-2 legal-significance decision enforcement (spec item R-2)', () => {
  it('R-2: legal-significance terminal transition requires recorded professional review; management typing does not over-block', async () => {
    const organizationId = await firstOrganization();
    const actor = await userId(organizationId);
    // fixture rows first (their own transaction)
    const ids = await systemDb(async (db) => {
      const legalDecision = await db.query<{ id: string }>(
        `insert into management_decisions(organization_id,decision_identifier,description,category,responsible_approver,required_evidence,legal_significance,status,execution_blocking)
         values($1,'R2-PROBE-LEGAL-' || gen_random_uuid(),'synthetic probe decision','probe','counsel','probe evidence','blocks_counsel_review','open',false) returning id`,
        [organizationId]
      );
      const mgmtDecision = await db.query<{ id: string }>(
        `insert into management_decisions(organization_id,decision_identifier,description,category,responsible_approver,required_evidence,legal_significance,status,execution_blocking)
         values($1,'R2-PROBE-MGMT-' || gen_random_uuid(),'synthetic probe operational decision','probe','operations','probe evidence','management_operational','open',false) returning id`,
        [organizationId]
      );
      const junkDecision = await db.query<{ id: string }>(
        `insert into management_decisions(organization_id,decision_identifier,description,category,responsible_approver,required_evidence,legal_significance,status,execution_blocking)
         values($1,'R2-PROBE-JUNK-' || gen_random_uuid(),'synthetic probe junk typing','probe','operations','probe evidence','some_unrecognized_typing','open',false) returning id`,
        [organizationId]
      );
      return { legalId: legalDecision.rows[0]!.id, mgmtId: mgmtDecision.rows[0]!.id, junkId: junkDecision.rows[0]!.id };
    });

    // probe 1: terminal transition without professional review — must raise (own transaction)
    await expect(systemDb(async (db) => {
      await db.query(`update management_decisions set status='resolved',resolution_text='probe resolution',resolved_at=now() where organization_id=$1 and id=$2`, [organizationId, ids.legalId]);
    })).rejects.toThrow(DECISION_RAISE);

    // probe 2: professional-review state transition recorded with reviewer identity — must succeed
    await systemDb(async (db) => {
      await db.query(
        `insert into management_decision_events(organization_id,management_decision_id,actor_user_id,event_type,before_status,after_status,notes)
         values($1,$2,$3,'status_transition','open','pending_counsel','synthetic probe counsel review')`,
        [organizationId, ids.legalId, actor]
      );
      await db.query(`update management_decisions set status='resolved',resolution_text='probe resolution',resolved_at=now() where organization_id=$1 and id=$2`, [organizationId, ids.legalId]);
    });
    await systemDb(async (db) => {
      const resolved = await db.query<{ status: string }>(`select status from management_decisions where organization_id=$1 and id=$2`, [organizationId, ids.legalId]);
      expect(resolved.rows[0]!.status).toBe('resolved');
      const attribution = await db.query<{ count: string }>(
        `select count(*)::text count from management_decision_events where organization_id=$1 and management_decision_id=$2 and after_status='pending_counsel' and actor_user_id is not null and created_at is not null`,
        [organizationId, ids.legalId]
      );
      expect(Number(attribution.rows[0]!.count)).toBeGreaterThan(0);
    });

    // probe 3: management-significance-typed decision without professional review — must succeed (no over-block)
    await systemDb(async (db) => {
      await db.query(`update management_decisions set status='resolved',resolution_text='operational resolution',resolved_at=now() where organization_id=$1 and id=$2`, [organizationId, ids.mgmtId]);
    });
    await systemDb(async (db) => {
      const mgmtResolved = await db.query<{ status: string }>(`select status from management_decisions where organization_id=$1 and id=$2`, [organizationId, ids.mgmtId]);
      expect(mgmtResolved.rows[0]!.status).toBe('resolved');
    });

    // discriminator honesty: unknown/junk typing fails closed toward requiring review
    await expect(systemDb(async (db) => {
      await db.query(`update management_decisions set status='resolved',resolution_text='x',resolved_at=now() where organization_id=$1 and id=$2`, [organizationId, ids.junkId]);
    })).rejects.toThrow(DECISION_RAISE);
  }, 60_000);
});
