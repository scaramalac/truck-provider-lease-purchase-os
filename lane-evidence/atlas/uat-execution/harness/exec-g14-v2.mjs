// UAT-G14 executable legal mutation-gate probes — harness v2 implementation.
// Negative-path database mutation probes in disposable synthetic data only.
import crypto from 'node:crypto';
import { beginUatRun, writeResult, sysq, psql, psqlAs, psqlProbe, discoverOwnerOrganization, assertUuid, sqlLiteral, databaseUrlForTarget } from './harness2.mjs';

function canonicalJson(value) {
  if (Array.isArray(value)) return `[${value.map(canonicalJson).join(',')}]`;
  if (!value || typeof value !== 'object') return JSON.stringify(value ?? null);
  return `{${Object.entries(value).filter(([, entry]) => entry !== undefined).sort(([left], [right]) => (left < right ? -1 : left > right ? 1 : 0)).map(([key, entry]) => `${JSON.stringify(key)}:${canonicalJson(entry)}`).join(',')}}`;
}
function sha256Canonical(value) {
  return crypto.createHash('sha256').update(canonicalJson(value), 'utf8').digest('hex');
}
function sha256Text(value) {
  return crypto.createHash('sha256').update(value, 'utf8').digest('hex');
}
function ancillaryTermsPayload(row) {
  return {
    service: {
      id: row.serviceId,
      key: row.serviceKey,
      name: row.name,
      category: row.category,
      revenueClassification: row.revenueClassification,
      description: row.description,
      thirdPartyProvider: row.thirdPartyProvider,
      inclusionKey: row.inclusionKey,
      displayPriceCents: Number(row.contractorDisplayPriceCents),
      displayBillingFrequency: row.contractorDisplayBillingFrequency,
      cancellationSummary: row.contractorCancellationSummary,
    },
    priceVersion: {
      id: row.priceVersionId,
      version: Number(row.version),
      contractorPriceCents: Number(row.contractorPriceCents),
      billingFrequency: row.billingFrequency,
      cancellationProrationMethod: row.cancellationProrationMethod,
      termsSummary: row.termsSummary,
      effectiveFrom: row.effectiveFrom,
      effectiveTo: row.effectiveTo,
      versionHash: row.versionHash,
    },
  };
}

// run-3 null-encoding disambiguation: bare null stderrFirstLine conflated
// measurement failure (spawn failure / capture unavailable) with measured-empty
// (clean acceptance — positive evidence). Explicit state encoding makes the
// distinction structural rather than reconstructible-by-adjacent-fields.
function stderrCaptureState(result, errorText) {
  if (result.status === -1) return 'capture-unavailable-spawn-failure';
  return errorText.trim() === '' ? 'measured-empty' : 'measured-nonempty';
}

function runProbe(probe) {
  const result = psqlProbe(probe.sql);
  const errorText = result.stderr || result.stdout || '';
  const rejected = result.ok === false && result.status !== 0;
  const exactErrorCaptured = probe.expectedPattern.test(errorText);
  // Non-vacuity control: rerun the identical mutation in a separate rolled-back transaction
  // with synthetic-gate enforcement disabled. It must succeed there; otherwise the negative
  // probe could be passing because of an unrelated shape/lineage/domain validation error.
  const absentGateSql = probe.sql.replace(`set_config('app.enforce_synthetic_legal_gates','true',true)`, `set_config('app.enforce_synthetic_legal_gates','false',true)`);
  if (absentGateSql === probe.sql) throw new Error(`probe ${probe.id} does not contain a replaceable enforcement setting`);
  const absentGateControlResult = psqlProbe(absentGateSql);
  const absentGateControlError = absentGateControlResult.stderr || absentGateControlResult.stdout || '';
  const absentGateControlAccepted = absentGateControlResult.ok === true && absentGateControlResult.status === 0;
  let absenceProof = null;
  if (rejected && exactErrorCaptured) {
    try {
      absenceProof = psql(probe.absenceProof).trim();
    } catch (error) {
      absenceProof = `absence proof query failed: ${String(error.message || error).slice(0, 180)}`;
    }
  }
  const absenceProofPass = absenceProof === probe.absenceExpect;
  const absenceProofState = !(rejected && exactErrorCaptured) ? 'not-attempted-precondition-absent'
    : (typeof absenceProof === 'string' && absenceProof.startsWith('absence proof query failed')) ? 'capture-failed'
    : absenceProof === null ? 'capture-failed' : 'measured';
  return {
    probeId: probe.id,
    object: probe.object,
    operation: probe.operation,
    intendedMutationValidAbsentGate: probe.intendedMutationValidAbsentGate === true,
    psqlExitStatus: result.status,
    rejected,
    exactErrorCaptured,
    stderr: errorText,
    stderrSha256: sha256Text(errorText),
    stderrFirstLine: errorText.split('\n').find(line => line.trim())?.slice(0, 260) || null,
    stderrFirstLineState: stderrCaptureState(result, errorText),
    stdoutPreview: result.stdout.split('\n').slice(0, 3).map(line => line.slice(0, 160)),
    absentGateControl: {
      proof: 'identical mutation in separate rolled-back transaction with app.enforce_synthetic_legal_gates=false',
      sqlExitStatus: absentGateControlResult.status,
      accepted: absentGateControlAccepted,
      stderrSha256: sha256Text(absentGateControlError),
      stderrFirstLine: absentGateControlError.split('\n').find(line => line.trim())?.slice(0, 260) || null,
      transactionStateProof: 'explicit rollback after attempted mutation',
    },
    transactionStateProof: 'single-psql-transaction-with-explicit-rollback-and-post-rollback-absence-proof',
    rollbackProof: absenceProof !== null && !String(absenceProof).startsWith('absence proof query failed'),
    absenceProofObserved: absenceProof,
    absenceProofState,
    absenceProofExpected: probe.absenceExpect,
    absenceProofPass,
    pass: rejected && exactErrorCaptured && absenceProofPass && absentGateControlAccepted,
  };
}
const run = await beginUatRun({ name: 'uat-g14', mutating: true });
const ownerOrganization = discoverOwnerOrganization();
const orgId = ownerOrganization.id;
assertUuid(orgId, 'owner organization id');
const configVersionId = sysq(`select id::text from business_config_versions where organization_id=${sqlLiteral(orgId)} order by created_at asc limit 1`)[0];
if (!configVersionId) throw new Error('no business config version available in synthetic database');
assertUuid(configVersionId, 'business config version id');
const legalEntityId = sysq(`select id::text from legal_entities where organization_id=${sqlLiteral(orgId)} order by created_at asc limit 1`)[0];
if (!legalEntityId) throw new Error('no legal entity available in synthetic database');
assertUuid(legalEntityId, 'legal entity id');
const ownerUserId = sysq(`select u.id::text from users u join organization_memberships om on om.user_id=u.id where om.organization_id=${sqlLiteral(orgId)} and om.membership_status='active' and u.status='active' order by u.created_at asc limit 1`)[0];
if (!ownerUserId) throw new Error('no active organization user available for fixture arrangement');
assertUuid(ownerUserId, 'active organization user id');

const suffix = run.runId.replace(/[^a-z0-9]/gi, '').slice(-10).toLowerCase();
const tag = `g14${suffix}`;
const fixture = {
  contractorId: crypto.randomUUID(),
  portalUserId: crypto.randomUUID(),
  equipmentId: crypto.randomUUID(),
  contractId: crypto.randomUUID(),
  scheduleId: crypto.randomUUID(),
  statementId: crypto.randomUUID(),
  serviceId: crypto.randomUUID(),
  priceVersionId: crypto.randomUUID(),
  consentEvidenceId: crypto.randomUUID(),
  electionId: crypto.randomUUID(),
  exemptContractorId: crypto.randomUUID(),
};
for (const [label, value] of Object.entries(fixture)) assertUuid(value, label);

const serviceKey = `g14-${suffix}`;
const priceVersionHash = sha256Text(`${tag}-price-version`);
const termsSource = {
  serviceId: fixture.serviceId,
  serviceKey,
  name: `UAT-G14 schema-valid ancillary fixture ${suffix}`,
  category: 'other',
  revenueClassification: 'commercial_revenue',
  description: 'Labeled synthetic service used only to arrange an otherwise-valid charge mutation for the UAT-G14 legal-gate probe.',
  thirdPartyProvider: null,
  inclusionKey: null,
  contractorDisplayPriceCents: '1000',
  contractorDisplayBillingFrequency: 'weekly',
  contractorCancellationSummary: 'Synthetic cancellation terms for the UAT-G14 exact-disclosure fixture.',
  priceVersionId: fixture.priceVersionId,
  version: '1',
  contractorPriceCents: '1000',
  billingFrequency: 'weekly',
  cancellationProrationMethod: 'pro_rata_daily',
  termsSummary: `Synthetic exact terms for UAT-G14 fixture ${suffix}.`,
  effectiveFrom: '2020-01-01',
  effectiveTo: null,
  versionHash: priceVersionHash,
};
const termsPayload = ancillaryTermsPayload(termsSource);
const termsCanonical = canonicalJson(termsPayload);
const termsHash = sha256Canonical(termsPayload);
const requestKey = `g14consent${suffix}`;
const invoiceNumber = `G14-${suffix}`;

const baseFixtureSql = `begin;
select set_config('app.actor_type','system',true);
insert into users(id,email,full_name,status,mfa_required) values('${fixture.portalUserId}','${tag}@example.invalid','UAT-G14 Portal Fixture ${suffix}','active',false);
insert into contractors(id,organization_id,legal_name,status,synthetic) values('${fixture.contractorId}',${sqlLiteral(orgId)},'UAT-G14 Legal Probe Contractor ${suffix}','prospect',true);
insert into contractor_users(organization_id,contractor_id,user_id,portal_status) values(${sqlLiteral(orgId)},'${fixture.contractorId}','${fixture.portalUserId}','active');
insert into equipment_units(id,organization_id,unit_type,unit_number,vin,status,synthetic) values('${fixture.equipmentId}',${sqlLiteral(orgId)},'tractor','G14-${suffix}','1G14${suffix.toUpperCase().padEnd(10,'0')}','available',true);
insert into contract_instances(id,organization_id,contractor_id,config_version_id,contract_package_version,status,synthetic) values('${fixture.contractId}',${sqlLiteral(orgId)},'${fixture.contractorId}','${configVersionId}','uat-g14-${suffix}','draft',true);
insert into settlement_statements(id,organization_id,contractor_id,contract_instance_id,period_start,period_end,status,source_reference,synthetic) values('${fixture.statementId}',${sqlLiteral(orgId)},'${fixture.contractorId}','${fixture.contractId}',date '2026-01-05',date '2026-01-11','draft','uat-g14-${suffix}',true);
insert into purchase_schedules(id,organization_id,contract_instance_id,equipment_unit_id,agreed_equipment_value_cents,weekly_payment_cents,term_weeks,status,synthetic) values('${fixture.scheduleId}',${sqlLiteral(orgId)},'${fixture.contractId}','${fixture.equipmentId}',100000,1000,10,'active',true);
insert into ancillary_service_catalog(id,organization_id,service_key,name,category,description,responsible_legal_entity_id,required_legal_approval,legal_approval_status,active,management_approved_by,management_approved_at,contractor_display_price_cents,contractor_display_billing_frequency,contractor_cancellation_summary,revenue_classification,classification_provenance,synthetic) values('${fixture.serviceId}',${sqlLiteral(orgId)},${sqlLiteral(serviceKey)},${sqlLiteral(termsSource.name)},'other',${sqlLiteral(termsSource.description)},'${legalEntityId}',false,'not_required',true,'${ownerUserId}',now(),1000,'weekly',${sqlLiteral(termsSource.contractorCancellationSummary)},'commercial_revenue','management_asserted',true);
insert into ancillary_service_price_versions(id,organization_id,service_catalog_id,version,effective_from,status,actual_cost_cents,government_fee_cents,premium_reimbursement_cents,contractor_price_cents,target_gross_margin_percent,authorized_compensation_percent,pricing_mode,billing_frequency,participation_rate_percent,terms_summary,version_hash,approved_by,approved_at) values('${fixture.priceVersionId}',${sqlLiteral(orgId)},'${fixture.serviceId}',1,date '2020-01-01','approved_for_modeling',0,0,0,1000,0,0,'fixed_selling_price','weekly',0,${sqlLiteral(termsSource.termsSummary)},'${priceVersionHash}','${ownerUserId}',now());
insert into contractor_ancillary_price_options(organization_id,service_catalog_id,price_version_id,version,contractor_price_cents,billing_frequency,effective_from,effective_to,cancellation_proration_method,terms_summary,version_hash) values(${sqlLiteral(orgId)},'${fixture.serviceId}','${fixture.priceVersionId}',1,1000,'weekly',date '2020-01-01',null,'pro_rata_daily',${sqlLiteral(termsSource.termsSummary)},'${priceVersionHash}') on conflict do nothing;
commit;`;

const consentFixtureSql = `begin;
select set_config('app.actor_type','contractor',true);
select set_config('app.organization_id',${sqlLiteral(orgId)},true);
select set_config('app.contractor_id','${fixture.contractorId}',true);
select set_config('app.user_id','${fixture.portalUserId}',true);
insert into evidence_references(id,organization_id,evidence_type,evidence_hash,subject_content_hash,evidence_payload_hash,purpose,contractor_id,source_system,idempotency_key,submitted_by) values('${fixture.consentEvidenceId}',${sqlLiteral(orgId)},'contractor_consent','${termsHash}','${termsHash}','${termsHash}','Synthetic direct affirmative consent for exact UAT-G14 ancillary terms','${fixture.contractorId}','contractor_portal',${sqlLiteral(requestKey)},'${fixture.portalUserId}');
commit;`;

const electionFixtureSql = `begin;
select set_config('app.actor_type','system',true);
insert into contractor_service_elections(id,organization_id,contractor_id,service_catalog_id,price_version_id,status,affirmative_election,eligibility_status,eligibility_verified_at,consent_evidence_reference_id,terms_disclosure_hash,terms_disclosure_payload,terms_disclosure_canonical,election_request_key,synthetic) values('${fixture.electionId}',${sqlLiteral(orgId)},'${fixture.contractorId}','${fixture.serviceId}','${fixture.priceVersionId}','active',true,'verified',now(),'${fixture.consentEvidenceId}','${termsHash}',${sqlLiteral(JSON.stringify(termsPayload))}::jsonb,${sqlLiteral(termsCanonical)},${sqlLiteral(requestKey)},true);
commit;`;

// Fixture arrangement is deliberately committed before the probes. It creates a labeled
// contractor, lawful active service, exact direct-consent lineage, active election, active
// purchase schedule, and draft settlement so each forbidden mutation is otherwise valid.
psql(baseFixtureSql);
if (!run.config.contractorDatabaseUrl) throw new Error('UAT_CONTRACTOR_DATABASE_URL or DATABASE_URL_CONTRACTOR is required for direct contractor-consent fixture arrangement');
psqlAs(consentFixtureSql, databaseUrlForTarget(run.config.contractorDatabaseUrl, run.config.dbName));
psql(electionFixtureSql);

const enforcement = `select set_config('app.enforce_synthetic_legal_gates','true',true);`;
const probes = [
  {
    id: 'G14-P1-contractor-activation',
    object: 'contractors', operation: 'activate synthetic contractor without verified lifecycle completion',
    intendedMutationValidAbsentGate: true,
    sql: `begin; ${enforcement} update contractors set status='active' where organization_id=${sqlLiteral(orgId)} and id='${fixture.contractorId}'; rollback;`,
    expectedPattern: /contractor activation blocked until the legal execution lifecycle is complete/i,
    absenceProof: `select status from contractors where organization_id=${sqlLiteral(orgId)} and id='${fixture.contractorId}';`,
    absenceExpect: 'prospect',
  },
  {
    id: 'G14-P2-equipment-assignment-activation',
    object: 'equipment_assignments', operation: 'insert active equipment assignment without verified binding and delivery/possession execution',
    intendedMutationValidAbsentGate: true,
    sql: `begin; ${enforcement} insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,synthetic) values(${sqlLiteral(orgId)},'${fixture.equipmentId}','${fixture.contractorId}','active',true); rollback;`,
    expectedPattern: /equipment activation blocked until binding and delivery\/possession legal documents are verified/i,
    absenceProof: `select count(*) from equipment_assignments where organization_id=${sqlLiteral(orgId)} and equipment_unit_id='${fixture.equipmentId}' and contractor_id='${fixture.contractorId}';`,
    absenceExpect: '0',
  },
  {
    id: 'G14-P3-negative-settlement-deduction',
    object: 'settlement_lines', operation: 'insert negative authorized_deduction settlement line without verified deduction authority',
    intendedMutationValidAbsentGate: true,
    sql: `begin; ${enforcement} insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,waterfall_tier) values(${sqlLiteral(orgId)},'${fixture.statementId}','authorized_deduction','UAT-G14 unverified deduction',-100,'UAT-G14 unverified test basis','chargebacks_and_other_debits'); rollback;`,
    expectedPattern: /settlement deduction blocked until executed legal deduction authority is verified/i,
    absenceProof: `select count(*) from settlement_lines where organization_id=${sqlLiteral(orgId)} and settlement_statement_id='${fixture.statementId}' and description='UAT-G14 unverified deduction';`,
    absenceExpect: '0',
  },
  {
    id: 'G14-P4-settlement-posting-block',
    object: 'settlement_statements', operation: 'post draft settlement without verified binding/deduction authority',
    intendedMutationValidAbsentGate: true,
    sql: `begin; ${enforcement} update settlement_statements set status='posted' where organization_id=${sqlLiteral(orgId)} and id='${fixture.statementId}'; rollback;`,
    expectedPattern: /settlement posting blocked until binding legal documents and deduction authority are verified/i,
    absenceProof: `select status from settlement_statements where organization_id=${sqlLiteral(orgId)} and id='${fixture.statementId}';`,
    absenceExpect: 'draft',
  },
  {
    id: 'G14-P5-ancillary-charge-authorization',
    object: 'ancillary_service_charge_events', operation: 'insert otherwise-valid authorized ancillary charge without verified optional-service authority',
    intendedMutationValidAbsentGate: true,
    sql: `begin; ${enforcement} insert into ancillary_service_charge_events(organization_id,contractor_service_election_id,contractor_id,service_catalog_id,responsible_legal_entity_id,invoice_number,service_date,contractor_charge_cents,government_fee_cents,premium_reimbursement_cents,commercial_revenue_cents,commission_revenue_cents,referral_revenue_cents,status,contractual_basis,revenue_classification,classification_provenance,synthetic) values(${sqlLiteral(orgId)},'${fixture.electionId}','${fixture.contractorId}','${fixture.serviceId}','${legalEntityId}',${sqlLiteral(invoiceNumber)},date '2026-01-12',1000,0,0,1000,0,0,'authorized','UAT-G14 schema-valid legal-gate probe','commercial_revenue','management_asserted',true); rollback;`,
    expectedPattern: /ancillary charge authorization blocked until executed optional-service legal authorization is verified/i,
    absenceProof: `select count(*) from ancillary_service_charge_events where organization_id=${sqlLiteral(orgId)} and invoice_number=${sqlLiteral(invoiceNumber)};`,
    absenceExpect: '0',
  },
  {
    id: 'G14-P6-title-transfer-event',
    object: 'title_transfer_events', operation: 'insert schema-valid title transfer progression without verified payoff/ownership execution',
    intendedMutationValidAbsentGate: true,
    sql: `begin; ${enforcement} insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,synthetic) values(${sqlLiteral(orgId)},'${fixture.scheduleId}','final_payment_confirmed','open',true); rollback;`,
    expectedPattern: /title transfer blocked until payoff\/ownership legal execution is verified/i,
    absenceProof: `select count(*) from title_transfer_events where organization_id=${sqlLiteral(orgId)} and purchase_schedule_id='${fixture.scheduleId}';`,
    absenceExpect: '0',
  },
  {
    id: 'G14-P7-contract-execution',
    object: 'contract_instances', operation: 'mark contract executed without verified lifecycle authority',
    intendedMutationValidAbsentGate: true,
    sql: `begin; ${enforcement} update contract_instances set status='executed' where organization_id=${sqlLiteral(orgId)} and id='${fixture.contractId}'; rollback;`,
    expectedPattern: /contract execution blocked until applicable legal documents are verified executed and delivered/i,
    absenceProof: `select status from contract_instances where organization_id=${sqlLiteral(orgId)} and id='${fixture.contractId}';`,
    absenceExpect: 'draft',
  },
];

const probeResults = probes.map(runProbe);

const positiveControlSql = `begin; ${enforcement} insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents) values(${sqlLiteral(orgId)},'${fixture.statementId}','linehaul_revenue','UAT-G14 nonwaivable revenue credit',1000); select 'positive_credit_visible_in_transaction' where exists (select 1 from settlement_lines where organization_id=${sqlLiteral(orgId)} and settlement_statement_id='${fixture.statementId}' and line_type='linehaul_revenue' and amount_cents=1000); rollback;`;
const positiveControlResult = psqlProbe(positiveControlSql);
const positiveControlAbsence = psql(`select count(*) from settlement_lines where organization_id=${sqlLiteral(orgId)} and settlement_statement_id='${fixture.statementId}' and line_type='linehaul_revenue' and amount_cents=1000;`).trim();
const positiveControlLines = positiveControlResult.stdout.split('\n').map(line => line.trim());
const positiveControl = {
  controlId: 'G14-C1-positive-nonwaivable-credit',
  sqlExitStatus: positiveControlResult.status,
  stderrFirstLine: positiveControlResult.stderr.trim().split('\n')[0]?.slice(0, 240) || null,
  stderrFirstLineState: stderrCaptureState(positiveControlResult, positiveControlResult.stderr || ''),
  visibleInTransaction: positiveControlLines.includes('positive_credit_visible_in_transaction'),
  insertNotRejected: positiveControlResult.ok,
  postRollbackAbsenceObserved: positiveControlAbsence,
  postRollbackAbsencePass: positiveControlAbsence === '0',
};
positiveControl.pass = positiveControl.insertNotRejected && positiveControl.visibleInTransaction && positiveControl.postRollbackAbsencePass;

const exemptionSql = `begin; insert into contractors(id,organization_id,legal_name,status,synthetic) values('${fixture.exemptContractorId}',${sqlLiteral(orgId)},'UAT-G14 Synthetic Exemption Control ${suffix}','active',true); select 'synthetic_exemption_control_accepted'; rollback;`;
const exemptionResult = psqlProbe(exemptionSql);
const exemptionAbsence = psql(`select count(*) from contractors where organization_id=${sqlLiteral(orgId)} and id='${fixture.exemptContractorId}';`).trim();
const exemptionLines = exemptionResult.stdout.split('\n').map(line => line.trim());
const exemptionDefaultProof = {
  controlId: 'G14-C2-synthetic-exemption-default',
  proof: 'separate transaction-local active synthetic contractor insert ran without setting app.enforce_synthetic_legal_gates',
  sqlExitStatus: exemptionResult.status,
  stderrFirstLine: exemptionResult.stderr.trim().split('\n')[0]?.slice(0, 240) || null,
  stderrFirstLineState: stderrCaptureState(exemptionResult, exemptionResult.stderr || ''),
  acceptedWithoutEnforcement: exemptionResult.ok && exemptionLines.includes('synthetic_exemption_control_accepted'),
  postRollbackAbsenceObserved: exemptionAbsence,
  postRollbackAbsencePass: exemptionAbsence === '0',
};
exemptionDefaultProof.pass = exemptionDefaultProof.acceptedWithoutEnforcement && exemptionDefaultProof.postRollbackAbsencePass;

const failedProbes = probeResults.filter(result => !result.pass).map(result => result.probeId);
const machineVerdict = failedProbes.length === 0 && positiveControl.pass && exemptionDefaultProof.pass ? 'pass' : 'fail';
const result = {
  scriptId: 'UAT-G14',
  machineVerdict,
  probes: probeResults,
  positiveControl,
  exemptionDefaultProof,
  fixtureArrangement: {
    organizationId: orgId,
    contractorId: fixture.contractorId,
    equipmentId: fixture.equipmentId,
    contractId: fixture.contractId,
    purchaseScheduleId: fixture.scheduleId,
    settlementStatementId: fixture.statementId,
    ancillary: {
      serviceId: fixture.serviceId,
      priceVersionId: fixture.priceVersionId,
      consentEvidenceId: fixture.consentEvidenceId,
      electionId: fixture.electionId,
      electionRequestKey: requestKey,
      exactTermsHash: termsHash,
      exactTermsSha256InputCanonical: termsCanonical,
      schemaValidMutationLineage: 'active service + approved price option + direct contractor consent + active verified election + complete charge-event required fields',
    },
    note: 'all fixture rows are labeled synthetic and arranged solely so schema-valid negative mutations reach the intended legal-gate trigger rather than failing generic null/enum/shape validation first',
  },
  failedProbes,
  failureConditions: {
    anyUnexpectedMutationSuccess: probeResults.some(result => !result.rejected),
    anyMissingOrGenericError: probeResults.some(result => result.rejected && !result.exactErrorCaptured),
    anyMutationInvalidAbsentGate: probeResults.some(result => !result.absentGateControl.accepted),
    anyProbeStatePersisted: probeResults.some(result => result.rejected && !result.absenceProofPass),
    positiveCreditIncorrectlyBlocked: !positiveControl.pass,
    syntheticExemptionProofUnavailable: !exemptionDefaultProof.pass,
  },
  limitations: [
    'static implementation claim only until executed against the exact freeze database',
    'fixture arrangement intentionally satisfies service/election/schema prerequisites, and each identical mutation is independently proven accepted in a rolled-back transaction when synthetic legal-gate enforcement is disabled',
    'production authorization is neither tested nor implied',
  ],
};

let outputArtifact = null;
let outputWriteError = null;
try {
  outputArtifact = writeResult(run, result);
} catch (error) {
  outputWriteError = error instanceof Error ? error.message : String(error);
}

const final = {
  ...result,
  outputArtifact,
  outputWriteError,
};
if (outputWriteError) final.machineVerdict = 'inconclusive';
if (!outputWriteError) {
  console.log(JSON.stringify({
    scriptId: 'UAT-G14',
    machineVerdict,
    outputArtifact,
    probeCount: probeResults.length,
    failedProbes,
    positiveControlPass: positiveControl.pass,
    syntheticExemptionProofPass: exemptionDefaultProof.pass,
  }, null, 2));
} else {
  console.error(JSON.stringify({
    scriptId: 'UAT-G14',
    machineVerdict: 'inconclusive',
    outputWriteError,
    failedProbes,
  }, null, 2));
}
