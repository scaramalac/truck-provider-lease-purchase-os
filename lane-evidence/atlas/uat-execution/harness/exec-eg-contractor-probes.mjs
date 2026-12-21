// Supplementary probe: contractor portal surface as CONTRACTOR (for EG-36 evidence) - harness2 port.
// Read-only navigation probes; no submissions, therefore mutating:false (facts still recorded).
import { browser, loginContractor, shot, beginUatRun, writeResult, discoverPortalContractor, sysq, sqlLiteral } from './harness2.mjs';
import { captureSurfaceState } from './eg-structured-capture.mjs';

const run = await beginUatRun({ name: 'uat-eg-contractor-probes', mutating: false });
const out = { started: new Date().toISOString() };

// semantic subject selection: configured contractor email, verified discoverable as a portal contractor
const portalContractors = discoverPortalContractor();
const subject = portalContractors.find(c => c.email === run.config.contractorEmail) || portalContractors[0];
out.subject = { email: subject.email, legalName: subject.legalName, selectionBasis: subject.email === run.config.contractorEmail ? 'configured-contractor-email' : 'first-discoverable-portal-contractor' };

const b = await browser();
const page = await (await b.newContext({ viewport: { width: 1600, height: 1000 } })).newPage();
await loginContractor(page, subject.email);
// RUN-3 EG-IW2 repair: keyword capture replaced by structural capture (ariel module),
// screenshots post-render-gating. Boundary measurement is DB-enumerated correspondence —
// portal-rendered document rows must equal the subject contractor's non-internal document
// rows in the database exactly (fixture-identity correspondence, never text matching).
const orgRow = (sysq('select id::text from organizations order by created_at asc limit 1;')[0] || '').trim();
const dbDocRowsRaw = (sysq(`select count(*) from legal_required_document_instances rdi join legal_document_manifest_entries me on me.id=rdi.manifest_entry_id and me.organization_id=rdi.organization_id where rdi.organization_id='${orgRow}' and rdi.workflow_instance_id=(select id from legal_workflow_instances where organization_id='${orgRow}' and contractor_id='${subject.id}' order by updated_at desc limit 1) and me.required_status <> 'internal_only';`)[0] || '').trim();
out.dbEnumerated = {
  contractorId: subject.id,
  organizationId: orgRow,
  nonInternalDocumentRows: dbDocRowsRaw !== '' && Number.isFinite(parseInt(dbDocRowsRaw, 10)) ? parseInt(dbDocRowsRaw, 10) : null,
  measurementBasis: 'exact-portal-query-shape-replication'
};
for (const surface of ['/portal', '/portal/agreements']) {
  try {
    out[surface] = await captureSurfaceState(page, `${run.baseUrl}${surface}`);
    await shot(page, run, `eg-probe_contractor${surface.replace(/\//g, '_')}`);
  } catch (e) { out[surface] = { captureError: String(e).slice(0, 150) }; }
  console.log('probed', surface);
}
out.finished = new Date().toISOString();
const rec = writeResult(run, out);
console.log('CONTRACTOR-PROBES-DONE', rec.fileName);
await b.close();
