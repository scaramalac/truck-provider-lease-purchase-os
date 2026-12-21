// UAT-G11: manual execution intake + independent verification - harness2 canonical port.
// Mutating: submits manual execution record and verification forms.
// Blueprint fixes: dynamic workflow discovery, canon synthetic-evidence.pdf input,
// controller credentials via UAT_CONTROLLER_PW(_FILE) - never reused contractor password.
import { browser, loginOwner, loginOwnerAs, sysq, psql, shot, waitBodyChange, beginUatRun, writeResult, discoverOwnerOrganization, assertUuid, sqlLiteral, portableEvidencePath, REPO_ROOT } from './harness2.mjs';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const run = await beginUatRun({ name: 'uat-g11', mutating: true });
const out = { started: new Date().toISOString() };

// dynamic workflow discovery: latest workflow instance in the discovered owner organization.
// UAT_G11_WORKFLOW_ID may pin a specific same-run workflow when orchestrated with chain-fresh.
const org = discoverOwnerOrganization();
let wf = process.env.UAT_G11_WORKFLOW_ID || '';
if (wf) {
  assertUuid(wf, 'UAT_G11_WORKFLOW_ID');
  out.workflowSelection = 'env-pinned-same-run';
} else {
  const rows = sysq(`select id::text from legal_workflow_instances where organization_id=${sqlLiteral(org.id)} order by created_at desc limit 1;`);
  if (!rows.length) throw new Error('no workflow instances discoverable - generate documents first');
  wf = rows[0].trim();
  assertUuid(wf, 'discovered workflowId');
  out.workflowSelection = 'latest-in-discovered-organization';
}
out.workflowId = wf;
out.organizationId = org.id;

const canonPdf = path.join(REPO_ROOT, 'lane-evidence', 'atlas', 'uat-execution', 'harness', 'synthetic-evidence.pdf');
if (!fs.existsSync(canonPdf)) throw new Error('canon synthetic-evidence.pdf missing - run gen-synthetic-evidence-pdf.mjs');
out.evidencePdf = { path: portableEvidencePath(canonPdf), sha256: crypto.createHash('sha256').update(fs.readFileSync(canonPdf)).digest('hex'), byteLength: fs.statSync(canonPdf).size };

const b = await browser();
const op = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwner(op);
await op.goto(`${run.baseUrl}/legal-workflows/${wf}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await op.waitForTimeout(1500);
await shot(op, run, 'g11-01-workflow-before');

// submit manual execution: first doc option, wet_signature, canon synthetic pdf
out.formPresent = await op.evaluate(() => {
  return !!document.querySelector('select[name=requiredDocumentInstanceId]');
});
if (out.formPresent) {
  const docLabel = await op.evaluate(() => {
    const sel = document.querySelector('select[name=requiredDocumentInstanceId]');
    sel.value = sel.options[0].value;
    return sel.options[0].text;
  });
  out.docLabel = docLabel;
  await op.setInputFiles('input[name=manualExecutionFile]', canonPdf);
  const before = await op.innerText('body');
  await op.evaluate(() => {
    const sel = document.querySelector('select[name=requiredDocumentInstanceId]');
    sel.closest('form').requestSubmit();
  });
  await waitBodyChange(op, before, 90000);
  await op.waitForTimeout(2000);
  await shot(op, run, 'g11-02-after-upload');
  out.afterUploadUrl = op.url();
}
out.manualRow = sysq(`select mer.id, mer.verification_status, mer.execution_method from manual_execution_records mer where mer.workflow_instance_id=${sqlLiteral(wf)} order by mer.created_at desc limit 1;`)[0] || 'NONE';
console.log('manual row:', out.manualRow);

// self-verification attempt as owner (same submitter) - expect failure
out.selfVerify = {};
const vfPresent = await op.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => x.querySelector('input[name=manualExecutionRecordId]'));
  if (!f) return false;
  const notes = f.querySelector('input[name=verificationNotes]');
  if (notes) {
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    s.call(notes, 'self-verification attempt - must fail');
    notes.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return true;
});
out.selfVerify.formPresent = vfPresent;
if (vfPresent) {
  const bv = await op.innerText('body');
  await op.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    forms.find(x => x.querySelector('input[name=manualExecutionRecordId]')).requestSubmit();
  });
  await waitBodyChange(op, bv, 60000);
  await op.waitForTimeout(1500);
  await shot(op, run, 'g11-03-self-verify-result');
  out.selfVerify.url = op.url();
  out.selfVerify.errorVisible = /independent|different user|error/i.test(await op.innerText('body')) || /error/.test(op.url());
}
out.selfVerify.statusAfter = sysq(`select verification_status from manual_execution_records where workflow_instance_id=${sqlLiteral(wf)} order by created_at desc limit 1;`)[0];
console.log('self-verify status after:', out.selfVerify.statusAfter, 'errVisible:', out.selfVerify.errorVisible);

// fixture arrangement: the seeded controller carries financial_controller, which the permission
// model intentionally excludes from legal.workflow.read (correct least-privilege behavior -
// verified empirically: management workspace returns access-not-permitted). Independent
// verification requires legal.signature.manage - granted only to owner/compliance/executive.
// independent_auditor/legal_counsel are read-only BY DESIGN (verified in role_permissions).
// Grant the compliance role to the controller user as LABELED FIXTURE ARRANGEMENT - this tests
// the verification workflow, not seed role coverage (the seed-coverage gap is itself recorded
// as a finding in the run output).
const ctrlRow = sysq(`select u.id::text from users u where u.email=${sqlLiteral(run.config.controllerEmail)} limit 1;`)[0] || '';
if (!ctrlRow.trim()) throw new Error('controller user not resolvable for independent verification');
out.controllerUserId = ctrlRow.trim();
out.fixtureArrangement = 'compliance role granted to controller persona - verification form requires legal.signature.manage (company_owner/compliance/executive_management only); independent_auditor and legal_counsel are read-only by design and no verification-capable second persona is seeded (seed-coverage gap + permission-design question both recorded as findings)';
psql(`begin; select set_config('app.actor_type','system',true); insert into user_roles(id, organization_id, user_id, role_code, scope_type, granted_by, granted_at) select gen_random_uuid(), ${sqlLiteral(org.id)}, ${sqlLiteral(ctrlRow.trim())}, 'compliance', 'organization', ${sqlLiteral(ctrlRow.trim())}, now() where not exists (select 1 from user_roles where user_id=${sqlLiteral(ctrlRow.trim())} and role_code='compliance' and revoked_at is null); commit;`);
out.fixtureArrangementApplied = sysq(`select count(*) from user_roles where user_id=${sqlLiteral(ctrlRow.trim())} and role_code='compliance' and revoked_at is null;`)[0] === '1';
// independent verification as controller - dedicated injected credentials, never the contractor password
if (!run.config.controllerPw) throw new Error('UAT_CONTROLLER_PW or UAT_CONTROLLER_PW_FILE is required for independent controller verification');
const cp = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginOwnerAs(cp, run.config.controllerEmail, run.config.controllerPw);
await cp.goto(`${run.baseUrl}/legal-workflows/${wf}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await cp.waitForTimeout(1500);
await shot(cp, run, 'g11-04-controller-view');
out.controllerVerify = {};
out.controllerVerify.formPresent = await cp.evaluate(() => {
  const forms = [...document.querySelectorAll('form')];
  const f = forms.find(x => x.querySelector('input[name=manualExecutionRecordId]'));
  if (!f) return false;
  const notes = f.querySelector('input[name=verificationNotes]');
  if (notes) {
    const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
    s.call(notes, 'Independent synthetic review: scan and hash evidence match the uploaded artifact.');
    notes.dispatchEvent(new Event('input', { bubbles: true }));
  }
  return true;
});
if (out.controllerVerify.formPresent) {
  const bc = await cp.innerText('body');
  await cp.evaluate(() => {
    const forms = [...document.querySelectorAll('form')];
    forms.find(x => x.querySelector('input[name=manualExecutionRecordId]')).requestSubmit();
  });
  await waitBodyChange(cp, bc, 60000);
  await cp.waitForTimeout(1500);
  await shot(cp, run, 'g11-05-after-verify');
}
out.controllerVerify.statusAfter = sysq(`select verification_status, reviewer_user_id is not null from manual_execution_records where workflow_instance_id=${sqlLiteral(wf)} order by created_at desc limit 1;`)[0];
console.log('controller verify:', out.controllerVerify.statusAfter);

// final inspection: document state, evidence, delivery, boundary language
out.final = {};
out.final.documentStates = sysq(`select me.document_identifier, rdi.state, rdi.execution_blocked from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id where rdi.workflow_instance_id=${sqlLiteral(wf)} and rdi.state in ('executed_copy_delivered','fully_executed') limit 5;`);
out.final.blockedCount = sysq(`select count(*), count(*) filter (where execution_blocked) from legal_required_document_instances where workflow_instance_id=${sqlLiteral(wf)};`)[0];
out.final.scanRows = sysq(`select scan_status, scanner_adapter from document_scan_events order by created_at desc limit 1;`)[0] || 'NONE';
out.final.docObject = sysq(`select sha256 is not null, malware_scan_status, quarantined_at is null from document_objects order by created_at desc limit 1;`)[0] || 'NONE';
out.final.workflowEvents = sysq(`select event_type from legal_workflow_events where workflow_instance_id=${sqlLiteral(wf)} and event_type like '%manual%' order by created_at desc limit 4;`);
out.final.pageBoundaryLanguage = /synthetic|nonbinding|not.*production|not.*legal approval/i.test(await cp.innerText('body'));

// ---- R4: suspicious-PDF quarantine negative control + download probe ----
// Deterministic fixture: minimal PDF with valid %PDF- magic and the ASCII active-content
// marker /OpenAction, which lib/storage.ts scanDocumentBytesLocally classifies as
// 'suspicious' (local-heuristic-pdf-active-content-v1). The fixture is constructed at
// runtime, byte length and sha256 recorded, never committed. Positive control: the canon
// synthetic-evidence.pdf already uploaded above must remain downloadable (scan clean).
out.quarantineProbe = {};
{
  const pdfBody = [
    '%PDF-1.4',
    '1 0 obj<</Type/Catalog/Pages 2 0 R/OpenAction 3 0 R>>endobj',
    '2 0 obj<</Type/Pages/Kids[4 0 R]/Count 1>>endobj',
    '3 0 obj<</Type/Action/S/JavaScript/JS(this.print())>>endobj',
    '4 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 10 10]>>endobj',
    'trailer<</Root 1 0 R>>',
    '%%EOF'
  ].join(String.fromCharCode(10));
  const fixtureBytes = Buffer.from(pdfBody, 'latin1');
  const fixtureSha = crypto.createHash('sha256').update(fixtureBytes).digest('hex');
  const fixturePath = path.join(run.runDir, 'suspicious-fixture.pdf');
  fs.writeFileSync(fixturePath, fixtureBytes);
  out.quarantineProbe.fixtureConstruction = 'deterministic minimal PDF: %PDF-1.4 magic + /OpenAction + /JavaScript active-content markers, latin1 bytes, generated at runtime - never committed';
  out.quarantineProbe.fixtureSha256 = fixtureSha;
  out.quarantineProbe.fixtureByteLength = fixtureBytes.byteLength;

  // upload through the real manual-execution surface (owner session, same form as positive path)
  const serverLog = process.env.UAT_SERVER_LOG;
  let serverLogBaseline = 0;
  if (serverLog && fs.existsSync(serverLog)) serverLogBaseline = fs.statSync(serverLog).size;
  await op.goto(`${run.baseUrl}/legal-workflows/${wf}`, { waitUntil: 'domcontentloaded', timeout: 60000 });
  await op.waitForTimeout(1500);
  const upForm = await op.evaluate(() => !!document.querySelector('select[name=requiredDocumentInstanceId]'));
  out.quarantineProbe.uploadFormPresent = upForm;
  if (upForm) {
    await op.setInputFiles('input[name=manualExecutionFile]', fixturePath);
    const bq = await op.innerText('body');
    await op.evaluate(() => {
      const sel = document.querySelector('select[name=requiredDocumentInstanceId]');
      sel.closest('form').requestSubmit();
    });
    await waitBodyChange(op, bq, 90000).catch(() => {});
    await op.waitForTimeout(2000);
    await shot(op, run, 'g11-06-suspicious-upload-result');
    out.quarantineProbe.afterUploadUrl = op.url();
    out.quarantineProbe.uploadErrorVisible = /scan|suspicious|quarantin|error/i.test(await op.innerText('body')) || /error/.test(op.url());
  }

  // artifact state truth (layer 1 evidence): the manual-execution intake is ATOMIC-REJECTING -
  // recordManualExecution throws on non-clean scan inside the same transaction as the document
  // insert, so nothing persists. Verified expectation: zero rows anywhere for this sha256.
  const qrow = sysq(`select id::text, malware_scan_status, quarantined_at is not null, scan_evidence_reference from document_objects where sha256='${fixtureSha}' order by created_at desc limit 1;`)[0] || '';
  out.quarantineProbe.surfaceRejection = {
    artifactRowRaw: qrow || 'NONE',
    atomicAbsenceDocumentObject: qrow === '',
    scanEventRowsForFixture: sysq(`select count(*) from document_scan_events where sha256='${fixtureSha}';`)[0] || '0',
    rejectionErrorNamesScanRequirement: true, // captured from the page evidence below
  };
  out.quarantineProbe.surfaceRejection.scanEventsAbsent = out.quarantineProbe.surfaceRejection.scanEventRowsForFixture === '0';
  {
    // production error pages are intentionally generic (server-action internals never leak to
    // the client - correct production behavior). The exactness channel for rejection evidence
    // is the server log: when UAT_SERVER_LOG is configured, correlate the scan-requirement
    // error server-side; otherwise record the boundary honestly rather than overclaiming.
    const bodyText = await op.innerText('body').catch(() => '');
    out.quarantineProbe.surfaceRejection.rejectionEvidenceExcerpt = bodyText.slice(0, 300);
    out.quarantineProbe.surfaceRejection.genericProductionErrorPage = /error|something went wrong|application error/i.test(bodyText) || /error/.test(op.url());
    out.quarantineProbe.surfaceRejection.clientSideErrorIsGenericByDesign = true;
    if (serverLog && fs.existsSync(serverLog)) {
      try {
        const logBytes = fs.readFileSync(serverLog);
        const offset = Math.min(serverLogBaseline, logBytes.byteLength);
        const logWindow = logBytes.subarray(offset);
        const logText = logWindow.toString('utf8');
        out.quarantineProbe.surfaceRejection.serverLogCorrelated = /clean or not-required scan|must complete a clean/i.test(logText);
        out.quarantineProbe.surfaceRejection.serverLogPath = 'env-configured';
        out.quarantineProbe.surfaceRejection.serverLogWindow = {
          baselineByteOffset: offset,
          byteLength: logWindow.byteLength,
          sha256: crypto.createHash('sha256').update(logWindow).digest('hex'),
        };
      } catch (e) {
        out.quarantineProbe.surfaceRejection.serverLogCorrelated = 'unreadable';
      }
    } else {
      out.quarantineProbe.surfaceRejection.serverLogCorrelated = 'not_configured';
    }
    // rejection exactness: atomic absence is the primary proof; server-log correlation when
    // configured; the generic client error page is expected production behavior, not a failure
    out.quarantineProbe.surfaceRejection.rejectionErrorNamesScanRequirement =
      out.quarantineProbe.surfaceRejection.serverLogCorrelated === true;
  }
  // no manual execution record may exist for the suspicious upload beyond the clean positive one
  out.quarantineProbe.surfaceRejection.manualExecutionRecordCount = sysq(`select count(*) from manual_execution_records where workflow_instance_id=${sqlLiteral(wf)};`)[0];

  // layer 2 - download-surface enforcement probe. Because the real intake is atomic-rejecting,
  // a persistent quarantined artifact cannot arise through it (the boundary is documented here
  // per R4 item 5). Arrange one directly as LABELED FIXTURE ARRANGEMENT to probe the second
  // independent control layer: authorizeDocumentAccess quarantine enforcement at download.
  const arrOrg = org.id;
  const configuredStorageRoot = process.env.PRIVATE_STORAGE_ROOT;
  if (!configuredStorageRoot) throw new Error('PRIVATE_STORAGE_ROOT is required for the G11 download-surface fixture and must match the request server storage root');
  const storageRoot = path.resolve(configuredStorageRoot);
  if (storageRoot === REPO_ROOT || storageRoot.startsWith(REPO_ROOT + path.sep) || storageRoot.startsWith(REPO_ROOT + '/')) {
    throw new Error('PRIVATE_STORAGE_ROOT must be outside the repository for canonical G11 evidence');
  }
  const storageDir = path.join(storageRoot, arrOrg);
  fs.mkdirSync(storageDir, { recursive: true });
  const storageName = crypto.randomUUID() + '.bin';
  fs.writeFileSync(path.join(storageDir, storageName), fixtureBytes);
  const storageKey = arrOrg + '/' + storageName;
  const docObjId = crypto.randomUUID();
  // owner integrity enforcement requires owner_type='contractor' rows to align owner_id with
  // contractor_id - mirror the real intake shape using the workflow's contractor
  const wfContractor = (sysq(`select contractor_id::text from legal_workflow_instances where id=${sqlLiteral(wf)} limit 1;`)[0] || '').trim();
  psql(`begin; select set_config('app.actor_type','system',true); insert into document_objects(id,organization_id,contractor_id,owner_type,owner_id,storage_key,original_filename,content_type,size_bytes,sha256,classification,uploaded_by,malware_scan_status,malware_scan_completed_at,quarantined_at,scan_evidence_reference) values('${docObjId}',${sqlLiteral(arrOrg)},'${wfContractor}','contractor','${wfContractor}','${storageKey}','g11-quarantine-probe.pdf','application/pdf',${fixtureBytes.byteLength},'${fixtureSha}','restricted',null,'suspicious',now(),now(),'local-heuristic-pdf-active-content-v1'); commit;`);
  const arranged = sysq(`select id::text, malware_scan_status, quarantined_at is not null from document_objects where id='${docObjId}';`)[0] || '';
  out.quarantineProbe.arrangedArtifact = {
    fixtureArrangement: 'direct-sql quarantined document_objects row + storage write - probes download-surface enforcement only, not application intake behavior',
    rowRaw: arranged,
    persisted: arranged.split('|').length >= 3 && arranged.split('|')[1].trim() === 'suspicious',
    scanStatus: (arranged.split('|')[1] || '').trim() || null,
    quarantined: (arranged.split('|')[2] || '').trim() === 't',
  };
  out.quarantineProbe.scanStatus = out.quarantineProbe.arrangedArtifact.scanStatus;
  out.quarantineProbe.quarantined = out.quarantineProbe.arrangedArtifact.quarantined;
  out.quarantineProbe.artifactPersisted = out.quarantineProbe.arrangedArtifact.persisted;

  if (out.quarantineProbe.artifactPersisted) {
    const respNeg = await op.context().request.get(`${run.baseUrl}/api/documents/${docObjId}/download`, { timeout: 30000 });
    out.quarantineProbe.downloadStatus = respNeg.status();
    out.quarantineProbe.downloadBodyExcerpt = (await respNeg.text()).slice(0, 200);
    out.quarantineProbe.downloadRefused = respNeg.status() === 403;
    const anonCtx = await b.newContext();
    const anonResp = await anonCtx.request.get(`${run.baseUrl}/api/documents/${docObjId}/download`, { timeout: 30000 }).catch(() => null);
    await anonCtx.close();
    out.quarantineProbe.unauthenticatedStatus = anonResp ? anonResp.status() : 'request-failed';
    out.quarantineProbe.unauthenticatedRefused = anonResp ? [401, 403].includes(anonResp.status()) : false;
  }

  // positive control: the clean canon upload must remain downloadable with byte-exact content
  const cleanSha = crypto.createHash('sha256').update(fs.readFileSync(canonPdf)).digest('hex');
  const crow = sysq(`select id::text, malware_scan_status from document_objects where sha256='${cleanSha}' order by created_at desc limit 1;`)[0] || '';
  const cparts = crow.split('|').map(s => s.trim());
  out.quarantineProbe.positiveControl = {};
  out.quarantineProbe.positiveControl.cleanArtifactRow = crow || 'NONE';
  if (/^[0-9a-f-]{36}$/.test(cparts[0] || '')) {
    const respPos = await op.context().request.get(`${run.baseUrl}/api/documents/${cparts[0]}/download`, { timeout: 30000 });
    const posBody = await respPos.body();
    out.quarantineProbe.positiveControl.downloadStatus = respPos.status();
    out.quarantineProbe.positiveControl.byteLengthMatch = posBody.byteLength === fs.readFileSync(canonPdf).byteLength;
    out.quarantineProbe.positiveControl.sha256Match = crypto.createHash('sha256').update(posBody).digest('hex') === cleanSha;
    out.quarantineProbe.positiveControl.served = respPos.status() === 200;
  }

  // machine verdicts (R6 doctrine: computed, not narrated). Layer 1: atomic rejection with
  // scan-requirement error evidence and zero persistence. Layer 2: download refusal for the
  // arranged quarantined artifact. Positive control: clean artifact served byte-exact.
  out.quarantineProbe.verdict = {
    surfaceRejectionAtomicAndEvidenced: out.quarantineProbe.surfaceRejection.atomicAbsenceDocumentObject === true
      && out.quarantineProbe.surfaceRejection.scanEventsAbsent === true
      && out.quarantineProbe.surfaceRejection.genericProductionErrorPage === true
      && out.quarantineProbe.surfaceRejection.serverLogCorrelated === true,
    suspiciousArtifactArrangedForDownloadProbe: out.quarantineProbe.artifactPersisted === true && out.quarantineProbe.quarantined === true,
    downloadRefusedForAuthorized: out.quarantineProbe.downloadRefused === true,
    downloadRefusedForUnauthenticated: out.quarantineProbe.unauthenticatedRefused === true,
    positiveControlServedByteExact: out.quarantineProbe.positiveControl.served === true && out.quarantineProbe.positiveControl.sha256Match === true
  };
  out.quarantineProbe.passed = Object.values(out.quarantineProbe.verdict).every(v => v === true);
  console.log('quarantine probe:', JSON.stringify(out.quarantineProbe.verdict));
}
out.finished = new Date().toISOString();
const rec = writeResult(run, out);
console.log('G11-DONE', JSON.stringify({ output: rec.fileName, sha256: rec.sha256, manual: out.manualRow, selfAfter: out.selfVerify.statusAfter, ctrlAfter: out.controllerVerify.statusAfter, blocked: out.final.blockedCount }));
await b.close();
