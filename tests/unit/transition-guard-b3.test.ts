import '../load-env-helper';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext, type ActorContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { firstOrganization, suffix } from './helpers';

// Transition-guard batch B3 atoms (migration 0316). Arrangement rows are synthetic and are
// minted only through migrationFixtureDb. Runtime polarities are direct SQL at injection
// depth in the exact runtime lane being measured; no arrangement-lane write is behavior evidence.

const actorTypes = ['anonymous', 'contractor', 'management', 'system'] as const;
const guardActorTypes = ['management', 'system'] as const;

type Fixture = {
  organizationId: string;
  contractorId: string;
  workflowInstanceId: string;
  signatoryId: string;
  signatureRequestId: string;
  signatureEnvelopeId: string;
  recipientId: string;
  embeddedSigningSessionId: string;
  templateId: string;
  versionId: string;
  executedLegalDocumentId: string;
  webhookIntakeId: string;
  contractInstanceId: string;
};

const completionEvidence = `jsonb_build_object(
  'completedAt', to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
  'completionActorType', 'system',
  'capture', jsonb_build_object('ipAddressPresent', false, 'userAgentHash', null)
)`;

async function arrangeB3Fixture(tag: string): Promise<Fixture> {
  const organizationId = await firstOrganization();
  return migrationFixtureDb(async (db) => {
    const workflow = await db.query<{ id: string; contractor_id: string }>(
      `select id,contractor_id from legal_workflow_instances where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    );
    if (!workflow.rows[0]) throw new Error('seed legal workflow instance missing');
    const contractorId = workflow.rows[0].contractor_id;
    const workflowInstanceId = workflow.rows[0].id;

    const signatory = await db.query<{ id: string }>(
      `insert into legal_signatories(organization_id,contractor_id,full_name,email,signatory_role,authority_status,synthetic)
       values($1,$2,$3,$4,'contractor','verified',true) returning id`,
      [organizationId, contractorId, `Synthetic B3 signer ${tag}`, `b3-${tag}@example.invalid`]
    );
    const request = await db.query<{ id: string }>(
      `insert into signature_requests(organization_id,workflow_instance_id,request_type,status,idempotency_key)
       values($1,$2,'synthetic_preview','draft',$3) returning id`,
      [organizationId, workflowInstanceId, `transition-guard-b3-${tag}`]
    );
    const envelope = await db.query<{ id: string }>(
      `insert into signature_envelopes(organization_id,signature_request_id,provider,provider_envelope_id,status)
       values($1,$2,'synthetic',$3,'created') returning id`,
      [organizationId, request.rows[0]!.id, `b3-envelope-${tag}`]
    );
    const recipient = await db.query<{ id: string }>(
      `insert into signature_envelope_recipients(organization_id,signature_envelope_id,signatory_id,recipient_role,full_name,email,signing_order,authentication_level,status,provider_recipient_id)
       values($1,$2,$3,'contractor',$4,$5,1,'enhanced','created',$6) returning id`,
      [organizationId, envelope.rows[0]!.id, signatory.rows[0]!.id, `Synthetic B3 signer ${tag}`, `b3-${tag}@example.invalid`, `b3-recipient-${tag}`]
    );
    const session = await db.query<{ id: string }>(
      `insert into embedded_signing_sessions(organization_id,signature_envelope_id,signature_envelope_recipient_id,signatory_id,contractor_id,provider_session_identifier,status,expires_at,evidence)
       values($1,$2,$3,$4,$5,$6,'created',now() + interval '20 minutes','{}'::jsonb) returning id`,
      [organizationId, envelope.rows[0]!.id, recipient.rows[0]!.id, signatory.rows[0]!.id, contractorId, `b3-session-${tag}`]
    );

    const version = await db.query<{ id: string; template_id: string }>(
      `select id,template_id from legal_document_versions where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    );
    if (!version.rows[0]) throw new Error('seed legal document version missing');

    const requiredDocument = await db.query<{ id: string }>(
      `select id from legal_required_document_instances where organization_id=$1 and workflow_instance_id=$2 order by created_at limit 1`,
      [organizationId, workflowInstanceId]
    );
    if (!requiredDocument.rows[0]) throw new Error('seed required document instance missing');
    const executedDocument = await db.query<{ id: string }>(
      `insert into executed_legal_documents(organization_id,workflow_instance_id,required_document_instance_id,execution_method,executed_pdf_sha256,execution_evidence,fully_executed_at,nonbinding_synthetic)
       values($1,$2,$3,'synthetic_simulation',repeat(md5(random()::text || clock_timestamp()::text),2),'{}'::jsonb,now(),true) returning id`,
      [organizationId, workflowInstanceId, requiredDocument.rows[0]!.id]
    );

    const intake = await db.query<{ id: string }>(
      `insert into signature_webhook_intake(organization_id,provider,provider_event_identifier,headers_redacted,raw_body,raw_body_sha256,verification_status,processing_status)
       values($1,'synthetic',$2,'{}'::jsonb,'{}'::jsonb,repeat(md5(random()::text || clock_timestamp()::text),2),'verified','pending') returning id`,
      [organizationId, `b3-intake-${tag}`]
    );

    const config = await db.query<{ id: string }>(
      `select id from business_config_versions where organization_id=$1 order by created_at limit 1`,
      [organizationId]
    );
    if (!config.rows[0]) throw new Error('seed business config version missing');
    const contract = await db.query<{ id: string }>(
      `insert into contract_instances(organization_id,contractor_id,config_version_id,contract_package_version,transaction_type,status,synthetic)
       values($1,$2,$3,$4,'counsel_unresolved','draft',true) returning id`,
      [organizationId, contractorId, config.rows[0]!.id, `b3-contract-${tag}`]
    );

    return {
      organizationId,
      contractorId,
      workflowInstanceId,
      signatoryId: signatory.rows[0]!.id,
      signatureRequestId: request.rows[0]!.id,
      signatureEnvelopeId: envelope.rows[0]!.id,
      recipientId: recipient.rows[0]!.id,
      embeddedSigningSessionId: session.rows[0]!.id,
      templateId: version.rows[0]!.template_id,
      versionId: version.rows[0]!.id,
      executedLegalDocumentId: executedDocument.rows[0]!.id,
      webhookIntakeId: intake.rows[0]!.id,
      contractInstanceId: contract.rows[0]!.id
    };
  });
}

async function arrangeTerminalB3Fixture(tag: string): Promise<Fixture> {
  const fixture = await arrangeB3Fixture(tag);
  return migrationFixtureDb(async (db) => {
    await db.query(`update signature_envelope_recipients set status='invited' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.recipientId]);
    await db.query(`update signature_envelopes set status='sent' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.signatureEnvelopeId]);
    await db.query(`update signature_requests set status='sent' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.signatureRequestId]);
    await db.query(
      `update embedded_signing_sessions
          set status='completed',first_used_at=now(),evidence=evidence||${completionEvidence}
        where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.embeddedSigningSessionId]
    );
    await db.query(`update signature_envelope_recipients set status='signed' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.recipientId]);
    await db.query(`update signature_envelopes set status='partially_signed' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.signatureEnvelopeId]);
    await db.query(`update signature_envelopes set status='completed' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.signatureEnvelopeId]);
    return fixture;
  });
}

function laneContext(actorType: ActorContext['actorType'], fixture: Fixture): ActorContext {
  return {
    actorType,
    organizationId: fixture.organizationId,
    contractorId: actorType === 'contractor' ? fixture.contractorId : null
  };
}

describe('transition guard batch B3 — enforced signature lifecycle', () => {
  it.each(guardActorTypes)('allows the legitimate %s-lane forward signature walk', async (actorType) => {
    const fixture = await arrangeB3Fixture(`positive-${actorType}-${suffix()}`);

    const statuses = await withDbContext(laneContext(actorType, fixture), async (db) => {
      await db.query(`update signature_envelope_recipients set status='invited' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.recipientId]);
      await db.query(`update signature_envelopes set status='sent' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.signatureEnvelopeId]);
      await db.query(`update signature_requests set status='sent' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.signatureRequestId]);
      await db.query(
        `update embedded_signing_sessions
            set status='completed',first_used_at=now(),evidence=evidence||${completionEvidence}
          where organization_id=$1 and id=$2`,
        [fixture.organizationId, fixture.embeddedSigningSessionId]
      );
      await db.query(`update signature_envelope_recipients set status='signed' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.recipientId]);
      await db.query(`update signature_envelopes set status='partially_signed' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.signatureEnvelopeId]);
      await db.query(`update signature_envelopes set status='completed' where organization_id=$1 and id=$2`, [fixture.organizationId, fixture.signatureEnvelopeId]);
      const row = await db.query<{ request_status: string; envelope_status: string; recipient_status: string; session_status: string }>(
        `select sr.status request_status,se.status envelope_status,ser.status recipient_status,ess.status session_status
           from signature_requests sr
           join signature_envelopes se on se.organization_id=sr.organization_id and se.id=$3
           join signature_envelope_recipients ser on ser.organization_id=sr.organization_id and ser.id=$4
           join embedded_signing_sessions ess on ess.organization_id=sr.organization_id and ess.id=$5
          where sr.organization_id=$1 and sr.id=$2`,
        [fixture.organizationId, fixture.signatureRequestId, fixture.signatureEnvelopeId, fixture.recipientId, fixture.embeddedSigningSessionId]
      );
      return row.rows[0];
    });

    expect(statuses).toEqual({
      request_status: 'sent',
      envelope_status: 'completed',
      recipient_status: 'signed',
      session_status: 'completed'
    });
  });

  it.each(actorTypes)('refuses completed-envelope -> sent inversion at injection depth in the %s lane', async (actorType) => {
    const fixture = await arrangeTerminalB3Fixture(`terminal-envelope-${actorType}-${suffix()}`);
    const attempt = withDbContext(laneContext(actorType, fixture), async (db) => db.query(
      `update signature_envelopes set status='sent' where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.signatureEnvelopeId]
    ));

    if (actorType === 'management' || actorType === 'system') {
      await expect(attempt).rejects.toThrow(new RegExp(`status transition guard refusal: signature_envelopes\\.status completed -> sent is not registered for actor class ${actorType}`));
    } else {
      await expect(attempt).rejects.toThrow(/permission denied|row-level security/i);
    }
  });

  it.each(actorTypes)('refuses signed-recipient -> created inversion at injection depth in the %s lane', async (actorType) => {
    const fixture = await arrangeTerminalB3Fixture(`terminal-recipient-${actorType}-${suffix()}`);
    const attempt = withDbContext(laneContext(actorType, fixture), async (db) => db.query(
      `update signature_envelope_recipients set status='created' where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.recipientId]
    ));

    if (actorType === 'management' || actorType === 'system') {
      await expect(attempt).rejects.toThrow(new RegExp(`status transition guard refusal: signature_envelope_recipients\\.status signed -> created is not registered for actor class ${actorType}`));
    } else {
      await expect(attempt).rejects.toThrow(/permission denied|row-level security/i);
    }
  });

  it.each(guardActorTypes)('completed embedded-session inversion is rejected in the %s lane by terminal evidence control before any lifecycle reopening', async (actorType) => {
    const fixture = await arrangeTerminalB3Fixture(`terminal-session-${actorType}-${suffix()}`);
    await expect(withDbContext(laneContext(actorType, fixture), async (db) => db.query(
      `update embedded_signing_sessions set status='created' where organization_id=$1 and id=$2`,
      [fixture.organizationId, fixture.embeddedSigningSessionId]
    ))).rejects.toThrow(/completed embedded signing session evidence is immutable|status transition guard refusal/i);
  });
});

describe('transition guard batch B3 — evidence births and shadow posture', () => {
  it('allows byte-ratified approval, delivery, and webhook evidence births in their production actor lanes', async () => {
    const fixture = await arrangeB3Fixture(`evidence-${suffix()}`);

    await withDbContext(laneContext('management', fixture), async (db) => {
      await db.query(
        `insert into legal_document_approvals(organization_id,template_id,version_id,approval_type,status,decision_text,decided_at)
         values($1,$2,$3,'management','approved','synthetic B3 approval evidence',now())`,
        [fixture.organizationId, fixture.templateId, fixture.versionId]
      );
      await db.query(
        `insert into legal_document_delivery_records(organization_id,executed_legal_document_id,recipient_type,recipient_identifier,delivery_method,status,delivered_at,evidence)
         values($1,$2,'contractor','contractor_portal','synthetic_portal_record','delivered',now(),'{}'::jsonb)`,
        [fixture.organizationId, fixture.executedLegalDocumentId]
      );
    });

    await withDbContext(laneContext('system', fixture), async (db) => {
      await db.query(
        `insert into signature_webhook_processing_events(organization_id,signature_webhook_intake_id,event_type,status,details)
         values($1,$2,'verified_webhook_accepted','processed','{}'::jsonb)`,
        [fixture.organizationId, fixture.webhookIntakeId]
      );
    });
  });

  it('refuses the unregistered contract_instances execution inversion in every lane after the 0323 promotion', async () => {
    // Batch B3 originally shadow-measured this uncertain inversion because contract_instances
    // was a shadow-mode table. The 0323 adjudicated promotion byte-proved management birth
    // draft as the only production write and closed the world: the execution lifecycle is
    // unimplemented, so draft -> executed is a completely unregistered edge and enforcement
    // must refuse it rather than measure it. Registering it shadow would permit production
    // texture the bytes do not carry, so refusal is the correct strengthened posture.
    const fixture = await arrangeB3Fixture(`shadow-${suffix()}`);

    await expect(withDbContext(laneContext('management', fixture), async (db) => {
      await db.query(
        `update contract_instances set status='executed' where organization_id=$1 and id=$2`,
        [fixture.organizationId, fixture.contractInstanceId]
      );
    })).rejects.toThrow(/status transition guard refusal: contract_instances\.status draft -> executed is not registered for actor class management/);

    await systemDb(async (db) => {
      const unchanged = await db.query<{ status: string }>(
        `select status from contract_instances where organization_id=$1 and id=$2`,
        [fixture.organizationId, fixture.contractInstanceId]
      );
      expect(unchanged.rows[0]).toEqual({ status: 'draft' });
    });
  });

  it('catalog-pins exact B3 attachment modes, unconstrained-text skips, invoker posture, terminal closure, and actor discrimination', async () => {
    await systemDb(async (db) => {
      const posture = await db.query<{
        prosecdef: boolean;
        expected_missing: string;
        mode_mismatches: string;
        unconstrained_guard_rows: string;
        terminal_outgoing_edges: string;
        unauthorized_actor_edges: string;
        event_update_edges: string;
      }>(
        `with expected(table_name,enforcement_mode) as (values
           ('contract_instances','enforce'),('contract_package_assemblies','enforce'),
           ('legal_document_approvals','enforce'),('legal_document_delivery_records','enforce'),
           ('legal_document_exceptions','shadow'),('legal_deadlines','shadow'),
           ('legal_workflow_definitions','shadow'),('legal_workflow_versions','shadow'),
           ('legal_workflow_instances','shadow'),('legal_workflow_stage_instances','shadow'),
           ('embedded_signing_sessions','enforce'),('signature_requests','enforce'),
           ('signature_envelopes','enforce'),('signature_envelope_recipients','enforce'),
           ('signature_provider_configurations','shadow'),('signature_reconciliation_runs','enforce'),
           ('signature_webhook_processing_events','enforce')
         ), terminal(table_name,terminal_status) as (values
           ('embedded_signing_sessions','completed'),('embedded_signing_sessions','cancelled'),('embedded_signing_sessions','expired'),('embedded_signing_sessions','revoked'),
           ('signature_envelope_recipients','signed'),('signature_envelope_recipients','declined'),('signature_envelope_recipients','expired'),('signature_envelope_recipients','failed'),
           ('signature_envelopes','completed'),('signature_envelopes','declined'),('signature_envelopes','voided'),('signature_envelopes','expired'),('signature_envelopes','failed'),('signature_envelopes','cancelled'),
           ('signature_requests','completed'),('signature_requests','declined'),('signature_requests','voided'),('signature_requests','expired'),('signature_requests','failed'),('signature_requests','cancelled')
         )
         select p.prosecdef,
                (select count(*)::text from expected left join status_transition_guard_tables actual on actual.table_name=expected.table_name and actual.column_name='status' where actual.table_name is null) expected_missing,
                (select count(*)::text from expected join status_transition_guard_tables actual on actual.table_name=expected.table_name and actual.column_name='status' where actual.enforcement_mode<>expected.enforcement_mode or actual.attachment_validation_state<>'validated') mode_mismatches,
                (select count(*)::text from status_transition_guard_tables where table_name in ('legal_document_templates','legal_document_versions')) unconstrained_guard_rows,
                (select count(*)::text from status_transition_registry registry join terminal on terminal.table_name=registry.table_name and terminal.terminal_status=registry.from_status where registry.column_name='status') terminal_outgoing_edges,
                (select count(*)::text from status_transition_registry where column_name='status' and table_name in ('legal_document_approvals','legal_document_delivery_records','embedded_signing_sessions','signature_requests','signature_envelopes','signature_envelope_recipients','signature_webhook_processing_events') and actor_class in ('contractor','anonymous','any')) unauthorized_actor_edges,
                (select count(*)::text from status_transition_registry where column_name='status' and table_name in ('legal_document_approvals','legal_document_delivery_records','signature_webhook_processing_events') and from_status is not null) event_update_edges
           from pg_proc p join pg_namespace n on n.oid=p.pronamespace
          where n.nspname='public' and p.proname='enforce_status_transition' and oidvectortypes(p.proargtypes)=''`
      );
      expect(posture.rows[0]).toEqual({
        prosecdef: false,
        expected_missing: '0',
        mode_mismatches: '0',
        unconstrained_guard_rows: '0',
        terminal_outgoing_edges: '0',
        unauthorized_actor_edges: '0',
        event_update_edges: '0'
      });
    });
  });
});
