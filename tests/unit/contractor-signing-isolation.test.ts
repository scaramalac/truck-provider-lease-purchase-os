import '../load-env-helper';
import { randomUUID } from 'node:crypto';
import type { PoolClient } from 'pg';
import { describe, expect, it } from 'vitest';
import { systemDb, withDbContext } from '@/lib/db';
import { migrationFixtureDb } from '@/scripts/fixture-db';
import { createNonproductionSignatureEnvelope } from '@/lib/legal-workflow/signature-service';
import { beginContractorEmbeddedSigning, completeContractorEmbeddedSigning, declineContractorEmbeddedSigning, recordContractorElectronicConsent } from '@/lib/legal-workflow/contractor-signing';
import { sha256Hex } from '@/lib/legal-workflow/signature-provider';
import { firstOrganization } from './helpers';
import { createGeneratedSignatureFixtureInMigrationLane } from './legal-signature-fixture';

type ContractorContext = { organizationId: string; contractorId: string; userId: string; sessionTokenHash?: string };
type Db = Pick<PoolClient, 'query'>;

const triggerProtectedRegistryTables = [
  'ancillary_charge_correction_artifacts',
  'ancillary_charge_ledger_links',
  'approval_events',
  'audit_events',
  'contract_template_version_snapshots',
  'contractor_financing_election_artifacts',
  'contractor_lifecycle_events',
  'electronic_consent_records',
  'equipment_history_events',
  'escrow_daily_balances',
  'escrow_interest_postings',
  'escrow_transactions',
  'evidence_references',
  'executed_legal_documents',
  'financial_migration_evidence',
  'financial_scenario_events',
  'integration_ingestion_receipts',
  'legal_document_approvals',
  'legal_workflow_events',
  'performance_access_logs',
  'performance_metric_results',
  'performance_score_snapshots',
  'purchase_credit_accruals', 'purchase_credit_resolution_events', 'purchase_payment_events',
  'purchase_payment_method_elections',
  'settlement_floor_deferral_events', 'settlement_floor_deferral_dispute_events',
  'settlement_floor_deferrals',
  'settlement_negative_balances',
  'signature_events',
  'signature_package_intent_records',
  'transaction_related_party_matrix_artifacts',
  'workflow_events'
];

const legitimateContractorInsertTables = new Set(['audit_events', 'contractor_financing_election_artifacts', 'evidence_references', 'performance_access_logs', 'purchase_payment_method_elections']);
const transitionalLegacyTriggerProtectedTables = new Set(['ancillary_service_catalog']);
// 0324 byte census narrowed document_scan_events and the internal decision/
// governance evidence planes to management/system-only: no contractor production
// read or write path exists, so the grant inventory must assert contractor
// no_access rather than the superseded 0224 read-only ceiling. The tables remain
// in the trigger-protected catalog union.
const noAccessTriggerProtectedTables = new Set(['ancillary_service_charge_events', 'ancillary_service_financial_events', 'document_scan_events', 'governance_control_events', 'management_decision_events', 'purchase_payment_applications', 'settlement_tractor_payment_allocation_intents', 'signature_webhook_intake', 'signature_webhook_processing_events']);
const expectedTriggerProtectedTables = [
  ...triggerProtectedRegistryTables,
  ...transitionalLegacyTriggerProtectedTables,
  ...noAccessTriggerProtectedTables
].sort();
const signingProjectionTables = [
  'embedded_signing_sessions',
  'signature_envelope_recipients',
  'signature_envelopes',
  'signature_requests',
  'legal_document_delivery_records',
  'legal_required_document_instances',
  'signature_envelope_documents',
  'signature_fields',
  'legal_document_manifest_entries',
  'legal_workflow_instances',
  'legal_workflow_stage_instances',
  'legal_signatories'
];
const controlledSigningFunctions = [
  'public.legal_record_contractor_consent(text, text, boolean, boolean, boolean, boolean, text)',
  'public.legal_withdraw_contractor_consent(text, text, boolean, boolean, boolean, text)',
  'public.legal_begin_contractor_embedded_signing(uuid, text, boolean, boolean, boolean, text, integer)',
  'public.legal_complete_contractor_embedded_signing(uuid, text, boolean, boolean, boolean, text)',
  'public.legal_decline_contractor_embedded_signing(uuid, text)'
];

function contractorDb<T>(context: ContractorContext, fn: (db: Db) => Promise<T>) {
  return withDbContext({
    actorType: 'contractor',
    organizationId: context.organizationId,
    contractorId: context.contractorId,
    userId: context.userId,
    ...(context.sessionTokenHash !== undefined ? { sessionTokenHash: context.sessionTokenHash } : {})
  }, fn);
}

async function createContractorPortalUser(organizationId: string, contractorId: string) {
  return migrationFixtureDb(async (db) => {
    const user = await db.query<{ id: string }>(
      `insert into users(email,full_name,status) values($1,'Synthetic Contractor Portal User','active') returning id`,
      [`contractor-signing-${randomUUID()}@example.invalid`]
    );
    const id = user.rows[0]!.id;
    await db.query(`insert into organization_memberships(organization_id,user_id,membership_status) values($1,$2,'active')`, [organizationId, id]);
    await db.query(`insert into user_roles(organization_id,user_id,role_code,scope_type,scope_id) values($1,$2,'contractor','organization',$1)`, [organizationId, id]);
    await db.query(`insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values($1,$2,$3,'active')`, [organizationId, contractorId, id]);
    // wave-2B tranche-1e (0302): ceremonies bind organization and actor to the server-side
    // session, so genuine-path arrangement mints exactly what production always provides.
    await db.query(
      `insert into auth_sessions(user_id, session_token_hash, mfa_verified, expires_at, selected_organization_id)
       values ($1, $2, true, now() + interval '1 hour', $3)`,
      [id, `signing-session-${id}`, organizationId]
    );
    return id;
  });
}

async function createContractorEnvelopeFixture(organizationId: string, email = 'isolation-signer@example.invalid') {
  const fixture = await createGeneratedSignatureFixtureInMigrationLane(organizationId);
  const userId = await createContractorPortalUser(organizationId, fixture.contractor_id);
  const context = { organizationId, contractorId: fixture.contractor_id, userId, sessionTokenHash: `signing-session-${userId}` };
  await contractorDb(context, async (db) => recordContractorElectronicConsent(db, {
    consentDocumentVersion: 'synthetic-electronic-consent-v1',
    typedLegalName: 'Synthetic Contractor Signer',
    affirmativeConsent: true,
    affirmativeIntent: true,
    identityAssertion: true,
    ipAddress: '203.0.113.10',
    userAgent: 'contractor-signing-isolation-test'
  }));
  const envelope = await systemDb(async (db) => createNonproductionSignatureEnvelope(db, {
    organizationId,
    workflowInstanceId: fixture.workflow_instance_id,
    requestType: 'synthetic_preview',
    provider: 'synthetic',
    signingMode: 'embedded',
    documentInstanceIds: [fixture.required_document_instance_id],
    recipients: [{ key: 'contractor', role: 'contractor', fullName: 'Synthetic Contractor Signer', email, signingOrder: 1, authenticationLevel: 'enhanced' }],
    fields: [{ documentKey: fixture.required_document_instance_id, recipientKey: 'contractor', fieldType: 'signature', pageNumber: 1, xPosition: 72, yPosition: 72, width: 144, height: 36, required: true }]
  }));
  const recipient = await systemDb(async (db) => db.query<{ id: string }>(
    `select id from signature_envelope_recipients where organization_id=$1 and signature_envelope_id=$2 and recipient_role='contractor'`,
    [organizationId, envelope.signatureEnvelopeId]
  ));
  return {
    context,
    fixture,
    envelope,
    recipientId: recipient.rows[0]!.id,
    typedLegalName: 'Synthetic Contractor Signer'
  };
}

async function beginFixtureSession(fixture: Awaited<ReturnType<typeof createContractorEnvelopeFixture>>, userAgent = 'contractor-browser-test') {
  return contractorDb(fixture.context, async (db) => {
    const session = await beginContractorEmbeddedSigning(db, {
      signatureEnvelopeRecipientId: fixture.recipientId,
      typedLegalName: fixture.typedLegalName,
      affirmativePackageIntent: true,
      identityAssertion: true,
      ipAddress: '198.51.100.20',
      userAgent
    });
    const actor = await db.query<{ actor_type: string; session_actor_type: string }>(`select public.app_actor_type() actor_type, public.app_session_actor_type() session_actor_type`);
    return { session, actorType: actor.rows[0]!.actor_type, sessionActorType: actor.rows[0]!.session_actor_type };
  });
}

describe('contractor signing database write isolation', () => {
  it('aligns the real contractor role to reviewed evidence-table and controlled-function privileges', async () => {
    const context = { organizationId: randomUUID(), contractorId: randomUUID(), userId: randomUUID() };
    const result = await contractorDb(context, async (db) => {
      const tablePrivileges = await db.query<{
        role_name: string;
        table_name: string;
        can_select: boolean;
        can_insert: boolean;
        can_update: boolean;
        can_delete: boolean;
      }>(
        `select current_user role_name,t.table_name,
           has_table_privilege('public.'||t.table_name,'SELECT') can_select,
           has_table_privilege('public.'||t.table_name,'INSERT') can_insert,
           has_table_privilege('public.'||t.table_name,'UPDATE') can_update,
           has_table_privilege('public.'||t.table_name,'DELETE') can_delete
          from unnest($1::text[]) t(table_name)`,
        [expectedTriggerProtectedTables]
      );
      const projectionPrivileges = await db.query<{
        table_name: string;
        can_select: boolean;
        can_insert: boolean;
        can_update: boolean;
        can_delete: boolean;
      }>(
        `select t.table_name,
           has_table_privilege('public.'||t.table_name,'SELECT') can_select,
           has_table_privilege('public.'||t.table_name,'INSERT') can_insert,
           has_table_privilege('public.'||t.table_name,'UPDATE') can_update,
           has_table_privilege('public.'||t.table_name,'DELETE') can_delete
          from unnest($1::text[]) t(table_name)`,
        [signingProjectionTables]
      );
      const functionPrivileges = await db.query<{ function_identity: string; can_execute: boolean }>(
        `select f.function_identity,has_function_privilege(f.function_identity,'EXECUTE') can_execute
          from unnest($1::text[]) f(function_identity)`,
        [controlledSigningFunctions]
      );
      const alignPrivilege = await db.query<{ can_execute: boolean }>(
        `select has_function_privilege('public.align_runtime_privileges(text)','EXECUTE') can_execute`
      );
      return { tablePrivileges: tablePrivileges.rows, projectionPrivileges: projectionPrivileges.rows, functionPrivileges: functionPrivileges.rows, alignCanExecute: alignPrivilege.rows[0]!.can_execute };
    });

    const contractorRole = await systemDb(async (db) => db.query<{ role_name: string }>(
      `select role_name from runtime_actor_role_policy where actor_class='contractor' and lane='request_runtime' and enabled limit 1`
    ));
    expect(result.tablePrivileges).toHaveLength(expectedTriggerProtectedTables.length);
    expect(result.tablePrivileges.every((row) => row.role_name === contractorRole.rows[0]!.role_name)).toBe(true);
    for (const row of result.tablePrivileges) {
      if (noAccessTriggerProtectedTables.has(row.table_name)) {
        expect(row.can_select, `${row.table_name} select`).toBe(false);
        expect(row.can_insert, `${row.table_name} insert`).toBe(false);
        expect(row.can_update, `${row.table_name} update`).toBe(false);
        expect(row.can_delete, `${row.table_name} delete`).toBe(false);
      } else if (transitionalLegacyTriggerProtectedTables.has(row.table_name)) {
        expect(row.can_select, `${row.table_name} select`).toBe(true);
        expect(row.can_insert, `${row.table_name} transitional legacy insert`).toBe(true);
        expect(row.can_update, `${row.table_name} transitional legacy update`).toBe(true);
        expect(row.can_delete, `${row.table_name} transitional legacy delete`).toBe(true);
      } else {
        expect(row.can_select, `${row.table_name} select`).toBe(true);
        expect(row.can_insert, `${row.table_name} insert`).toBe(legitimateContractorInsertTables.has(row.table_name));
        expect(row.can_update, `${row.table_name} update`).toBe(false);
        expect(row.can_delete, `${row.table_name} delete`).toBe(false);
      }
    }
    expect(result.projectionPrivileges).toHaveLength(signingProjectionTables.length);
    for (const row of result.projectionPrivileges) {
      expect(row.can_select, `${row.table_name} projection select`).toBe(true);
      expect(row.can_insert, `${row.table_name} projection insert`).toBe(false);
      expect(row.can_update, `${row.table_name} projection update`).toBe(false);
      expect(row.can_delete, `${row.table_name} projection delete`).toBe(false);
    }
    expect(result.functionPrivileges).toEqual(controlledSigningFunctions.map((function_identity) => ({ function_identity, can_execute: true })));
    expect(result.alignCanExecute).toBe(false);

    const registry = await systemDb(async (db) => db.query<{
      function_identity: string;
      allow_management_execute: boolean;
      allow_contractor_execute: boolean;
      allow_system_execute: boolean;
      allow_anonymous_execute: boolean;
    }>(
      `select function_identity,allow_management_execute,allow_contractor_execute,allow_system_execute,allow_anonymous_execute
         from runtime_security_definer_function_policy
        where function_identity = any($1::text[])`,
      [controlledSigningFunctions]
    ));
    expect(registry.rows).toHaveLength(controlledSigningFunctions.length);
    for (const row of registry.rows) {
      expect(row).toMatchObject({
        allow_management_execute: false,
        allow_contractor_execute: true,
        allow_system_execute: false,
        allow_anonymous_execute: false
      });
    }

    const triggerProtected = await systemDb(async (db) => db.query<{ table_name: string }>(
      `select distinct c.relname table_name
         from pg_trigger t
         join pg_class c on c.oid=t.tgrelid
         join pg_namespace n on n.oid=c.relnamespace
         join pg_proc p on p.oid=t.tgfoid
         join runtime_table_privilege_policy rtp on rtp.table_name=c.relname and rtp.actor_class='contractor'
        where not t.tgisinternal
          and n.nspname='public'
          and (p.proname='prevent_update_delete' or p.proname ~ '^protect_.*(immutability|delete)$')
        order by c.relname`
    ));
    expect(triggerProtected.rows.map((row) => row.table_name)).toEqual(expectedTriggerProtectedTables);
  });

  it('denies anonymous insert, update, and delete privileges on governed evidence and signing tables', async () => {
    const rows = await withDbContext({ actorType: 'anonymous', organizationId: randomUUID() }, async (db) => (await db.query<{
      table_name: string;
      can_insert: boolean;
      can_update: boolean;
      can_delete: boolean;
    }>(
      `select t.table_name,
         has_table_privilege('public.'||t.table_name,'INSERT') can_insert,
         has_table_privilege('public.'||t.table_name,'UPDATE') can_update,
         has_table_privilege('public.'||t.table_name,'DELETE') can_delete
        from unnest($1::text[]) t(table_name)`,
      [[...triggerProtectedRegistryTables, ...signingProjectionTables]]
    )).rows);
    expect(rows).toHaveLength(triggerProtectedRegistryTables.length + signingProjectionTables.length);
    for (const row of rows) {
      expect(row.can_insert, `${row.table_name} anonymous insert`).toBe(false);
      expect(row.can_update, `${row.table_name} anonymous update`).toBe(false);
      expect(row.can_delete, `${row.table_name} anonymous delete`).toBe(false);
    }
  });

  it('denies direct contractor inserts into unrelated financial and legal evidence tables', async () => {
    const context = { organizationId: randomUUID(), contractorId: randomUUID(), userId: randomUUID() };
    const deniedTables = [
      'ancillary_charge_correction_artifacts',
      'escrow_transactions',
      'purchase_credit_accruals', 'purchase_credit_resolution_events', 'purchase_payment_events',
      'settlement_floor_deferral_events',
      'settlement_floor_deferrals',
      'legal_document_approvals',
      'workflow_events',
      'document_scan_events',
      'signature_events'
    ];
    for (const tableName of deniedTables) {
      await expect(contractorDb(context, async (db) => db.query(
        `insert into ${tableName} select * from ${tableName} limit 0`
      )), `${tableName} direct insert`).rejects.toThrow(/permission denied/i);
    }
    for (const tableName of legitimateContractorInsertTables) {
      const columnProbe = tableName === 'purchase_payment_method_elections'
        ? `insert into ${tableName}(organization_id,purchase_schedule_id,contractor_id,election_event_type,effective_date,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,affirmative_election,created_by) select organization_id,purchase_schedule_id,contractor_id,election_event_type,effective_date,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,affirmative_election,created_by from ${tableName} limit 0`
        : `insert into ${tableName} select * from ${tableName} limit 0`;
      await expect(contractorDb(context, async (db) => db.query(
        columnProbe
      )), `${tableName} compatibility insert`).resolves.toMatchObject({ rowCount: 0 });
    }
  });

  it('completes a contractor signing package through contractor-scoped controlled functions and freezes completion evidence', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createContractorEnvelopeFixture(organizationId);
    const begun = await beginFixtureSession(fixture);
    expect(begun.actorType).toBe('contractor');
    expect(begun.sessionActorType).toBe('contractor');
    expect(begun.session.syntheticPath).toBe(`/portal/agreements/sign/${begun.session.embeddedSigningSessionId}`);
    await expect(systemDb(async (db) => db.query(
      `update embedded_signing_sessions set provider_session_identifier=$3 where organization_id=$1 and id=$2`,
      [organizationId, begun.session.embeddedSigningSessionId, `rebound-${randomUUID()}`]
    ))).rejects.toThrow(/identity cannot be rebound/i);

    const completion = await contractorDb(fixture.context, async (db) => {
      const result = await completeContractorEmbeddedSigning(db, {
        embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
        typedLegalName: fixture.typedLegalName,
        affirmativeSignatureIntent: true,
        identityAssertion: true,
        ipAddress: '198.51.100.20',
        userAgent: 'contractor-browser-test'
      });
      const actor = await db.query<{ actor_type: string; session_actor_type: string }>(`select public.app_actor_type() actor_type, public.app_session_actor_type() session_actor_type`);
      return { ...result, actorType: actor.rows[0]!.actor_type, sessionActorType: actor.rows[0]!.session_actor_type };
    });
    expect(completion).toMatchObject({ completed: true, actorType: 'contractor', sessionActorType: 'contractor' });

    const state = await systemDb(async (db) => db.query<{
      envelope_status: string;
      recipient_status: string;
      session_status: string;
      evidence: Record<string, unknown>;
      executed_count: string;
      delivery_count: string;
      document_state: string;
      event_count: string;
    }>(
      `select se.status envelope_status,ser.status recipient_status,ess.status session_status,ess.evidence,
         (select count(*)::text from executed_legal_documents eld join signature_envelope_documents sed on sed.id=eld.signature_envelope_document_id and sed.organization_id=eld.organization_id where sed.signature_envelope_id=se.id) executed_count,
         (select count(*)::text from legal_document_delivery_records d join executed_legal_documents eld on eld.id=d.executed_legal_document_id and eld.organization_id=d.organization_id join signature_envelope_documents sed on sed.id=eld.signature_envelope_document_id and sed.organization_id=eld.organization_id where sed.signature_envelope_id=se.id) delivery_count,
         (select rdi.state from legal_required_document_instances rdi where rdi.organization_id=se.organization_id and rdi.id=$4) document_state,
         (select count(*)::text from legal_workflow_events lwe where lwe.organization_id=se.organization_id and lwe.workflow_instance_id=se.workflow_instance_id and lwe.event_type='synthetic_signature_package_completed') event_count
       from signature_envelopes se
       join signature_envelope_recipients ser on ser.signature_envelope_id=se.id and ser.organization_id=se.organization_id
       join embedded_signing_sessions ess on ess.signature_envelope_recipient_id=ser.id and ess.organization_id=ser.organization_id
       where se.organization_id=$1 and se.id=$2 and ess.id=$3`,
      [organizationId, fixture.envelope.signatureEnvelopeId, begun.session.embeddedSigningSessionId, fixture.fixture.required_document_instance_id]
    ));
    const row = state.rows[0]!;
    expect(row).toMatchObject({
      envelope_status: 'completed',
      recipient_status: 'signed',
      session_status: 'completed',
      executed_count: '1',
      delivery_count: '2',
      document_state: 'executed_copy_delivered',
      event_count: '1'
    });
    expect(JSON.stringify(row.evidence)).not.toContain('198.51.100.20');
    expect(JSON.stringify(row.evidence)).not.toContain('contractor-browser-test');
    expect((row.evidence.capture as { userAgentHash?: string }).userAgentHash).toBe(sha256Hex('contractor-browser-test'));

    await expect(systemDb(async (db) => db.query(
      `update embedded_signing_sessions set evidence=evidence||'{"correctedCapture":{"supplemental":true}}'::jsonb where organization_id=$1 and id=$2`,
      [organizationId, begun.session.embeddedSigningSessionId]
    ))).rejects.toThrow(/immutable/i);
    await expect(systemDb(async (db) => db.query(
      `delete from embedded_signing_sessions where organization_id=$1 and id=$2`,
      [organizationId, begun.session.embeddedSigningSessionId]
    ))).rejects.toThrow(/immutable/i);
    await expect(systemDb(async (db) => db.query(
      `insert into embedded_signing_sessions(organization_id,signature_envelope_id,signature_envelope_recipient_id,signatory_id,authenticated_user_id,contractor_id,provider_session_identifier,status,expires_at,evidence)
       select organization_id,signature_envelope_id,signature_envelope_recipient_id,signatory_id,authenticated_user_id,contractor_id,$3,status,expires_at,evidence
         from embedded_signing_sessions where organization_id=$1 and id=$2`,
      [organizationId, begun.session.embeddedSigningSessionId, `forged-completed-${Date.now()}`]
    ))).rejects.toThrow(/controlled completion transition/i);

    await expect(contractorDb(fixture.context, async (db) => db.query(
      `update signature_envelope_recipients set status='declined',updated_at=now() where organization_id=$1 and id=$2`,
      [organizationId, fixture.recipientId]
    ))).rejects.toThrow(/permission denied|cannot write signing tables directly/i);
    await expect(contractorDb(fixture.context, async (db) => db.query(
      `insert into signature_events(organization_id,signature_envelope_id,signature_envelope_recipient_id,provider,event_type,actor_type,payload_hash,occurred_at,synthetic)
       values($1,$2,$3,'synthetic','forged','contractor',repeat('a',64),now(),true)`,
      [organizationId, fixture.envelope.signatureEnvelopeId, fixture.recipientId]
    ))).rejects.toThrow(/row-level security|permission denied|cannot write signing tables directly/i);
  });

  it('rejects cross-contractor, cross-tenant, wrong-user, wrong-name, and noncontractor completion attempts without consuming the session', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createContractorEnvelopeFixture(organizationId, 'adversarial-signer@example.invalid');
    const otherContractor = await systemDb(async (db) => db.query<{ id: string }>(
      `select id from contractors where organization_id=$1 and id<>$2 order by created_at limit 1`,
      [organizationId, fixture.context.contractorId]
    ));
    expect(otherContractor.rows[0]).toBeTruthy();

    const otherUserId = await createContractorPortalUser(organizationId, otherContractor.rows[0]!.id);
    await expect(contractorDb({ ...fixture.context, contractorId: otherContractor.rows[0]!.id, userId: otherUserId, sessionTokenHash: `signing-session-${otherUserId}` }, async (db) => beginContractorEmbeddedSigning(db, {
      signatureEnvelopeRecipientId: fixture.recipientId,
      typedLegalName: fixture.typedLegalName,
      affirmativePackageIntent: true,
      identityAssertion: true
    }))).rejects.toThrow(/does not belong to this contractor/i);

    await expect(contractorDb({ ...fixture.context, organizationId: randomUUID() }, async (db) => beginContractorEmbeddedSigning(db, {
      signatureEnvelopeRecipientId: fixture.recipientId,
      typedLegalName: fixture.typedLegalName,
      affirmativePackageIntent: true,
      identityAssertion: true
    }))).rejects.toThrow(/signature recipient not found|not active for this contractor|does not match the session-bound organization|organization scope does not match/i);

    const begun = await beginFixtureSession(fixture);
    const otherSameContractorUserId = await createContractorPortalUser(organizationId, fixture.context.contractorId);
    await expect(contractorDb({ ...fixture.context, userId: otherSameContractorUserId, sessionTokenHash: `signing-session-${otherSameContractorUserId}` }, async (db) => completeContractorEmbeddedSigning(db, {
      embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
      typedLegalName: fixture.typedLegalName,
      affirmativeSignatureIntent: true,
      identityAssertion: true
    }))).rejects.toThrow(/authenticated user/i);

    await expect(contractorDb(fixture.context, async (db) => completeContractorEmbeddedSigning(db, {
      embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
      typedLegalName: 'Wrong Legal Name',
      affirmativeSignatureIntent: true,
      identityAssertion: true
    }))).rejects.toThrow(/does not match/i);

    await expect(withDbContext({ actorType: 'management', organizationId, userId: fixture.context.userId }, async (db) => completeContractorEmbeddedSigning(db, {
      embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
      typedLegalName: fixture.typedLegalName,
      affirmativeSignatureIntent: true,
      identityAssertion: true
    }))).rejects.toThrow(/permission denied|contractor database actor/i);

    const completion = await contractorDb(fixture.context, async (db) => completeContractorEmbeddedSigning(db, {
      embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
      typedLegalName: fixture.typedLegalName,
      affirmativeSignatureIntent: true,
      identityAssertion: true
    }));
    expect(completion.completed).toBe(true);
  });

  it('allows exactly one concurrent completion to win the envelope lock', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createContractorEnvelopeFixture(organizationId, 'concurrency-signer@example.invalid');
    const begun = await beginFixtureSession(fixture);
    const attempts = await Promise.allSettled([
      contractorDb(fixture.context, async (db) => completeContractorEmbeddedSigning(db, {
        embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
        typedLegalName: fixture.typedLegalName,
        affirmativeSignatureIntent: true,
        identityAssertion: true
      })),
      contractorDb(fixture.context, async (db) => completeContractorEmbeddedSigning(db, {
        embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
        typedLegalName: fixture.typedLegalName,
        affirmativeSignatureIntent: true,
        identityAssertion: true
      }))
    ]);
    expect(attempts.filter((attempt) => attempt.status === 'fulfilled')).toHaveLength(1);
    expect(attempts.filter((attempt) => attempt.status === 'rejected')).toHaveLength(1);
    const state = await systemDb(async (db) => db.query<{ session_status: string; recipient_status: string; envelope_status: string }>(
      `select ess.status session_status,ser.status recipient_status,se.status envelope_status
         from embedded_signing_sessions ess
         join signature_envelope_recipients ser on ser.id=ess.signature_envelope_recipient_id and ser.organization_id=ess.organization_id
         join signature_envelopes se on se.id=ess.signature_envelope_id and se.organization_id=ess.organization_id
        where ess.organization_id=$1 and ess.id=$2`,
      [organizationId, begun.session.embeddedSigningSessionId]
    ));
    expect(state.rows[0]).toMatchObject({ session_status: 'completed', recipient_status: 'signed', envelope_status: 'completed' });
  });

  it('declines only the owning contractor session and closes the synthetic package atomically', async () => {
    const organizationId = await firstOrganization();
    const fixture = await createContractorEnvelopeFixture(organizationId, 'decline-signer@example.invalid');
    const begun = await beginFixtureSession(fixture);
    const declined = await contractorDb(fixture.context, async (db) => declineContractorEmbeddedSigning(db, {
      embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
      declineReason: 'contractor declined synthetic package for validation'
    }));
    expect(declined).toEqual({ declined: true });

    const state = await systemDb(async (db) => db.query<{
      session_status: string;
      recipient_status: string;
      envelope_status: string;
      request_status: string;
      document_state: string;
      event_count: string;
    }>(
      `select ess.status session_status,ser.status recipient_status,se.status envelope_status,sr.status request_status,rdi.state document_state,
         (select count(*)::text from legal_workflow_events lwe where lwe.organization_id=se.organization_id and lwe.workflow_instance_id=se.workflow_instance_id and lwe.event_type='signature_envelope_declined') event_count
       from embedded_signing_sessions ess
       join signature_envelope_recipients ser on ser.id=ess.signature_envelope_recipient_id and ser.organization_id=ess.organization_id
       join signature_envelopes se on se.id=ess.signature_envelope_id and se.organization_id=ess.organization_id
       join signature_requests sr on sr.id=se.signature_request_id and sr.organization_id=se.organization_id
       join signature_envelope_documents sed on sed.signature_envelope_id=se.id and sed.organization_id=se.organization_id
       join legal_required_document_instances rdi on rdi.id=sed.required_document_instance_id and rdi.organization_id=sed.organization_id
       where ess.organization_id=$1 and ess.id=$2`,
      [organizationId, begun.session.embeddedSigningSessionId]
    ));
    expect(state.rows[0]).toMatchObject({
      session_status: 'cancelled',
      recipient_status: 'declined',
      envelope_status: 'declined',
      request_status: 'declined',
      document_state: 'declined',
      event_count: '1'
    });

    await expect(contractorDb(fixture.context, async (db) => completeContractorEmbeddedSigning(db, {
      embeddedSigningSessionId: begun.session.embeddedSigningSessionId,
      typedLegalName: fixture.typedLegalName,
      affirmativeSignatureIntent: true,
      identityAssertion: true
    }))).rejects.toThrow(/not active|terminal/i);
  });
});
