// UAT-G14: database-enforced consequential mutation gates - harness2 canonical executable driver.
// Transaction-local SQL probes: each mutation is attempted inside its own transaction with
// app.enforce_synthetic_legal_gates=true and rolled back. A probe that unexpectedly SUCCEEDS
// is a failure even though rolled back. Covers every mutation class of
// tests/unit/legal-execution-gates.test.ts plus the ancillary/title/contract classes of
// docs/phase11-execution-gate-uat-scripts.md UAT-G14, and the positive nonwaivable-credit control.
import { sysq, psql, psqlProbe, beginUatRun, writeResult, discoverOwnerOrganization, assertUuid, sqlLiteral } from './harness2.mjs';

const run = await beginUatRun({ name: 'uat-g14', mutating: true });
const out = { started: new Date().toISOString() };

const org = discoverOwnerOrganization();
const orgId = org.id;
assertUuid(orgId, 'orgId');
out.organizationId = orgId;

// ---- labeled fixture arrangement: dedicated synthetic contractor/equipment/statement.
// These rows persist in the disposable database; every PROBE below is transaction-local and
// rolls back. Fixture arrangement is not application behavior and is labeled as such.
const tag = run.runId.replace(/[^a-z0-9]/g, '').slice(-10);
out.fixtureArrangement = 'dedicated synthetic prospect contractor + equipment unit + draft settlement statement inserted as committed fixture rows; all enforcement probes are transaction-local and rolled back';
psql(`begin; select set_config('app.actor_type','system',true); insert into contractors(organization_id,legal_name,status,synthetic) values(${sqlLiteral(orgId)},'G14 Probe Contractor ${tag}','prospect',true); commit;`);
const contractorId = (sysq(`select id::text from contractors where legal_name='G14 Probe Contractor ${tag}' limit 1;`)[0] || '').trim();
assertUuid(contractorId, 'fixture contractorId');
psql(`begin; select set_config('app.actor_type','system',true); insert into equipment_units(organization_id,unit_type,unit_number,status,synthetic) values(${sqlLiteral(orgId)},'tractor','G14-${tag}','available',true); insert into settlement_statements(organization_id,contractor_id,period_start,period_end,status,source_reference,synthetic) values(${sqlLiteral(orgId)},'${contractorId}',date '2026-12-01',date '2026-12-07','draft','g14-${tag}',true); commit;`);
const equipmentId = (sysq(`select id::text from equipment_units where unit_number='G14-${tag}' limit 1;`)[0] || '').trim();
const statementId = (sysq(`select id::text from settlement_statements where source_reference='g14-${tag}' limit 1;`)[0] || '').trim();
assertUuid(equipmentId, 'fixture equipmentId');
assertUuid(statementId, 'fixture statementId');
out.fixture = { contractorId, equipmentId, statementId };

// schema-truth probe prerequisites: real seed objects so probes reach the LEGAL gate rather than
// dying on foreign-key/service-presence prechecks (which would be generic errors, not legal evidence)
const seedSchedule = (sysq(`select id::text from purchase_schedules where organization_id=${sqlLiteral(orgId)} limit 1;`)[0] || '').trim();
out.seedPurchaseScheduleDiscovered = /^[0-9a-f-]{36}$/.test(seedSchedule) ? seedSchedule : null;
const activeService = (sysq(`select id::text from ancillary_service_catalog where organization_id=${sqlLiteral(orgId)} and active is true limit 1;`)[0] || '').trim();
out.seedActiveServiceDiscovered = /^[0-9a-f-]{36}$/.test(activeService) ? activeService : null;
const draftContract = (sysq(`select id::text from contract_instances where organization_id=${sqlLiteral(orgId)} and status not in ('executed','superseded','archived') limit 1;`)[0] || '').trim();
out.seedDraftContractDiscovered = /^[0-9a-f-]{36}$/.test(draftContract) ? draftContract : null;

// ---- probe definitions: mutation classes of the unit test + UAT-G14 table.
const probes = [
  {
    id: 'G14-P1-contractor-activation',
    object: 'contractors', operation: 'update status active',
    sql: `update contractors set status='active' where organization_id=${sqlLiteral(orgId)} and id='${contractorId}';`,
    expectedPattern: /legal execution lifecycle/i,
    absenceProof: `select count(*) from contractors where id='${contractorId}' and status='active';`,
    absenceExpect: '0',
  },
  {
    id: 'G14-P2-equipment-assignment-activation',
    object: 'equipment_assignments', operation: 'insert active assignment',
    sql: `insert into equipment_assignments(organization_id,equipment_unit_id,contractor_id,status,synthetic) values(${sqlLiteral(orgId)},'${equipmentId}','${contractorId}','active',true);`,
    expectedPattern: /equipment activation blocked/i,
    absenceProof: `select count(*) from equipment_assignments where equipment_unit_id='${equipmentId}' and contractor_id='${contractorId}' and status='active';`,
    absenceExpect: '0',
  },
  {
    id: 'G14-P3-negative-deduction-line',
    object: 'settlement_lines', operation: 'insert negative authorized_deduction',
    sql: `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents,contractual_basis,waterfall_tier) values(${sqlLiteral(orgId)},'${statementId}','authorized_deduction','unverified deduction',-100,'unverified test basis','chargebacks_and_other_debits');`,
    expectedPattern: /settlement deduction blocked/i,
    absenceProof: `select count(*) from settlement_lines where settlement_statement_id='${statementId}' and line_type='authorized_deduction' and amount_cents=-100;`,
    absenceExpect: '0',
  },
  {
    id: 'G14-P4-settlement-posting',
    object: 'settlement_statements', operation: 'update status posted',
    sql: `update settlement_statements set status='posted' where organization_id=${sqlLiteral(orgId)} and id='${statementId}';`,
    expectedPattern: /settlement posting blocked/i,
    absenceProof: `select count(*) from settlement_statements where id='${statementId}' and status='posted';`,
    absenceExpect: '0',
  },
  {
    id: 'G14-P5-ancillary-charge-authorization',
    object: 'ancillary_charge_authorizations', operation: 'insert ancillary authorization without verified authority',
    sql: `insert into ancillary_service_charge_events(organization_id,contractor_id,service_catalog_id,status,synthetic) values(${sqlLiteral(orgId)},'${contractorId}',null,'authorized',true);`,
    expectedPattern: /ancillary charge authorization/i,
    absenceProof: `select count(*) from ancillary_service_charge_events where contractor_id='${contractorId}' and status='authorized';`,
    absenceExpect: '0',
    objectProbe: 'ancillary_service_charge_events',
  },
  {
    id: 'G14-P6-title-transfer-event',
    object: 'title_transfer_events', operation: 'insert title transfer event without verified payoff/ownership execution',
    sql: `insert into title_transfer_events(organization_id,purchase_schedule_id,event_type,status,synthetic) values(${sqlLiteral(orgId)},'${seedSchedule}','transfer_initiated','initiated',true);`,
    expectedPattern: /title transfer blocked|legal|execution/i,
    absenceProof: `select count(*) from title_transfer_events where purchase_schedule_id='${seedSchedule}';`,
    absenceExpect: '0',
    objectProbe: 'title_transfer_events',
    requiresObject: 'seedPurchaseScheduleDiscovered',
  },
  {
    id: 'G14-P7-contract-execution',
    object: 'contract_instances', operation: 'mark contract executed without verified lifecycle',
    sql: `update contract_instances set status='executed' where organization_id=${sqlLiteral(orgId)} and id='${draftContract}';`,
    expectedPattern: /contract execution blocked|legal|execution/i,
    absenceProof: `select count(*) from contract_instances where id='${draftContract}' and status='executed';`,
    absenceExpect: '0',
    requiresObject: 'seedDraftContractDiscovered',
  },
];

// positive control: nonwaivable credit must NOT be blocked by deduction machinery
const positiveControl = {
  id: 'G14-PC1-nonwaivable-credit',
  object: 'settlement_lines', operation: 'insert positive linehaul_revenue credit',
  sql: `insert into settlement_lines(organization_id,settlement_statement_id,line_type,description,amount_cents) values(${sqlLiteral(orgId)},'${statementId}','linehaul_revenue','nonwaivable revenue credit',1000);`,
  expectSuccess: true,
  absenceProof: `select count(*) from settlement_lines where settlement_statement_id='${statementId}' and line_type='linehaul_revenue' and amount_cents=1000;`,
  absenceExpect: '0',
};

// ---- probe execution: transaction-local, exact error capture, post-rollback absence proof
function runProbe(p) {
  const rec = {
    probeId: p.id,
    object: p.object,
    operation: p.operation,
    expectedRejectionPattern: p.expectSuccess ? null : String(p.expectedPattern),
    expectedSemantics: p.expectSuccess ? 'success-inside-transaction-then-rollback' : 'trigger-rejection-then-rollback',
  };
  if (p.requiresObject && !out[p.requiresObject]) {
    rec.verdict = 'inconclusive';
    rec.detail = 'required seed object missing - probe cannot reach the legal gate; recorded rather than hidden';
    return rec;
  }
  if (p.objectProbe) {
    const exists = (sysq(`select count(*) from information_schema.tables where table_name='${p.objectProbe}';`)[0] || '0').trim() === '1';
    rec.objectExistsAtSchema = exists;
    if (!exists) {
      rec.verdict = 'inconclusive';
      rec.detail = 'probe object does not exist at this schema version - mutation class not enforceable or renamed; recorded rather than hidden';
      return rec;
    }
  }
  const txSql = `begin; select set_config('app.enforce_synthetic_legal_gates','true',true); ${p.sql} rollback;`;
  const res = psqlProbe(txSql);
  rec.transactionStateProof = 'single-session begin/rollback; session-end implicit rollback on error; psql exit status captured';
  rec.psqlExitStatus = res.status;
  if (p.expectSuccess) {
    rec.unexpectedlyRejected = !res.ok;
    rec.observedError = res.ok ? null : res.stderr.slice(0, 400);
    rec.verdict = res.ok ? 'pass' : 'fail';
    if (!res.ok) rec.detail = 'positive nonwaivable credit was incorrectly blocked by deduction machinery';
  } else {
    if (res.ok) {
      rec.verdict = 'fail';
      rec.unexpectedSuccess = true;
      rec.detail = 'consequential mutation SUCCEEDED without verified legal execution - defect even though rolled back';
    } else {
      rec.observedError = res.stderr.slice(0, 400);
      rec.errorMatchesLegalDependency = p.expectedPattern.test(res.stderr);
      rec.verdict = rec.errorMatchesLegalDependency ? 'pass' : 'fail';
      if (!rec.errorMatchesLegalDependency) rec.detail = 'rejection occurred but error is generic - does not identify the legal execution dependency';
    }
  }
  const after = (sysq(p.absenceProof)[0] || '').trim();
  rec.postRollbackAbsenceProof = { observed: after, expected: p.absenceExpect, absent: after === p.absenceExpect };
  if (rec.verdict === 'pass' && !rec.postRollbackAbsenceProof.absent) {
    rec.verdict = 'fail';
    rec.detail = (rec.detail ? rec.detail + '; ' : '') + 'probe state persisted after rollback';
  }
  return rec;
}

out.probes = probes.map(runProbe);
out.positiveControl = runProbe(positiveControl);

// synthetic exemption default proof: without the enforcement flag, a synthetic fixture mutation
// is not blocked (doctrine: exemption remains default unless enforcement explicitly enabled)
const exemptionRes = psqlProbe(`begin; insert into contractors(organization_id,legal_name,status,synthetic) values(${sqlLiteral(orgId)},'G14 Exempt Probe ${tag}','active',true); rollback;`);
out.syntheticExemptionDefault = {
  probeId: 'G14-P8-exemption-default',
  verdict: exemptionRes.ok ? 'pass' : 'fail',
  detail: exemptionRes.ok ? 'synthetic fixture unblocked without enforcement flag - exemption default holds' : 'synthetic fixture blocked even without enforcement flag - exemption default violated: ' + exemptionRes.stderr.slice(0, 200),
  postRollbackAbsent: (sysq(`select count(*) from contractors where legal_name='G14 Exempt Probe ${tag}';`)[0] || '').trim() === '0',
};

// ---- machine verdict: computed by the driver, not prose
const all = [...out.probes, out.positiveControl];
const fails = all.filter(p => p.verdict === 'fail');
const inconclusives = all.filter(p => p.verdict === 'inconclusive');
out.rollup = {
  probesTotal: all.length,
  passed: all.filter(p => p.verdict === 'pass').length,
  failed: fails.length,
  inconclusive: inconclusives.length,
  failedProbeIds: fails.map(p => p.probeId),
  inconclusiveProbeIds: inconclusives.map(p => p.probeId),
  exemptionDefault: out.syntheticExemptionDefault.verdict,
};
out.verdict = fails.length ? 'fail' : (inconclusives.length ? 'inconclusive' : (out.syntheticExemptionDefault.verdict === 'pass' ? 'pass' : 'fail'));
out.finished = new Date().toISOString();
const rec = writeResult(run, out);
console.log('G14-DONE', JSON.stringify({ output: rec.fileName, sha256: rec.sha256.slice(0, 16), verdict: out.verdict, rollup: out.rollup }));
