#!/usr/bin/env node
import { readFileSync, writeFileSync } from 'node:fs';
import { execSync } from 'node:child_process';

const out = { generatedAt: new Date().toISOString(), probe: 'field-mapping-delta-positive', groups: [], controlCounts: { total: 0, passed: 0, failed: 0 }, failedControls: [] };
function group(name, controls) {
  const entries = Object.entries(controls);
  const pass = entries.every(([, v]) => v === true);
  out.groups.push({ name, pass, controls: entries.length });
  for (const [k, v] of entries) {
    out.controlCounts.total++;
    if (v === true) out.controlCounts.passed++;
    else { out.controlCounts.failed++; out.failedControls.push(`${name}.${k}`); }
  }
}

const mdText = readFileSync('docs/PHASE11_REQUIREMENTS_TRACEABILITY.md', 'utf8');
const matrixLine = mdText.split('\n').find((l) => l.startsWith('| Signature field'));
const mp = matrixLine.split('|').slice(1, -1).map((x) => x.trim());
const rows = JSON.parse(execSync('python -c "import csv,json;print(json.dumps(list(csv.reader(open(\'docs/PHASE12_REQUIREMENTS_TRACEABILITY.csv\',encoding=\'utf8\',newline=\'\')))))"').toString());
const r = rows.find((x) => x[0] === 'P11-017');
const artifact = readFileSync('lane-evidence/technical-writer/signature-field-mapping-dedup-repair-2026-12-19.md', 'utf8');

group('matrixCsvSynchronization', {
  implementationCellsVerbatimEqual: mp[1] === r[3],
  evidenceCellsVerbatimEqual: mp[2] === r[7],
  statusCellsVerbatimEqual: mp[3] === r[8],
  classificationPartiallyImplemented: r[9] === 'Partially implemented' && artifact.includes('Partially implemented'),
});

const mig0106 = readFileSync('db/migrations/0106_legal_workflow_foundation.sql', 'utf8');
const mig0111 = readFileSync('db/migrations/0111_signature_operations_foundation.sql', 'utf8');
const svc = readFileSync('lib/legal-workflow/signature-service.ts', 'utf8');
const prov = readFileSync('lib/legal-workflow/signature-provider.ts', 'utf8');

group('schemaFacts', {
  validationStatusEnumExact: mig0106.includes("validation_status in ('pending_render_validation','validated','invalid','overlaps_operative_text')"),
  defaultPendingRenderValidation: mig0106.includes("default 'pending_render_validation'"),
  coordinateUnitCheck0111: mig0111.includes("coordinate_unit in ('pdf_point','pixel')"),
  coordinateOriginCheck0111: mig0111.includes("coordinate_origin in ('bottom_left','top_left')"),
  pageRotationCheck0111: mig0111.includes('page_rotation in (0,90,180,270)'),
  coordinateUnitDefaultPdfPoint: mig0111.includes("coordinate_unit text not null default 'pdf_point'"),
  originDefaultBottomLeft: mig0111.includes("coordinate_origin text not null default 'bottom_left'"),
});

group('serviceBehaviorFacts', {
  insertPendingRenderValidationLiteral: svc.includes("'pending_render_validation'"),
  insertSignatureFieldsPresent: svc.includes('insert into signature_fields'),
  unknownRecipientThrow: prov.includes('signature field references unknown recipient'),
  unknownDocumentThrow: prov.includes('signature field references unknown document'),
  positiveDimensionsThrow: prov.includes('signature field dimensions must be positive'),
});

const provTest = readFileSync('tests/unit/signature-provider.test.ts', 'utf8');

group('testCoverageAndNegativeSpace', {
  adapterTestUnknownRecipient: provTest.includes('/unknown recipient/'),
  adapterTestUnknownDocument: provTest.includes('/unknown document/'),
  noOverlapOutcomeTests: (() => { try { execSync('grep -rln overlaps_operative_text tests/ 2>/dev/null', { stdio: 'pipe' }).toString().trim(); return execSync('grep -rl overlaps_operative_text tests/ 2>/dev/null', { stdio: 'pipe' }).toString().trim() === ''; } catch { return true; } })(),
  noCoordinateMetadataAssertions: !/expect[^;]*coordinate_unit/i.test(readFileSync('tests/unit/signature-service.test.ts', 'utf8')),
  evidenceDisclosesNoExactPersistedAssertions: mp[2].includes('no committed test asserts exact persisted field type'),
  allThreeInventoryFilesExist: ['tests/unit/signature-provider.test.ts','tests/unit/signature-service.test.ts','tests/unit/contractor-signing-isolation.test.ts'].every((f) => { try { return readFileSync(f, 'utf8').length > 0; } catch { return false; } }),
});

group('honestStatus', {
  statusSchemaFoundationOnly: mp[3].includes('Schema/service foundation only'),
  statusDisclosesServiceLevelConsistency: mp[3].includes('service-level rather than database-enforced'),
  statusFinalValidationMissing: mp[3].includes('validation is missing'),
});

out.overallPass = out.controlCounts.failed === 0;
const json = JSON.stringify(out, null, 2);
console.log(json);
writeFileSync('lane-evidence/dana/probe-field-mapping-delta-positive-output.json', json + '\n');
process.exit(out.overallPass ? 0 : 1);
