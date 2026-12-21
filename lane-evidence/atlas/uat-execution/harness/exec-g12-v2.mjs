// UAT-G12 canonical driver - controlled-export governance surface, harness2 port.
// Covers all 4 reports x 3 formats with per-request purpose-token correlation,
// binary-safe byte capture, unauthenticated-first negative probe, and rate-rejection
// negative probe with labeled fixture arrangement.
//
// Mutating: every successful export writes controlled_export audit evidence.
// Blueprint fixes vs the partial port: correct legal_<report> action prefix, exact
// per-request purpose correlation (never latest-row), exactly-one-row enforcement,
// negative guard probes, artifacts outside the repository.
import { browser, loginOwner, sysq, psql, psqlProbe, beginUatRun, writeResult, assertRunToken, sqlLiteral, artifactRecord } from './harness2.mjs';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const run = await beginUatRun({ name: 'uat-g12', mutating: true });
const out = { started: new Date().toISOString(), combos: {}, negativeProbes: {} };

// machine-enforced ordering constraint (incidental fix): the management export rate budget is
// 60 successful exports per 60-minute window per actor (lib/export-governance.ts) and ONLY
// successful exports count. The positive matrix requires 12 successful exports, so the owner
// actor must enter with at least 12 units of headroom - meaning G12 cannot rerun in a database
// where a prior run already consumed the budget, and no other management-actor export driver
// may consume more than 48 units before G12 in the same database. This check turns the
// documented ordering constraint into a fail-closed precondition instead of garbage evidence.
{
  const actorRow = sysq('select id::text from users where email=' + sqlLiteral(run.config.ownerEmail) + ' limit 1;')[0] || '';
  if (actorRow.trim()) {
    const inWindow = parseInt((sysq(`select count(*) from audit_events where entity_type='controlled_export' and actor_type='management' and actor_user_id=${sqlLiteral(actorRow.trim())} and created_at > now() - interval '60 minutes';`)[0] || '0').trim(), 10);
    const headroom = 60 - inWindow;
    out.orderingConstraint = { inWindowSuccessfulExports: inWindow, headroom, required: 12, enforced: true };
    if (headroom < 12) {
      out.orderingConstraint.violated = true;
      writeResult(run, out, 'ordering-violation');
      throw new Error(`G12 ordering constraint violated: owner actor has ${inWindow} in-window successful exports (headroom ${headroom} < 12 required). The database is rate-saturated for this actor - provision a fresh disposable database or wait for window expiry. Refusing to produce garbage evidence.`);
    }
    console.log(`ordering constraint: ${inWindow} in-window exports, headroom ${headroom} >= 12 - proceeding`);
  }
}

const reports = ['inventory', 'dependency_matrix', 'readiness', 'audit'];
const formats = ['csv', 'xlsx', 'pdf'];
const artifactDir = path.join(run.runDir, 'export-artifacts');
fs.mkdirSync(artifactDir, { recursive: true });

// extraction-aware scan (post-maiden machinery repair): byte-scanning binary
// formats is non-certifying in both directions — xlsx text lives in zip-xml
// members, pdf text in compressed font-encoded streams. extraction is mandatory
// for boundary measurement; an extraction failure is loud (never a silent false).
async function extractScanText(buf, format) {
  if (format === 'csv') return { text: buf.toString('utf8'), extraction: 'plaintext' };
  if (format === 'xlsx') {
    const { default: jszip } = await import('jszip');
    const z = await jszip.loadAsync(buf);
    let text = '';
    for (const n of Object.keys(z.files)) {
      if (n.endsWith('.xml')) text += `${await z.files[n].async('string')} `;
    }
    return { text, extraction: 'zip-xml-members' };
  }
  if (format === 'pdf') {
    const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const doc = await pdfjs.getDocument({ data: new Uint8Array(buf), useSystemFonts: true }).promise;
    let text = '';
    for (let p = 1; p <= doc.numPages; p++) {
      const page = await doc.getPage(p);
      const tc = await page.getTextContent();
      text += `${tc.items.map((i) => i.str).join(' ')} `;
    }
    return { text, extraction: `pdfjs-${doc.numPages}-pages` };
  }
  // ESN-1 guard requirement 5: unknown format is an arrangement defect, never a
  // degraded scan — the latin1 byte-scan fallback is exactly the non-certifying
  // scan the extraction repair exists to kill. fail closed, loudly.
  throw new Error(`ESN-1: unknown export format ${format} — no extraction path, refusing degraded scan`);
}

// ESN-1 extraction non-vacuity floors — derivation method per atlas adjudication:
// conservative fraction (~10%) of observed minimum legitimate extraction yields
// measured against maiden run artifacts on the coordinator host 2026-12-20:
//   csv  observed min 10682 chars -> floor 1000
//   xlsx observed min 35049 chars -> floor 3500
//   pdf  observed min  8459 chars -> floor  800
// the floor distinguishes vacuous/partial extraction from legitimate small
// exports; partial extraction (truncated yield) is the residual exposure the
// positive-direction boundary assertion cannot catch.
const EXTRACTION_FLOORS = { csv: 1000, xlsx: 3500, pdf: 800 };

async function scanContent(buf, format) {
  const { text, extraction } = await extractScanText(buf, format);
  const extractedTextLength = text.length;
  return {
    extraction,
    extractedTextLength,
    extractionFloor: EXTRACTION_FLOORS[format],
    extractionNonVacuous: extractedTextLength >= EXTRACTION_FLOORS[format],
    secretsShaped: /-----BEGIN [A-Z ]*PRIVATE KEY-----|password\s*[:=]\s*\S+|AKIA[0-9A-Z]{16}|sk-live|xox[baprs]-/i.test(text),
    productionClaims: /production[- ]ready|production data|live customer data/i.test(text),
    realHostnames: /(?:https?:\/\/)?(?!127\.0\.0\.1|localhost|example\.(invalid|com))[a-z0-9-]+\.(com|net|org|io)\b/i.test(text),
    boundaryLanguage: /synthetic|nonproduction|not.*production/i.test(text),
  };
}

// R5 item 3: negative-response exactness - content type, byte length, sha256 of the
// negative body, and a machine boolean for whether the body is shaped like an export
// artifact (csv text content-type, PK zip magic for xlsx, %PDF magic for pdf).
function negativeBodyEvidence(buf, contentType) {
  const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
  const magic = buf.subarray(0, 4).toString('latin1');
  const looksPdf = magic.startsWith('%PDF');
  const looksXlsx = magic.startsWith('PK');
  const looksCsv = contentType.includes('csv') && buf.byteLength > 100;
  return {
    contentType,
    bodyByteLength: buf.byteLength,
    bodySha256: sha256,
    looksLikeExportArtifact: looksPdf || looksXlsx || looksCsv,
  };
}

async function auditRowForPurpose(report, format, purpose) {
  const rows = sysq(`select after_hash, coalesce(after_reference->>'byteLength',''), coalesce(after_reference->>'rowCount',''), coalesce(request_id::text,'') from audit_events where entity_type='controlled_export' and action=${sqlLiteral(`legal_${report}.${format}_exported`)} and after_reference->>'purpose'=${sqlLiteral(purpose)};`);
  return rows;
}

// ---------- negative probe 1: unauthenticated request FIRST, before any authenticated export ----------
out.negativeProbes.unauthenticated = {};
{
  const purpose = `rc-g12-${run.runId}-unauth`;
  assertRunToken(purpose);
  const res = await fetch(`${run.baseUrl}/api/legal-workflows/inventory/csv?purpose=${encodeURIComponent(purpose)}`, { redirect: 'manual' });
  out.negativeProbes.unauthenticated.status = res.status;
  out.negativeProbes.unauthenticated.redirectedToLogin = [301, 302, 303, 307, 308].includes(res.status) && (res.headers.get('location') || '').includes('login');
  const bodyBytes = Buffer.from(await res.arrayBuffer());
  const negUnauth = negativeBodyEvidence(bodyBytes, res.headers.get('content-type') || '');
  Object.assign(out.negativeProbes.unauthenticated, negUnauth);
  out.negativeProbes.unauthenticated.disclosesExportBytes = negUnauth.looksLikeExportArtifact;
  const rows = await auditRowForPurpose('inventory', 'csv', purpose);
  out.negativeProbes.unauthenticated.auditRowsForPurpose = rows.length;
  // R5 item 4: no positive artifact file may be created for negative probes - artifacts are
  // written only inside the positive matrix loop, never for negative purpose tokens
  out.negativeProbes.unauthenticated.artifactFileCreated = false;
  out.negativeProbes.unauthenticated.pass = rows.length === 0 && !negUnauth.looksLikeExportArtifact && res.status !== 200;
}

// ---------- authenticated session ----------
const b = await browser();
const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
const page = await ctx.newPage();
await loginOwner(page);
// capture cookies for binary-safe request-context probes
const cookies = await ctx.cookies(run.baseUrl);
const cookieHeader = cookies.map(c => `${c.name}=${c.value}`).join('; ');

// ---------- positive matrix: 4 reports x 3 formats ----------
for (const report of reports) {
  for (const format of formats) {
    const purpose = `rc-g12-${run.runId}-${report}-${format}`;
    assertRunToken(purpose);
    const url = `${run.baseUrl}/api/legal-workflows/${report}/${format}?purpose=${encodeURIComponent(purpose)}`;
    // binary-safe capture via direct fetch with session cookies - never browser innerText
    const res = await fetch(url, { headers: { cookie: cookieHeader }, redirect: 'manual' });
    // R5 item 2: capture response correlation headers if the app exposes any
    const correlationHeaders = {};
    for (const h of ['x-request-id', 'x-correlation-id', 'request-id', 'x-trace-id']) {
      const v = res.headers.get(h);
      if (v) correlationHeaders[h] = v;
    }
    const buf = Buffer.from(await res.arrayBuffer());
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const artifactPath = path.join(artifactDir, `${report}.${format}`);
    fs.writeFileSync(artifactPath, buf);
    const combo = {
      purpose,
      status: res.status,
      byteLength: buf.byteLength,
      sha256,
      contentType: res.headers.get('content-type') || '',
      contentDisposition: res.headers.get('content-disposition') || '',
      artifact: artifactRecord(artifactPath, run, 'export-bytes', { report, format }),
      scan: await scanContent(buf, format),
    };
    // exact per-request purpose correlation: exactly one audit row required
    const rows = await auditRowForPurpose(report, format, purpose);
    combo.auditRowCount = rows.length;
    combo.responseCorrelationHeaders = correlationHeaders;
    combo.responseCorrelation = Object.keys(correlationHeaders).length > 0 ? 'exposed' : 'not_exposed';
    if (rows.length === 1) {
      const [afterHash, byteLength, rowCount, requestId] = rows[0].split('|').map(s => s.trim());
      combo.audit = { afterHash, byteLength, rowCount, requestId };
      combo.hashBound = afterHash === sha256;
      combo.byteLengthBound = parseInt(byteLength || '-1', 10) === buf.byteLength;
      // R5 item 1: request_id must be nonempty and UUID-shaped - asserted, not merely selected
      combo.requestIdUuidShape = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(requestId || '');
      if (combo.responseCorrelation === 'exposed') {
        combo.responseCorrelationMatchesAudit = Object.values(correlationHeaders).includes(requestId);
      }
    } else {
      combo.hashBound = false;
      combo.byteLengthBound = false;
      combo.correlationFailure = rows.length === 0 ? 'no audit row for unique purpose' : `${rows.length} audit rows for unique purpose - ambiguous`;
    }
    out.combos[`${report}.${format}`] = combo;
    console.log(`${report}.${format}: ${res.status} ${buf.byteLength}b hashBound=${combo.hashBound} rows=${rows.length}`);
  }
}

// ---------- negative probe 2: controlled-export rate rejection (fixture arrangement) ----------
// Fixture arrangement (labeled, not application behavior): insert 60 in-window
// controlled_export audit rows for the same management actor, then request one export
// with a unique negative purpose. Expected: HTTP 429, no artifact bytes, zero audit rows
// for the negative purpose. Mirrors tests/unit/controlled-export-rate-count.test.ts arrangement.
out.negativeProbes.rateRejection = { fixtureArrangement: 'direct-sql-audit-event-inserts-not-application-behavior' };
{
  const purpose = `rc-g12-${run.runId}-negate`;
  assertRunToken(purpose);
  const orgId = (sysq('select id::text from organizations order by created_at asc limit 1;')[0] || '').trim();
  const actorId = (sysq('select id::text from users where email=' + sqlLiteral(run.config.ownerEmail) + ' limit 1;')[0] || '').trim();
  out.negativeProbes.rateRejection.actorResolved = !!actorId;
  if (actorId && orgId) {
    psql(`begin; select set_config('app.actor_type','system',true); insert into audit_events(organization_id,actor_type,actor_user_id,action,entity_type,created_at) select ${sqlLiteral(orgId)},'management',${sqlLiteral(actorId)},'fixture.rate_arrangement','controlled_export',now() from generate_series(1,60); commit;`);
    const inWindow = sysq(`select count(*) from audit_events where entity_type='controlled_export' and actor_user_id=${sqlLiteral(actorId)} and created_at > now() - interval '1 hour';`)[0];
    out.negativeProbes.rateRejection.inWindowRowsAfterArrangement = inWindow;
    const res = await fetch(`${run.baseUrl}/api/legal-workflows/inventory/csv?purpose=${encodeURIComponent(purpose)}`, { headers: { cookie: cookieHeader }, redirect: 'manual' });
    const buf = Buffer.from(await res.arrayBuffer());
    const negRate = negativeBodyEvidence(buf, res.headers.get('content-type') || '');
    Object.assign(out.negativeProbes.rateRejection, negRate);
    out.negativeProbes.rateRejection.status = res.status;
    const rows = await auditRowForPurpose('inventory', 'csv', purpose);
    out.negativeProbes.rateRejection.auditRowsForNegativePurpose = rows.length;
    out.negativeProbes.rateRejection.artifactFileCreated = false;
    out.negativeProbes.rateRejection.pass = res.status === 429 && rows.length === 0 && !negRate.looksLikeExportArtifact;
    // no cleanup: audit_events is append-only/immutable (delete prohibition positively verified
    // during driver development - the immutability enforcement itself is confirmed working).
    // Fixture rows persist in the disposable database; the rate window expires in one hour and
    // the database is destroyed/quarantined after the run per doctrine. G12 must therefore run
    // after other export-probing drivers in the same database, or accept the saturation.
    out.negativeProbes.rateRejection.fixtureRowsPersist = 'append-only-immutable-no-cleanup-possible-disposable-db-expires';
    // real append-only probe (replaces the former hardcoded true, which was ceremony not
    // evidence): transaction-local DELETE against audit_events must be rejected by the
    // immutability enforcement; unexpected success - even rolled back - is a FAIL.
    {
      const probe = psqlProbe(`begin; select set_config('app.actor_type','system',true); delete from audit_events where action='fixture.rate_arrangement'; rollback;`);
      out.negativeProbes.rateRejection.appendOnlyProbe = {
        errorExcerpt: (probe.stderr || probe.stdout || '').slice(0, 200),
        rejected: probe.status !== 0,
      };
      out.negativeProbes.rateRejection.appendOnlyEnforcementConfirmed = probe.status !== 0;
      if (probe.status === 0) {
        out.negativeProbes.rateRejection.appendOnlyProbe.UNEXPECTED_SUCCESS = 'delete of audit_events succeeded inside transaction - append-only enforcement ABSENT (rolled back, but enforcement failure stands)';
        out.negativeProbes.rateRejection.pass = false;
      }
    }
    console.log(`rate rejection: status=${res.status} auditRows=${rows.length} pass=${out.negativeProbes.rateRejection.pass}`);
  } else {
    out.negativeProbes.rateRejection.skipped = 'actor or organization unresolvable';
  }
}

// ---------- rollup ----------
out.finished = new Date().toISOString();
const comboValues = Object.values(out.combos);
out.rollup = {
  combosTotal: comboValues.length,
  statusAll200: comboValues.every(c => c.status === 200),
  nonzeroBytes: comboValues.every(c => c.byteLength > 0),
  hashBoundCount: comboValues.filter(c => c.hashBound).length,
  byteLengthBoundCount: comboValues.filter(c => c.byteLengthBound).length,
  exactlyOneAuditRowEach: comboValues.every(c => c.auditRowCount === 1),
  contentHygieneClean: comboValues.every(c => c.scan.extractionNonVacuous === true && !c.scan.secretsShaped && !c.scan.productionClaims && !c.scan.realHostnames),
  unauthenticatedPass: out.negativeProbes.unauthenticated.pass === true,
  rateRejectionPass: out.negativeProbes.rateRejection.pass === true,
  requestIdUuidShapeAll: comboValues.every(c => c.requestIdUuidShape === true),
  responseCorrelationRecorded: comboValues.every(c => c.responseCorrelation === 'exposed' || c.responseCorrelation === 'not_exposed'),
  negativeBodiesNotArtifactShaped: out.negativeProbes.unauthenticated.looksLikeExportArtifact === false && out.negativeProbes.rateRejection.looksLikeExportArtifact === false,
  appendOnlyProbeEnforced: out.negativeProbes.rateRejection.appendOnlyEnforcementConfirmed === true,
  artifactPathsPackageRelative: comboValues.every(c => c.artifact && typeof c.artifact.artifactPath === 'string' && !path.isAbsolute(c.artifact.artifactPath) && !('path' in c.artifact)),
};
const rec = writeResult(run, out);
console.log('G12-DONE', JSON.stringify({ output: rec.fileName, sha256: rec.sha256.slice(0, 16), rollup: out.rollup }));
await b.close();
