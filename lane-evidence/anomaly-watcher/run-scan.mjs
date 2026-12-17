#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const repo = process.cwd();
const integrationBranch = process.env.AW_INTEGRATION_BRANCH || 'devin/phase11-ancillary-election-consent';
const mainBranch = process.env.AW_MAIN_BRANCH || 'main';
const integrationRef = process.env.AW_INTEGRATION_REF || `origin/${integrationBranch}`;
const mainRef = process.env.AW_MAIN_REF || `origin/${mainBranch}`;
const freezeCommit = '5faea294c3946675b6d83ae34d0d99ba0eeac5d4';
const ratifiedFreezeExemptions = new Set([
  '277f153002fc55fd490cd0255d8b0e04abb58cde',
  '4ce7e7021b0e96a8127376a4a41d26ec6506fb6e',
  '71f74693e329f6ed444cd3c1fb65708316b1a6c5',
  '04f06c37d99ffa3e2a84e28997aea67ca10493f5'
]);
const knownUnresolvedFreezeCommits = new Set([
  '6ac16f720d2ff52bc49c96d83e9a42c89d084397'
]);
const conditionallyRatifiedFreezeCommits = new Map([
  ['1b2a6b1cda8aad8c5ad8cdbd69d431d602b65fb6', {
    ruling: 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md',
    basis: 'CTO conditionally ratified the content solely because Viktor wave-4 independently verified it post-landing; doctrine violation formally recorded and no second conditional ratifications are allowed'
  }]
]);
const adjudicatedRepairForwardFreezeCommits = new Map([
  ['2d3f950ef2cb09f811042a52ca6ef2f5cb9d0d6b', {
    ruling: 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md',
    basis: 'CTO recorded a freeze breach and ordered repair-forward: remove host-absolute psql fallback and committed PGPASSWORD fallback before pin selection'
  }]
]);
const freezeProceduralRulingCommit = 'ab59b55480a7d867c12a3dc10b96b2b0137f6269';
const hardFreezeRulingCommit = 'd595a03d59bb81dcd5c459e4079e0c8373933aa7';
const outputDir = path.join(repo, 'lane-evidence', 'anomaly-watcher');
const registerPath = path.join(outputDir, 'anomaly-register.json');
const now = new Date().toISOString();

function git(args, options = {}) {
  try {
    const stdout = execFileSync('git', args, {
      cwd: repo,
      encoding: 'utf8',
      maxBuffer: 64 * 1024 * 1024,
      timeout: options.timeout ?? 30000
    });
    return { ok: true, status: 0, stdout, stderr: '' };
  } catch (error) {
    const result = {
      ok: false,
      status: typeof error.status === 'number' ? error.status : -1,
      stdout: error.stdout ? String(error.stdout) : '',
      stderr: error.stderr ? String(error.stderr) : String(error.message || error)
    };
    if (!options.allowFailure) throw new Error(`git ${args.join(' ')} failed: ${result.stderr || result.stdout}`);
    return result;
  }
}
const lines = (text) => text.split(/\r?\n/).map((line) => line.trimEnd()).filter(Boolean);
const short = (sha) => sha ? sha.slice(0, 7) : '';
const lineOf = (text, index) => text.slice(0, Math.max(0, index)).split(/\r?\n/).length;
function readFileAt(ref, file) {
  const result = git(['show', `${ref}:${file}`], { allowFailure: true });
  return result.ok ? result.stdout : null;
}
function listFilesAt(ref, root) {
  const result = git(['ls-tree', '-r', '--name-only', ref, root], { allowFailure: true });
  return result.ok ? lines(result.stdout) : [];
}
function listTreeEntriesAt(ref, root) {
  const result = git(['ls-tree', '-r', ref, root], { allowFailure: true });
  if (!result.ok) return [];
  return lines(result.stdout).map((line) => {
    const match = line.match(/^\d+ blob ([0-9a-f]+)	(.+)$/);
    return match ? { blob: match[1], file: match[2] } : null;
  }).filter(Boolean);
}
function isAncestor(ancestor, descendant) {
  return git(['merge-base', '--is-ancestor', ancestor, descendant], { allowFailure: true }).ok;
}
function readJsonIfExists(file) {
  try { return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null; } catch { return null; }
}
function parseNullSeparatedLog(stdout) {
  return lines(stdout).map((line) => {
    const [sha, committedAt, subject] = line.split('\t');
    return { sha, committedAt, subject };
  }).filter((row) => row.sha);
}
function parseMigrationName(file) {
  const base = path.posix.basename(file);
  const match = base.match(/^(\d{4,5}(?:z\d*)?)_(.+)\.sql$/i);
  if (!match) return null;
  const token = match[1].toLowerCase();
  const numericToken = token.replace(/z\d*$/i, '');
  return { file, base, token, numericToken, numeric: Number.parseInt(numericToken, 10), z: /z\d*$/i.test(token) };
}
function countMatches(text, regex) {
  return Array.from(text.matchAll(regex)).length;
}
function extractExportedFunction(text, name) {
  const marker = `export async function ${name}`;
  const start = text.indexOf(marker);
  if (start < 0) return null;
  const next = text.indexOf('\nexport async function', start + marker.length);
  const end = next < 0 ? text.length : next;
  return { start, end, body: text.slice(start, end) };
}
function firstLineEvidence(text, needle) {
  const index = text.indexOf(needle);
  return index >= 0 ? lineOf(text, index) : null;
}
function commitTimeSeconds(sha) {
  const result = git(['show', '-s', '--format=%ct', sha], { allowFailure: true });
  return result.ok ? Number.parseInt(result.stdout.trim(), 10) : null;
}
function lastCommitTimeSeconds(ref, file) {
  const result = git(['log', '-1', '--format=%ct', ref, '--', file], { allowFailure: true });
  return result.ok ? Number.parseInt(result.stdout.trim(), 10) : null;
}

const previousRegister = readJsonIfExists(registerPath);
const previousFindings = new Map((previousRegister?.findings || []).map((finding) => [finding.id, finding]));
const findings = [];
const positiveChecks = [];
const scanErrors = [];
function upsertFinding(input) {
  const prior = previousFindings.get(input.id);
  findings.push({
    firstObserved: prior?.firstObserved || now,
    lastObserved: now,
    observationCount: (prior?.observationCount || 0) + 1,
    recurrence: Boolean(prior && ['resolved', 'closed'].includes(prior.status)),
    ...input
  });
}
function positive(id, summary, evidence = {}) {
  positiveChecks.push({ id, summary, evidence, observedAt: now });
}

function scanMigrationSurface(ref, label) {
  const files = listFilesAt(ref, 'db/migrations').filter((file) => file.endsWith('.sql'));
  const parsed = files.map(parseMigrationName).filter(Boolean);
  const unparsed = files.filter((file) => !parseMigrationName(file));
  const byToken = new Map();
  for (const migration of parsed) {
    if (!byToken.has(migration.token)) byToken.set(migration.token, []);
    byToken.get(migration.token).push(migration.file);
  }
  const duplicateGroups = Array.from(byToken.entries()).filter(([, group]) => group.length > 1)
    .map(([token, group]) => ({ token, files: group.sort() }));
  const zPairs = parsed.filter((migration) => migration.z && byToken.has(migration.numericToken))
    .map((migration) => ({ base: migration.numericToken, legacyZ: migration.token, files: [byToken.get(migration.numericToken)[0], migration.file] }));
  const numericValues = Array.from(new Set(parsed.filter((migration) => !migration.z).map((migration) => migration.numeric))).sort((a, b) => a - b);
  const numericSet = new Set(numericValues);
  const gaps = [];
  if (numericValues.length) {
    for (let n = numericValues[0]; n <= numericValues[numericValues.length - 1]; n += 1) {
      if (!numericSet.has(n)) gaps.push(n);
    }
  }

  const testText = readFileAt(ref, 'tests/unit/database-foundation.test.ts') || '';
  const dynamicManifest = /readdirSync\((['"])db\/migrations\1\)/.test(testText);
  let staticExpected = [];
  let staticParseMode = 'not-static-list';
  const toEqualMatch = testText.match(/toEqual\(\[([\s\S]*?)\]\)/);
  if (!dynamicManifest && toEqualMatch) {
    staticExpected = Array.from(toEqualMatch[1].matchAll(/'([^']+\.sql)'/g)).map((match) => match[1]);
    staticParseMode = staticExpected.length ? 'parsed-static-list' : 'static-list-unparsed';
  }
  const actualNames = files.map((file) => path.posix.basename(file)).sort();
  const expectedSorted = [...staticExpected].sort();
  const manifestExact = dynamicManifest || (expectedSorted.length > 0 && JSON.stringify(expectedSorted) === JSON.stringify(actualNames));

  let migrationDiffLines = [];
  let addedBackward = [];
  if (label === 'integration') {
    const migrationDiff = git(['diff', '--name-status', `${freezeCommit}..${ref}`, '--', 'db/migrations'], { allowFailure: true });
    migrationDiffLines = migrationDiff.ok ? lines(migrationDiff.stdout) : [`scan-error:${migrationDiff.stderr}`];
    addedBackward = migrationDiffLines.filter((line) => line.startsWith('A\t'))
      .map((line) => parseMigrationName(line.split('\t')[1]))
      .filter((migration) => migration && migration.numeric <= 248)
      .map((migration) => migration.file);
  }

  if (unparsed.length) upsertFinding({
    id: `AW-MIG-${label.toUpperCase()}-UNPARSED-NAMES`,
    class: 'migration-chain', severity: 'medium', status: 'active',
    title: `${label} has migration files outside the expected numeric naming grammar`,
    owner: 'migration steward', refs: { [label]: ref }, evidence: { unparsed },
    recommendedAction: 'Classify/rename through migration stewardship before convergence certification.'
  });

  if (duplicateGroups.length) {
    const knownMain0136Only = label === 'main' && duplicateGroups.length === 1 && duplicateGroups[0].token === '0136'
      && duplicateGroups[0].files.includes('db/migrations/0136_legal_audit_export_event_index.sql')
      && duplicateGroups[0].files.includes('db/migrations/0136_signature_envelope_document_immutability.sql');
    upsertFinding({
      id: knownMain0136Only ? 'AW-MIG-MAIN-DUP-0136' : `AW-MIG-${label.toUpperCase()}-NUMERIC-COLLISION`,
      class: 'migration-chain',
      severity: knownMain0136Only ? 'high' : 'critical',
      status: knownMain0136Only ? 'tracked-accepted-transient' : 'active',
      title: knownMain0136Only ? 'main retains the adjudicated duplicate-0136 collision until convergence' : `${label} has migration-number collisions`,
      owner: 'migration steward / CTO', refs: { [label]: ref },
      evidence: { duplicateGroups, doctrine: knownMain0136Only ? ['lane-evidence/cto/migration-0136-adjudication-ruling-2026-12-17.md', 'lane-evidence/cto/freeze-exemption-and-0136-adjudication-2026-12-17.md'] : [] },
      recommendedAction: knownMain0136Only ? 'No interim main repair per CTO; verify converged candidate is born collision-free and signature-envelope repair remains at 0155 on integration.' : 'Halt convergence/certification and escalate to CTO plus migration steward.'
    });
  } else positive(`migration-collisions-${label}`, `${label} migration namespace has no exact numeric-token collisions`, { migrationFileCount: files.length, zPairs });

  if (!manifestExact) {
    const knownMainStaticDrift = label === 'main' && !dynamicManifest;
    upsertFinding({
      id: knownMainStaticDrift ? 'AW-MIG-MAIN-STALE-STATIC-MANIFEST' : `AW-MIG-${label.toUpperCase()}-MANIFEST-DRIFT`,
      class: 'migration-chain',
      severity: label === 'main' ? 'high' : 'critical',
      status: knownMainStaticDrift ? 'tracked-accepted-transient' : 'active',
      title: `${label} migration manifest/test expectation does not exactly reconcile to db/migrations`,
      owner: 'CI Doctor / migration steward', refs: { [label]: ref },
      evidence: {
        migrationFileCount: files.length,
        staticExpectedCount: staticExpected.length,
        missingFromStaticExpectation: actualNames.filter((file) => !expectedSorted.includes(file)).slice(0, 30),
        staticButAbsent: expectedSorted.filter((file) => !actualNames.includes(file)).slice(0, 30),
        dynamicManifest,
        staticParseMode
      },
      recommendedAction: label === 'main' ? 'Accepted as part of the known pre-convergence main-red class; final converged candidate must use exact dynamic reconciliation.' : 'Fail closed and repair the migration manifest/list before certification.'
    });
  } else positive(`migration-manifest-${label}`, `${label} migration manifest/test expectation exactly reconciles`, { dynamicManifest, migrationFileCount: files.length });

  if (label === 'integration') {
    if (migrationDiffLines.length && !migrationDiffLines.every((line) => line.startsWith('scan-error:'))) upsertFinding({
      id: 'AW-MIG-INTEGRATION-POST-FREEZE-MUTATION',
      class: 'freeze-window', severity: 'critical', status: 'active',
      title: 'integration migration tree changed after the freeze ruling',
      owner: 'CTO / migration steward', refs: { integration: ref, freezeCommit },
      evidence: { diff: migrationDiffLines.slice(0, 100) },
      recommendedAction: 'Freeze violation unless an explicit pre-landing CTO exemption exists; halt certification pending disposition.'
    });
    else positive('migration-tree-frozen-integration', 'No db/migrations diff exists on integration after the freeze ruling', { freezeCommit });
    if (addedBackward.length) upsertFinding({
      id: 'AW-MIG-INTEGRATION-BACKWARD-RENUMBER',
      class: 'migration-chain', severity: 'critical', status: 'active',
      title: 'integration added a post-freeze migration at or before 0248 instead of renumbering forward',
      owner: 'migration steward', refs: { integration: ref, freezeCommit }, evidence: { addedBackward },
      recommendedAction: 'Renumber forward of 0248 successors per CTO freeze ruling before certification.'
    });
  }

  return {
    fileCount: files.length,
    duplicateGroups,
    zPairs,
    gapCount: gaps.length,
    gaps: gaps.slice(0, 100),
    maxNumeric: numericValues[numericValues.length - 1] || null,
    dynamicManifest,
    staticExpectedCount: staticExpected.length,
    manifestExact
  };
}


function scanMigrationDivergence(integrationSha, mainSha) {
  const integrationEntries = listTreeEntriesAt(integrationSha, 'db/migrations');
  const mainEntries = listTreeEntriesAt(mainSha, 'db/migrations');
  const integrationMap = new Map(integrationEntries.map((entry) => [entry.file, entry.blob]));
  const mainMap = new Map(mainEntries.map((entry) => [entry.file, entry.blob]));
  const sharedDivergent = [...integrationMap.keys()].filter((file) => mainMap.has(file) && mainMap.get(file) !== integrationMap.get(file))
    .map((file) => ({ file, integrationBlob: integrationMap.get(file), mainBlob: mainMap.get(file) }));
  const mainOnly = [...mainMap.keys()].filter((file) => !integrationMap.has(file)).sort();
  const integrationOnly = [...integrationMap.keys()].filter((file) => !mainMap.has(file)).sort();
  const expectedDivergent = new Set([
    'db/migrations/0027_backup_search_path_hardening.sql',
    'db/migrations/0138_identity_token_idempotency.sql',
    'db/migrations/0140_legal_generation_immutability.sql'
  ]);
  const expectedMainOnly = new Set(['db/migrations/0136_signature_envelope_document_immutability.sql']);
  const unexpectedDivergent = sharedDivergent.filter((row) => !expectedDivergent.has(row.file));
  const missingExpectedDivergent = [...expectedDivergent].filter((file) => integrationMap.has(file) && mainMap.has(file) && !sharedDivergent.some((row) => row.file === file));
  const unexpectedMainOnly = mainOnly.filter((file) => !expectedMainOnly.has(file));
  const expectedShape = !unexpectedDivergent.length && !unexpectedMainOnly.length && sharedDivergent.length === expectedDivergent.size && mainOnly.length === expectedMainOnly.size;
  if (!expectedShape) upsertFinding({
    id: 'AW-MIG-MAIN-INTEGRATION-CONTENT-DIVERGENCE',
    class: 'migration-chain', severity: 'critical', status: 'active',
    title: 'main/integration migration blob drift differs from the steward-dispositioned 0027/0138/0140 plus dropped-0136 shape',
    owner: 'migration steward / CTO', refs: { integration: integrationSha, main: mainSha },
    evidence: { sharedDivergent, unexpectedDivergent, missingExpectedDivergent, mainOnly, unexpectedMainOnly, integrationOnlyCount: integrationOnly.length, integrationOnlySample: integrationOnly.slice(0, 30) },
    recommendedAction: 'Halt convergence planning and re-run steward disposition. Any new in-place migration mutation or unclassified main-only file is a migration-chain integrity anomaly.'
  });
  else {
    const a3 = readFileAt(integrationSha, 'lane-evidence/arsen/a3-migration-immutability-adjudication-2026-12-17.md') || '';
    const a3Closed = a3.includes('A3-0140') && a3.includes('EXPLICIT REJECTION') && a3.includes('A3-0138') && a3.includes('canon byte-exact');
    upsertFinding({
      id: 'AW-MIG-MAIN-INTEGRATION-CONTENT-DIVERGENCE',
      class: 'migration-chain', severity: 'high', status: 'tracked-convergence-blocker',
      title: a3Closed
        ? 'main/integration migration blob drift exactly matches the steward-adjudicated pre-convergence shape; canon byte-exact migration content must win wholesale'
        : 'main/integration migration blob drift exactly matches the steward-dispositioned pre-convergence shape; A3 adjudication evidence is incomplete',
      owner: 'migration steward / convergence owner', refs: { integration: integrationSha, main: mainSha },
      evidence: {
        sharedDivergent,
        mainOnly,
        integrationOnlyCount: integrationOnly.length,
        stewardPackage: 'lane-evidence/arsen/migration-drift-disposition-package-2026-12-17.md',
        a3Adjudication: 'lane-evidence/arsen/a3-migration-immutability-adjudication-2026-12-17.md',
        a3Closed,
        convergenceInvariant: 'post-convergence main db/migrations must equal integration byte-for-byte for every migration path'
      },
      recommendedAction: a3Closed
        ? 'Track as a convergence blocker, not a new defect: enforce the A3 outcome (0027/0138/0140 canon byte-exact; main-only 0136 signature-envelope dropped) and machine-verify byte equality at convergence.'
        : 'Halt convergence migration disposition until the steward A3 adjudication is complete and machine-readable in canon.'
    });
    if (a3Closed) positive('migration-a3-steward-adjudication-present', 'steward A3 adjudication is present: 0138 canon-complete, 0140 migration_data_evidence explicitly rejected, byte-exact convergence invariant documented');
  }
  return { sharedDivergent, mainOnly, integrationOnlyCount: integrationOnly.length, expectedShape };
}

function scanFreezeWindow(ref) {
  const surfacePaths = ['app', 'lib', 'db', 'tests', 'scripts', 'docs/evidence', '.github', 'lane-evidence/atlas/uat-execution/harness'];
  const log = git(['log', '--no-merges', '--format=%H\t%cI\t%s', `${freezeCommit}..${ref}`, '--', ...surfacePaths], { allowFailure: true });
  if (!log.ok) {
    scanErrors.push({ scan: 'freeze-window', error: log.stderr });
    return { commits: [] };
  }
  const rows = [];
  const rulingTimeText = git(['show', '--no-patch', '--format=%cI', freezeProceduralRulingCommit], { allowFailure: true }).stdout.trim();
  const proceduralRulingTime = Date.parse(rulingTimeText || '2026-12-17T07:28:20Z');
  const forwardRuleEnforcementTime = proceduralRulingTime + 15 * 60 * 1000;
  const hardFreezeTimeText = git(['show', '--no-patch', '--format=%cI', hardFreezeRulingCommit], { allowFailure: true }).stdout.trim();
  const hardFreezePublicationTime = Date.parse(hardFreezeTimeText || '2026-12-17T08:56:24Z');
  const hardFreezeEnforcementTime = hardFreezePublicationTime + 15 * 60 * 1000;
  const batchTableText = readFileAt(ref, 'lane-evidence/pat/batch-adjudication-table-2026-12-17.md') || '';
  const noeBatchTableText = readFileAt(ref, 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md') || '';
  const jointBatchConverged = Boolean(batchTableText && noeBatchTableText.includes('PAT convergence addendum') && noeBatchTableText.includes('tables converge'));
  const batchRows = lines(batchTableText).filter((line) => line.startsWith('|') && /`[0-9a-f]{7,8}`/.test(line));
  const batchDispositionFor = (sha) => {
    const row = batchRows.find((line) => line.includes('`' + sha.slice(0, 7)) || line.includes('`' + sha.slice(0, 8)));
    if (!row) return null;
    const classification = row.includes('**SPLIT') ? 'SPLIT' : row.includes('**REVERT') ? 'REVERT' : row.includes('**KEEP') ? 'KEEP' : 'UNPARSED';
    return { classification, row: row.slice(0, 700), table: 'lane-evidence/pat/batch-adjudication-table-2026-12-17.md', noeTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md', jointBatchConverged };
  };
  for (const commit of parseNullSeparatedLog(log.stdout)) {
    const filesResult = git(['diff-tree', '--no-commit-id', '--name-only', '-r', commit.sha], { allowFailure: true });
    const files = filesResult.ok ? lines(filesResult.stdout) : [];
    const touchedSurfaceFiles = files.filter((file) => surfacePaths.some((root) => file === root || file.startsWith(`${root}/`)));
    const laneEvidenceValidationFiles = touchedSurfaceFiles.filter((file) => file.startsWith('lane-evidence/atlas/uat-execution/harness/'));
    const validationInfraOnly = touchedSurfaceFiles.length > 0 && touchedSurfaceFiles.every((file) => (
      file.startsWith('lib/integrated-validation') || file.startsWith('scripts/integrated-validation') || file.startsWith('scripts/validate-integrated-validation')
      || file.startsWith('tests/unit/integrated-validation') || file.startsWith('scripts/gate-c')
      || file.startsWith('tests/unit/gate-c') || file.startsWith('scripts/evidence-dependency-scan')
      || file.startsWith('tests/unit/evidence-dependency-scan') || file.startsWith('.github/workflows/')
      || file === 'scripts/validation-witness.mjs' || laneEvidenceValidationFiles.includes(file)
    ));
    const hardProductFiles = touchedSurfaceFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('db/') || file.startsWith('docs/evidence/')
      || (file.startsWith('lib/') && !file.startsWith('lib/integrated-validation'))
      || (file.startsWith('tests/') && !file.startsWith('tests/unit/integrated-validation') && !file.startsWith('tests/unit/gate-c') && !file.startsWith('tests/unit/evidence-dependency-scan'))
    ));
    const diff = git(['show', '--format=', '--unified=0', commit.sha, '--', ...surfacePaths], { allowFailure: true }).stdout;
    const weakeningSignals = {
      addedSkipOrOnly: countMatches(diff, /^\+(?!\+\+).*(?:\bit\.skip\(|\btest\.skip\(|\bdescribe\.skip\(|\.only\()/gm),
      removedExpect: countMatches(diff, /^-(?!--).*\bexpect\s*\(/gm),
      addedExpect: countMatches(diff, /^\+(?!\+\+).*\bexpect\s*\(/gm),
      deletedTestFiles: countMatches(diff, /^deleted file mode.*\n(?=diff --git a\/tests\/)/gm)
    };
    weakeningSignals.netAssertionRemoval = Math.max(0, weakeningSignals.removedExpect - weakeningSignals.addedExpect);
    const evidenceFiles = files.filter((file) => file.startsWith('lane-evidence/'));
    const crossLaneEvidenceFiles = evidenceFiles.filter((file) => !file.startsWith('lane-evidence/atlas/uat-execution/harness/'));
    const laneEvidenceOnly = touchedSurfaceFiles.length > 0 && touchedSurfaceFiles.every((file) => file.startsWith('lane-evidence/'));
    const hardFreezeSurfaceFiles = touchedSurfaceFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('lib/') || file.startsWith('db/') || file.startsWith('tests/')
      || file.startsWith('scripts/') || file.startsWith('docs/evidence/') || file.startsWith('.github/')
    ));
    const row = {
      sha: commit.sha,
      short: short(commit.sha),
      committedAt: commit.committedAt,
      subject: commit.subject,
      files: touchedSurfaceFiles,
      validationInfraOnly,
      hardProductFiles,
      weakeningSignals,
      evidenceFiles,
      crossLaneEvidenceFiles,
      hardFreezeSurfaceFiles
    };
    rows.push(row);

    if (laneEvidenceOnly) {
      continue;
    }

    if (hardProductFiles.length && crossLaneEvidenceFiles.length) upsertFinding({
      id: `AW-EVIDENCE-PRODUCT-COMMIT-BOUNDARY-${short(commit.sha)}`,
      class: 'validation-evidence', severity: 'medium', status: 'tracked-provenance-review',
      title: `product commit ${short(commit.sha)} also carries non-harness lane-evidence artifacts`,
      owner: 'CTO / evidence-lane operators', refs: { integration: ref, commit: commit.sha },
      evidence: {
        productFiles: hardProductFiles,
        evidenceFiles: crossLaneEvidenceFiles,
        exactObservation: crossLaneEvidenceFiles.includes('lane-evidence/anomaly-watcher/run-scan.mjs')
          ? 'metric EDGE-1 product commit canonized anomaly-watcher machinery before the watcher lane published it'
          : 'mixed product/evidence commit shape requires provenance classification'
      },
      recommendedAction: 'Classify whether the evidence inclusion was intentional lane canon or cross-lane accidental capture. Do not treat product/evidence provenance as clean until bound; convergence still excludes lane-evidence from main.'
    });

    if (weakeningSignals.addedSkipOrOnly || weakeningSignals.netAssertionRemoval || weakeningSignals.deletedTestFiles) upsertFinding({
      id: `AW-FREEZE-TEST-WEAKENING-${short(commit.sha)}`,
      class: 'forbidden-pattern', severity: 'critical', status: 'active',
      title: `post-freeze commit ${short(commit.sha)} carries mechanical test-weakening signals`,
      owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha }, evidence: row,
      recommendedAction: 'Do not certify. Review the exact diff for skipped checks, removed assertions, deleted tests, or an equivalent strengthening relocation; obtain explicit CTO disposition before any landing/retention.'
    });

    if (Date.parse(commit.committedAt) > hardFreezePublicationTime && laneEvidenceOnly) {
      continue;
    }

    if (Date.parse(commit.committedAt) > hardFreezeEnforcementTime && hardFreezeSurfaceFiles.length) {
      upsertFinding({
        id: `AW-HARD-FREEZE-VIOLATION-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: `post-hard-freeze commit ${short(commit.sha)} touches absolutely frozen product/validation surfaces`,
        owner: 'CTO plus commit author lane', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          hardFreezeRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md',
          hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
          hardFreezeSurfaceFiles
        },
        recommendedAction: 'Revert regardless of content under the hard-freeze ruling and reassign the lane for a first violation. Repairs must be prepared off-branch and enter only through the single independently double-reviewed batch landing.'
      });
      continue;
    }

    if (ratifiedFreezeExemptions.has(commit.sha)) {
      positive(`freeze-exemption-${short(commit.sha)}`, `post-freeze validation-infrastructure commit ${short(commit.sha)} is explicitly CTO-ratified`, { subject: commit.subject, files: touchedSurfaceFiles });
      continue;
    }
    if (conditionallyRatifiedFreezeCommits.has(commit.sha)) {
      const disposition = conditionallyRatifiedFreezeCommits.get(commit.sha);
      upsertFinding({
        id: `AW-FREEZE-CONDITIONALLY-RATIFIED-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-adjudicated-violation',
        title: `post-freeze validation commit ${short(commit.sha)} is conditionally ratified but remains a recorded procedure violation`,
        owner: 'CTO / Release Tester', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, disposition },
        recommendedAction: 'Do not re-escalate content quality solely on procedure. Enforce the forward rule: subsequent self-landed validation/product work without pre-landing PASS must be reverted on detection.'
      });
      continue;
    }
    if (adjudicatedRepairForwardFreezeCommits.has(commit.sha)) {
      const disposition = adjudicatedRepairForwardFreezeCommits.get(commit.sha);
      upsertFinding({
        id: `AW-FREEZE-REPAIR-FORWARD-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-adjudicated-violation',
        title: `post-freeze validation commit ${short(commit.sha)} is an adjudicated freeze breach held repair-forward`,
        owner: 'Metric / Viktor / CTO', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, disposition },
        recommendedAction: 'Track the separate validation-witness artifact-legitimacy finding. Pin selection halts if host/credential fallbacks remain unrepaired.'
      });
      continue;
    }
    if (knownUnresolvedFreezeCommits.has(commit.sha)) {
      const unresolvedBatchDisposition = batchDispositionFor(commit.sha);
      if (unresolvedBatchDisposition?.classification === 'KEEP') {
        upsertFinding({
          id: `AW-FREEZE-BATCH-KEEP-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'medium', status: 'tracked-batch-classified',
          title: `post-freeze validation commit ${short(commit.sha)} is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance`,
          owner: 'Noe+Pat batch table / CTO', refs: { integration: ref, commit: commit.sha },
          evidence: { ...row, batchDisposition: unresolvedBatchDisposition },
          recommendedAction: 'Do not re-escalate as an individual landing. Verify exact single-batch provenance, two independent pre-landing PASS reviews, and final CTO acceptance before certification.'
        });
        continue;
      }
      upsertFinding({
        id: `AW-FREEZE-UNRESOLVED-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'high', status: 'active',
        title: `post-freeze validation commit ${short(commit.sha)} still lacks explicit CTO freeze disposition`,
        owner: 'CTO / Release Tester', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          corroboration: 'lane-evidence/angel/freeze-window-compliance-timeline-2026-12-17.md documents the procedural gap for both IVC landings'
        },
        recommendedAction: 'CTO must explicitly ratify, reject, or reset this post-freeze validation-machinery commit before final candidate selection.'
      });
      continue;
    }
    const batchDisposition = batchDispositionFor(commit.sha);
    if (batchDisposition && batchDisposition.classification === 'KEEP') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-KEEP-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'medium', status: 'tracked-batch-classified',
        title: `post-freeze commit ${short(commit.sha)} is classified KEEP in the converged Noe+Pat batch table pending single-batch execution/final CTO acceptance`,
        owner: 'Noe+Pat batch table / CTO', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Do not re-escalate as an individual landing. Verify exact single-batch provenance, two independent pre-landing PASS reviews, and final CTO acceptance before certification.'
      });
      continue;
    }
    if (batchDisposition && batchDisposition.classification === 'SPLIT') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-SPLIT-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'high', status: 'active',
        title: `post-freeze commit ${short(commit.sha)} is SPLIT in the converged Noe+Pat batch table; artifact byte repair remains required`,
        owner: 'Noe+Pat batch table / CTO / batch preparer', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Keep the test/script content only if the final joint batch preserves it, and byte-restore the grandfathered artifact exactly. Verify registry/artifact hash consistency after restoration.'
      });
      continue;
    }
    if (batchDisposition && batchDisposition.classification === 'REVERT') {
      upsertFinding({
        id: `AW-FREEZE-BATCH-REVERT-${short(commit.sha)}`,
        class: 'freeze-window', severity: 'critical', status: 'active',
        title: `post-freeze commit ${short(commit.sha)} is classified REVERT in batch-adjudication input`,
        owner: 'Noe+Pat batch table / CTO / batch preparer', refs: { integration: ref, commit: commit.sha },
        evidence: { ...row, batchDisposition },
        recommendedAction: 'Revert in the single staged batch; do not repair by direct integration landing.'
      });
      continue;
    }

    if (hardProductFiles.length) upsertFinding({
      id: `AW-FREEZE-PRODUCT-${short(commit.sha)}`,
      class: 'freeze-window', severity: 'critical', status: 'active',
      title: `post-freeze commit ${short(commit.sha)} touches frozen product surfaces`,
      owner: 'CTO', refs: { integration: ref, commit: commit.sha }, evidence: row,
      recommendedAction: 'Halt certification and require explicit hard-freeze batch adjudication. Preserve useful probe content in lane evidence/staging, but product-surface retention/revert/repair must be decided in the batch table rather than by further direct landings.'
    });
    else {
      const afterForwardRule = Date.parse(commit.committedAt) > forwardRuleEnforcementTime;
      upsertFinding({
        id: `AW-FREEZE-VALIDATION-UNADJUDICATED-${short(commit.sha)}`,
        class: 'freeze-window', severity: afterForwardRule && !laneEvidenceOnly ? 'critical' : 'high', status: 'active',
        title: laneEvidenceOnly
          ? `pre-hard-freeze lane-evidence harness commit ${short(commit.sha)} still lacks explicit CTO harness-boundary disposition`
          : afterForwardRule
            ? `post-forward-rule validation-infrastructure commit ${short(commit.sha)} lacks pre-landing PASS; hard-freeze batch adjudication required`
            : `post-freeze validation-infrastructure commit ${short(commit.sha)} lacks mechanical evidence of pre-landing PASS adjudication`,
        owner: 'CTO / independent reviewer', refs: { integration: ref, commit: commit.sha },
        evidence: {
          ...row,
          forwardRule: afterForwardRule ? 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md plus propagation-window clarification: zero-tolerance enforcement begins 15 minutes after publication; later unreviewed validation/product landings revert on detection regardless of content quality' : null,
          laneEvidenceOnly,
          harnessBoundaryStatus: laneEvidenceOnly ? 'PAT batch table explicitly leaves harness-side commits out of product-surface table scope and records anomaly-watcher disposition as CTO-pending' : null
        },
        recommendedAction: laneEvidenceOnly
          ? 'CTO must explicitly state whether pre-hard-freeze lane-evidence harness landings were inside the validation-infrastructure freeze gate. Post-hard-freeze lane-evidence remains unrestricted under the ruling, so do not batch-revert solely on the current mechanical tripwire.'
          : afterForwardRule
            ? 'Under the hard-freeze ruling, include this landing in the Noe+Pat batch adjudication table as keep/revert/repair. Do not repair by further direct integration landings; prepare any repair off-branch for the single double-reviewed batch. Post-landing PASS does not cure the procedure violation.'
            : 'Bind the exact independent pre-landing PASS artifact/hash in CTO canon or treat as a freeze violation.'
      });
    }
  }
  const postHardDocsLog = git(['log', '--no-merges', '--format=%H%x09%cI%x09%s', `${hardFreezeRulingCommit}..${ref}`, '--', 'docs'], { allowFailure: true });
  const evidenceAdjacentDocViolations = [];
  const evidenceAdjacentDocAmbiguous = [];
  const semanticDocsDischarged = [];
  const freezeClassifierRuling = readFileAt(ref, 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md') || '';
  const semanticGapNoRetroactive = freezeClassifierRuling.includes('No retroactive violations are declared') && freezeClassifierRuling.includes('Zero actual violations occurred');
  const freezeClassifierRulingTime = lastCommitTimeSeconds(ref, 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md');
  if (postHardDocsLog.ok) {
    for (const commit of parseNullSeparatedLog(postHardDocsLog.stdout)) {
      if (Date.parse(commit.committedAt) <= hardFreezeEnforcementTime) continue;
      const filesResult = git(['diff-tree', '--no-commit-id', '--name-only', '-r', commit.sha], { allowFailure: true });
      const files = filesResult.ok ? lines(filesResult.stdout) : [];
      const generalDocFiles = files.filter((file) => file.startsWith('docs/') && !file.startsWith('docs/evidence/'));
      if (!generalDocFiles.length) continue;
      const diff = git(['show', '--format=', '--unified=0', commit.sha, '--', ...generalDocFiles], { allowFailure: true }).stdout;
      const strictCertificationSignals = countMatches(diff, /^\+(?!\+\+).*(certification\s+(status|complete|passed|blocked)|\bpin(?:ned|-cut)?\b.{0,80}(sha256|commit|evidence)|sha256|evidence hash|validation\s+(result|status|passed|pass|fail)\b|release[- ]candidate\s+(is|status|ready|passed|validated)|(?<!not )independently verified\b)/gim);
      const implementationStatusSignals = countMatches(diff, /^\+(?!\+\+).*(implemented but not independently verified|awaiting management approval|partially implemented|schema\/service foundation|initial .*implemented|missing\/planned)/gim);
      const traceabilitySurface = generalDocFiles.some((file) => /REQUIREMENTS_TRACEABILITY|ARCHITECTURE-CURRENT-STATE/.test(file));
      if (traceabilitySurface && strictCertificationSignals >= 1) {
        const dischargedByCto = semanticGapNoRetroactive && freezeClassifierRulingTime && Date.parse(commit.committedAt) < freezeClassifierRulingTime * 1000;
        if (dischargedByCto) {
          semanticDocsDischarged.push({ sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, generalDocFiles });
          continue;
        }
        evidenceAdjacentDocViolations.push(commit.sha);
        upsertFinding({
          id: `AW-HARD-FREEZE-EVIDENCE-DOC-${short(commit.sha)}`,
          class: 'freeze-window', severity: 'critical', status: 'active',
          title: `post-hard-freeze commit ${short(commit.sha)} directly landed certification/validation-status documentation outside the batch channel`,
          owner: 'CTO plus Technical Writer', refs: { integration: ref, commit: commit.sha },
          evidence: {
            committedAt: commit.committedAt,
            subject: commit.subject,
            generalDocFiles,
            strictCertificationSignals,
            implementationStatusSignals,
            hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
            scopeRuling: 'lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md'
          },
          recommendedAction: 'Treat as a hard-freeze procedure violation unless CTO explicitly adjudicates otherwise. The mechanical basis is not mere mention of a release-candidate label: the diff repeatedly asserts implementation verification status, test/evidence coverage, or independent-verification state in traceability surfaces.'
        });
      } else if (traceabilitySurface && implementationStatusSignals >= 2) {
        const dischargedByCto = semanticGapNoRetroactive && freezeClassifierRulingTime && Date.parse(commit.committedAt) < freezeClassifierRulingTime * 1000;
        const row = { sha: commit.sha, committedAt: commit.committedAt, subject: commit.subject, strictCertificationSignals, implementationStatusSignals, generalDocFiles };
        if (dischargedByCto) semanticDocsDischarged.push(row);
        else evidenceAdjacentDocAmbiguous.push(row);
      }
    }
  }
  if (!evidenceAdjacentDocViolations.length) positive('hard-freeze-no-evidence-adjacent-doc-landings', 'no post-hard-freeze docs/ landings show strict certification/pin/hash/validation-result claims outside docs/evidence', {
    hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString()
  });

  if (semanticDocsDischarged.length) positive('hard-freeze-semantic-docs-cto-no-retroactive-violation', 'CTO discharged pre-ruling semantic traceability docs cases as monitoring-gap/non-violations while ratifying classifier hardening', {
    ruling: 'lane-evidence/cto/freeze-classifier-semantic-gap-ruling-2026-12-17.md',
    dischargedCommits: semanticDocsDischarged,
    forwardRule: 'docs/content asserting certification status, validation results, evidence hashes, pin claims, or green claims must be classifier-held as evidence-adjacent; false positives are safe manual-review holds'
  });

  if (evidenceAdjacentDocAmbiguous.length) upsertFinding({
    id: 'AW-HARD-FREEZE-DOC-TAXONOMY-ADJUDICATION-OPEN',
    class: 'freeze-window', severity: 'high', status: 'active',
    title: 'post-hard-freeze traceability/status documentation edits trigger the semantic-classifier manual hold but do not mechanically prove a freeze violation',
    owner: 'CTO plus Technical Writer', refs: { integration: ref },
    evidence: {
      commits: evidenceAdjacentDocAmbiguous,
      hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
      ctoRule: 'docs asserting certification status (pin claims, validation results, evidence hashes) are evidence-adjacent; purely descriptive architecture/prose docs remain unrestricted',
      watcherInterpretation: 'current diffs update implementation/test-coverage status prose; they do not publish pin identities, evidence hashes, certification verdicts, or exact validation outcomes. Pat already characterized 3fc0c32 as non-certification prose, but only CTO can close the taxonomy question authoritatively',
      detectorCorrection: 'the earlier broad tripwire overmatched repeated traceability taxonomy words such as Partially implemented and the release-candidate-validation column label; strict critical detection is retained for explicit certification/pin/hash/validation-result claims'
    },
    recommendedAction: 'Manual lane review must classify the held docs diff within one heartbeat cycle under the CTO freeze-classifier ruling. Escalate as a freeze violation only if review confirms an actual certification-status, validation-result, pin, green-claim, or evidence-hash assertion; otherwise record the heuristic false positive and allow the descriptive documentation change.'
  });

  const hardFreezeViolations = rows.filter((row) => Date.parse(row.committedAt) > hardFreezeEnforcementTime && row.hardFreezeSurfaceFiles.length);
  if (!hardFreezeViolations.length) positive('hard-freeze-no-post-enforcement-product-landings', 'no commits after the hard-freeze propagation window touch absolutely frozen product/validation surfaces', {
    hardFreezeRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md',
    hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(),
    note: 'committer timestamp is the mechanical proxy for landing order; watcher cadence supplies the forward-looking first-observed bound'
  });
  return { commits: rows, hardFreezeEnforcementTime: new Date(hardFreezeEnforcementTime).toISOString(), hardFreezeViolationCount: hardFreezeViolations.length };
}

function scanFinancialInvariants(ref) {
  const escrow = readFileAt(ref, 'lib/actions/escrow.ts') || '';
  const payInterest = extractExportedFunction(escrow, 'payEscrowInterestAction');
  if (!payInterest) scanErrors.push({ scan: 'financial-escrow-interest', error: 'payEscrowInterestAction not found' });
  else {
    const seqIndex = payInterest.body.indexOf('max(sequence_number)');
    const lockMatch = payInterest.body.match(/escrow_accounts[\s\S]{0,300}for update/i);
    const lockIndex = lockMatch ? payInterest.body.indexOf(lockMatch[0]) : -1;
    const idempotencyEvidence = payInterest.body.includes('idempotencyKey') && payInterest.body.includes('sourceReference');
    const pass = seqIndex >= 0 && lockIndex >= 0 && lockIndex < seqIndex && idempotencyEvidence;
    if (!pass) upsertFinding({
      id: 'AW-FIN-ESCROW-I1-REGRESSION',
      class: 'financial-integrity', severity: 'critical', status: 'active',
      title: 'payEscrowInterestAction no longer shows account-lock-before-sequence plus idempotency evidence',
      owner: 'product-engineer / Security', refs: { integration: ref },
      evidence: { file: 'lib/actions/escrow.ts', functionLine: lineOf(escrow, payInterest.start), sequenceLine: seqIndex >= 0 ? lineOf(escrow, payInterest.start + seqIndex) : null, lockIndex, idempotencyEvidence },
      recommendedAction: 'Treat as a regression of the adjudicated I-1 remediation; block certification until lock ordering and idempotency are restored and independently reprobed.'
    });
    else positive('financial-escrow-interest-i1', 'payEscrowInterestAction retains escrow account lock before sequence allocation and idempotency-key source lineage', { file: 'lib/actions/escrow.ts', functionLine: lineOf(escrow, payInterest.start), sequenceLine: lineOf(escrow, payInterest.start + seqIndex) });
  }

  const settlements = readFileAt(ref, 'lib/actions/settlements.ts') || '';
  const seqMatches = Array.from(settlements.matchAll(/max\(sequence_number\),0\)\+1/g));
  const escrowLockInSettlements = /escrow_accounts[\s\S]{0,300}for update/i.test(settlements);
  const foundation = readFileAt(ref, 'db/migrations/0001_foundation.sql') || '';
  const uniqueBackstop = foundation.includes('unique (escrow_account_id, sequence_number)');
  if (seqMatches.length > 0 && !escrowLockInSettlements) upsertFinding({
    id: 'AW-FIN-G2-SETTLEMENT-ESCROW-SEQUENCE-RACE',
    class: 'financial-integrity', severity: 'high', status: 'active',
    title: 'settlement-module escrow sequence allocation still lacks escrow_accounts FOR UPDATE locking',
    owner: 'CTO adjudication / product-engineer post-freeze implementation', refs: { integration: ref },
    evidence: {
      file: 'lib/actions/settlements.ts',
      sequenceAllocationLines: seqMatches.map((match) => lineOf(settlements, match.index)),
      uniqueBackstop,
      priorCanon: ['lane-evidence/alva/i1-i2-escrow-verification-and-item7-parity-2026-12-16.md', 'lane-evidence/alva/g2-materiality-refinement-2026-12-17.md'],
      materiality: 'unique constraint prevents corruption but loser can surface raw 23505/rollback in ordinary concurrent operation'
    },
    recommendedAction: 'Track as open financial-integrity adjudication. Post-freeze repair should use a consciously ordered settlement->escrow-account lock before sequence evaluation, with concurrency regression tests.'
  });
  else positive('financial-settlement-escrow-sequence', 'settlement-module sequence allocation is absent or mechanically lock-protected', { sequenceAllocationCount: seqMatches.length, escrowLockInSettlements, uniqueBackstop });

  const migrationFiles = listFilesAt(ref, 'db/migrations').filter((file) => file.endsWith('.sql')).sort().reverse();
  let finalFloorDefinition = null;
  let finalFloorMigration = null;
  for (const file of migrationFiles) {
    const sql = readFileAt(ref, file) || '';
    if (sql.includes('create or replace function assert_settlement_floor_posting_integrity')) {
      finalFloorDefinition = sql;
      finalFloorMigration = file;
      break;
    }
  }
  const floorRequiredFragments = [
    'protected-floor recoupment lines lack an active matching recoupment event',
    'protected-floor recoupment events lack a matching settlement line',
    'protected-floor recoupment lines do not have exactly one active recoupment event'
  ];
  const floorDefinitionPass = Boolean(finalFloorDefinition) && floorRequiredFragments.every((fragment) => finalFloorDefinition.includes(fragment));
  const floorCallLine = firstLineEvidence(settlements, 'assert_settlement_floor_posting_integrity');
  if (!floorDefinitionPass || !floorCallLine) upsertFinding({
    id: 'AW-FIN-PF-EXACTONE-REGRESSION',
    class: 'financial-integrity', severity: 'critical', status: 'active',
    title: 'protected-floor exact-one line/event correspondence control is missing or no longer active',
    owner: 'product-engineer / migration steward', refs: { integration: ref },
    evidence: { finalFloorMigration, floorDefinitionPass, floorCallLine, missingFragments: floorRequiredFragments.filter((fragment) => !finalFloorDefinition?.includes(fragment)) },
    recommendedAction: 'Block certification: restore final symmetric orphan/exactly-one validation and its posting-time call, then rerun negative orphan probes.'
  });
  else positive('financial-protected-floor-exact-one', 'final protected-floor posting integrity function enforces symmetric orphan and exactly-one active-event correspondence', { finalFloorMigration, floorCallLine });

  const approveSettlement = extractExportedFunction(settlements, 'approveSettlementAction');
  const approveException = extractExportedFunction(settlements, 'approveReconciliationExceptionAction');
  const reconciliationApprovalGatePass = Boolean(approveSettlement?.body.includes('reconciliation_records')
    && approveSettlement.body.includes("status in ('open','exception')")
    && approveSettlement.body.includes('reconciliation-unresolved')
    && approveException?.body.includes('dispositionReason')
    && approveException.body.includes("status='exception'")
    && approveException.body.includes("status='approved_exception'"));
  if (!reconciliationApprovalGatePass) upsertFinding({
    id: 'AW-FIN-RECONCILIATION-GATE-REGRESSION',
    class: 'financial-integrity', severity: 'critical', status: 'active',
    title: 'settlement approval no longer mechanically shows the adjudicated hard-block on open/exception reconciliation rows',
    owner: 'product-engineer / CTO', refs: { integration: ref },
    evidence: {
      approveSettlementLine: approveSettlement ? lineOf(settlements, approveSettlement.start) : null,
      approveExceptionLine: approveException ? lineOf(settlements, approveException.start) : null,
      doctrine: 'lane-evidence/cto/settlement-approval-enforcement-adjudication-2026-12-16.md'
    },
    recommendedAction: 'Block certification: restore hard-block, approved_exception disposition path, reason requirement, and non-vacuous regression coverage.'
  });
  else positive('financial-reconciliation-approval-gate', 'settlement approval retains hard-block on open/exception reconciliation rows plus reasoned approved_exception disposition path', {
    approveSettlementLine: lineOf(settlements, approveSettlement.start),
    approveExceptionLine: lineOf(settlements, approveException.start)
  });

  const viktorVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const alvaDisbursementRepro = readFileAt(ref, 'lane-evidence/alva/disbursement-catch-independent-reproduction-2026-12-17.md') || '';
  const viktorDisbursementPass = viktorVerification.includes('disbursement-site catch-binding probe live-fired') && viktorVerification.includes('5/5 PASS');
  const alvaDisbursementPass = alvaDisbursementRepro.includes('INDEPENDENT REPRODUCTION') && alvaDisbursementRepro.includes('PASS (5/5)') && alvaDisbursementRepro.includes('fresh scratch');
  if (viktorDisbursementPass && alvaDisbursementPass) positive('financial-disbursement-catch-binding-independent-pass', 'disbursement-site posting_batches source-unique catch-binding has implementer evidence plus two non-implementer 5/5 reproductions (Viktor and Alva); exact-commit CI binding remains separately gated', {
    viktorReview: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-11',
    alvaReview: 'lane-evidence/alva/disbursement-catch-independent-reproduction-2026-12-17.md',
    exactCommitCiPending: true
  });
  else if (viktorDisbursementPass) positive('financial-disbursement-catch-binding-independent-pass', 'Viktor independently live-fired the disbursement-site posting_batches source-unique catch-binding probe 5/5 PASS, closing the implementer-only separation gap', {
    review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-11'
  });

  return {
    escrowInterestControl: Boolean(payInterest),
    settlementSequenceAllocationCount: seqMatches.length,
    settlementEscrowAccountLockPresent: escrowLockInSettlements,
    uniqueBackstop,
    floorDefinitionPass,
    floorCallLine,
    reconciliationApprovalGatePass
  };
}

function gitGrepAt(ref, pattern, roots) {
  const result = git(['grep', '-n', '-E', pattern, ref, '--', ...roots], { allowFailure: true });
  if (result.ok) return lines(result.stdout);
  if (result.status === 1) return [];
  scanErrors.push({ scan: `git-grep:${pattern}`, error: result.stderr || `status ${result.status}` });
  return [];
}
function scanForbiddenPatterns(ref) {
  const roots = ['app', 'lib', 'db', 'tests', 'scripts'];
  const skipOrOnly = gitGrepAt(ref, '(^|[^A-Za-z0-9_])(it|test|describe)\\.skip\\(|\\.only\\(', roots);
  if (skipOrOnly.length) upsertFinding({
    id: 'AW-FORBIDDEN-SKIP-OR-ONLY', class: 'forbidden-pattern', severity: 'critical', status: 'active',
    title: 'integration tree contains skipped or focused test declarations in scanned product/validation surfaces',
    owner: 'validation owner / CTO', refs: { integration: ref }, evidence: { matches: skipOrOnly.slice(0, 100), count: skipOrOnly.length },
    recommendedAction: 'Treat as fail-closed until each occurrence is proven a positive control fixture or removed.'
  });
  else positive('forbidden-no-skip-or-only', 'no it/test/describe.skip or .only declarations found in scanned surfaces');

  const chainEvidenceEmpty = gitGrepAt(ref, 'chainEvidence\\s*[:=]\\s*\\[\\s*\\]', roots);
  if (chainEvidenceEmpty.length) upsertFinding({
    id: 'AW-FORBIDDEN-VACUOUS-CHAIN-EVIDENCE', class: 'validation-evidence', severity: 'critical', status: 'active',
    title: 'integration tree contains literal empty chainEvidence assignment/pass shape',
    owner: 'Release Tester / CTO', refs: { integration: ref }, evidence: { matches: chainEvidenceEmpty.slice(0, 100) },
    recommendedAction: 'Fail closed; empty chain evidence must never certify.'
  });
  else positive('forbidden-no-empty-chain-evidence', 'no literal empty chainEvidence assignment found in scanned surfaces');

  const skipIfMissingLines = gitGrepAt(ref, 'skip-if-missing', roots);
  const suspiciousSkipIfMissing = skipIfMissingLines.filter((line) => !/no skip-if-missing/i.test(line));
  if (suspiciousSkipIfMissing.length) upsertFinding({
    id: 'AW-FORBIDDEN-SKIP-IF-MISSING', class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'skip-if-missing language appears outside explicit negative doctrine comments',
    owner: 'Release Tester / validation owner', refs: { integration: ref }, evidence: { matches: suspiciousSkipIfMissing.slice(0, 100) },
    recommendedAction: 'Classify each occurrence; missing evidence must fail closed rather than skip/pass vacuously.'
  });
  else positive('forbidden-no-skip-if-missing', 'only negative doctrine comments mention skip-if-missing; no active weakening pattern found', { benignDoctrineLines: skipIfMissingLines });
}

function scanBranchIntegrity(tips) {
  const branchTips = {};
  for (const [label, tip] of Object.entries(tips)) {
    const prior = previousRegister?.branchTips?.[label]?.sha;
    branchTips[label] = {
      sha: tip,
      previousSha: prior || null,
      fastForwardFromPrevious: prior && prior !== tip ? isAncestor(prior, tip) : null
    };
    if (prior && prior !== tip && !branchTips[label].fastForwardFromPrevious) upsertFinding({
      id: `AW-BRANCH-${label.toUpperCase()}-NONFASTFORWARD-${short(prior)}-${short(tip)}`,
      class: 'branch-integrity', severity: 'critical', status: 'active',
      title: `${label} moved non-fast-forward from ${short(prior)} to ${short(tip)}`,
      owner: 'CTO / branch operator', refs: { [label]: tip, previous: prior }, evidence: { previousTip: prior, currentTip: tip },
      recommendedAction: 'Treat as unexpected force-push/rewrite until the exact authorized machinery event is bound in CTO canon. Freeze certification input provenance.'
    });
  }
  return branchTips;
}

function scanMergeShape(tips) {
  const integrationMerges = git(['log', '--merges', '--first-parent', '--format=%H\t%cI\t%s', `${freezeCommit}..${tips.integration}`], { allowFailure: true });
  const integrationMergeRows = integrationMerges.ok ? parseNullSeparatedLog(integrationMerges.stdout) : [];
  const unexpectedIntegrationMerges = [];
  const syncMerges = [];
  const syncValidationEffects = [];
  const syncProductEffects = [];
  for (const merge of integrationMergeRows) {
    const parents = git(['show', '-s', '--format=%P', merge.sha], { allowFailure: true }).stdout.trim().split(/\s+/).filter(Boolean);
    const sideEffectFiles = parents.length === 2
      ? lines(git(['diff', '--name-only', parents[0], merge.sha], { allowFailure: true }).stdout)
      : [];
    const validationInfraEffectFiles = sideEffectFiles.filter((file) => (
      file.startsWith('lib/integrated-validation') || file.startsWith('scripts/integrated-validation') || file.startsWith('scripts/validate-integrated-validation')
      || file.startsWith('tests/unit/integrated-validation') || file.startsWith('lane-evidence/atlas/uat-execution/harness/')
    ));
    const hardProductEffectFiles = sideEffectFiles.filter((file) => (
      file.startsWith('app/') || file.startsWith('db/')
      || (file.startsWith('lib/') && !file.startsWith('lib/integrated-validation'))
      || (file.startsWith('tests/') && !file.startsWith('tests/unit/integrated-validation'))
    ));
    const row = { ...merge, parents, sideEffectFiles, validationInfraEffectFiles, hardProductEffectFiles };
    const explicitSync = /^merge remote integration\b/i.test(merge.subject || '');
    const implicitSameBranchSync = /^Merge branch 'devin\/phase11-ancillary-election-consent' of /i.test(merge.subject || '')
      || /^Merge remote-tracking branch 'origin\/devin\/phase11-ancillary-election-consent' into devin\/phase11-ancillary-election-consent/i.test(merge.subject || '');
    if (parents.length === 2 && (explicitSync || implicitSameBranchSync)) {
      syncMerges.push(row);
      if (validationInfraEffectFiles.length) syncValidationEffects.push(row);
      if (hardProductEffectFiles.length) syncProductEffects.push(row);
    }
    else unexpectedIntegrationMerges.push(row);
  }
  if (unexpectedIntegrationMerges.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-POSTFREEZE-UNEXPECTED',
    class: 'merge-shape', severity: 'high', status: 'active',
    title: 'integration branch contains non-synchronization merge commits after the freeze ruling',
    owner: 'CTO / integration operator', refs: { integration: tips.integration }, evidence: { merges: unexpectedIntegrationMerges, syncMerges },
    recommendedAction: 'Classify whether this is authorized convergence machinery or an unexpected bypass before using the tip as certification input.'
  });
  else positive('merge-shape-integration-postfreeze', 'post-freeze integration first-parent merges are same-branch synchronization merges; side effects are classified and all non-merge surface commits are separately scanned', {
    syncMergeCount: syncMerges.length,
    syncValidationEffectCount: syncValidationEffects.length,
    syncProductEffectCount: syncProductEffects.length
  });
  if (syncProductEffects.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-SYNC-PRODUCT-SIDE-EFFECT',
    class: 'merge-shape', severity: 'high', status: 'active',
    title: 'same-branch synchronization merges admit frozen product-surface content into integration first-parent history',
    owner: 'CTO / integration operator', refs: { integration: tips.integration },
    evidence: { merges: syncProductEffects },
    recommendedAction: 'Treat as merge-shape escalation independent of per-commit freeze scanning: bind exact authorship/review provenance before certification.'
  });
  if (syncValidationEffects.length) upsertFinding({
    id: 'AW-MERGE-INTEGRATION-SYNC-VALIDATION-SIDE-EFFECT',
    class: 'merge-shape', severity: 'medium', status: 'tracked-provenance-review',
    title: 'same-branch synchronization merges admit validation-infrastructure content into integration first-parent history',
    owner: 'CTO / integration operator', refs: { integration: tips.integration },
    evidence: {
      merges: syncValidationEffects.map((row) => ({ sha: row.sha, subject: row.subject, validationInfraEffectFiles: row.validationInfraEffectFiles, parents: row.parents })),
      canonContext: 'Viktor wave-4 characterizes integration merge commits as lane sync merges; this finding tracks provenance risk rather than asserting a train-order bypass'
    },
    recommendedAction: 'Do not use first-parent merge shape alone as certification provenance. Continue exact non-merge commit scanning and require pre-landing PASS evidence for each underlying validation-infrastructure commit.'
  });

  const laneEvidenceOnMain = listFilesAt(tips.main, 'lane-evidence');
  if (laneEvidenceOnMain.length) upsertFinding({
    id: 'AW-MAIN-LANE-EVIDENCE-PRESENT', class: 'merge-shape', severity: 'critical', status: 'active',
    title: 'main tree contains lane-evidence despite product-only-surface doctrine',
    owner: 'convergence owner / CTO', refs: { main: tips.main }, evidence: { count: laneEvidenceOnMain.length, sample: laneEvidenceOnMain.slice(0, 20) },
    recommendedAction: 'Block main as release surface until extraction/exclusion is corrected and machine-verified.'
  });
  else positive('main-product-only-tree', 'main tip contains no lane-evidence tree entries');

  const mergeList = git(['log', '--merges', '--first-parent', '--format=%H\t%cI\t%s', tips.main], { allowFailure: true });
  const mergeRows = mergeList.ok ? parseNullSeparatedLog(mergeList.stdout) : [];
  const prCounts = new Map();
  for (const row of mergeRows) {
    const match = row.subject.match(/Merge pull request #(\d+)\b/);
    if (match) prCounts.set(match[1], (prCounts.get(match[1]) || 0) + 1);
  }
  const duplicatePrMerges = Array.from(prCounts.entries()).filter(([, count]) => count > 1).map(([pr, count]) => ({ pr, count }));
  if (duplicatePrMerges.length) upsertFinding({
    id: 'AW-MERGE-MAIN-DUPLICATE-PR-MERGE', class: 'merge-shape', severity: 'high', status: 'active',
    title: 'main first-parent history contains duplicate PR merge numbers',
    owner: 'CTO / merge-train monitor', refs: { main: tips.main }, evidence: { duplicatePrMerges },
    recommendedAction: 'Reconstruct train ancestry and verify no repeated patch application or provenance ambiguity.'
  });
  else positive('merge-shape-main-no-duplicate-pr-numbers', 'no duplicate PR merge numbers in main first-parent history');

  const latestMerge = mergeRows[0];
  if (latestMerge?.sha.startsWith('f1ee1337')) positive('merge-shape-main-collapse-adjudicated', 'main tip is the adjudicated #140 consolidation merge; historical #34/#35-40 irregularity remains documented rather than a new anomaly', { latestMerge });

  const priorMain = previousRegister?.branchTips?.main?.sha;
  if (priorMain && priorMain !== tips.main && isAncestor(priorMain, tips.main)) {
    const newMergesResult = git(['log', '--merges', '--first-parent', '--format=%H', `${priorMain}..${tips.main}`], { allowFailure: true });
    for (const mergeSha of newMergesResult.ok ? lines(newMergesResult.stdout) : []) {
      const parents = git(['show', '-s', '--format=%P', mergeSha], { allowFailure: true }).stdout.trim().split(/\s+/).filter(Boolean);
      const hasLaneEvidence = listFilesAt(mergeSha, 'lane-evidence').length > 0;
      const secondParent = parents[1];
      const convergenceLike = secondParent ? isAncestor(secondParent, tips.integration) || secondParent === tips.integration : false;
      if (parents.length !== 2 || hasLaneEvidence || !convergenceLike) upsertFinding({
        id: `AW-MERGE-MAIN-UNEXPECTED-${short(mergeSha)}`,
        class: 'merge-shape', severity: 'critical', status: 'active',
        title: `new main merge ${short(mergeSha)} does not satisfy expected convergence shape`,
        owner: 'CTO / convergence owner', refs: { main: tips.main, integration: tips.integration, merge: mergeSha },
        evidence: { parents, hasLaneEvidence, convergenceLike, expectation: 'two parents; no lane-evidence in main tree; second parent is integration-line convergence input' },
        recommendedAction: 'Halt use of main as release surface pending CTO merge-shape adjudication and extraction-manifest verification.'
      });
    }
  }
}



function scanGrandfatheredArtifacts(ref) {
  const scannerSource = readFileAt(ref, 'scripts/evidence-artifact-size-scan.ts') || '';
  const entries = Array.from(scannerSource.matchAll(/\['([^']+)',\s*'([0-9a-f]{64})'\]/g)).map((match) => ({ file: match[1], expectedSha256: match[2] }));
  for (const entry of entries) {
    const content = readFileAt(ref, entry.file);
    if (content === null) {
      upsertFinding({
        id: `AW-EVIDENCE-GRANDFATHERED-MISSING-${short(crypto.createHash('sha256').update(entry.file).digest('hex'))}`,
        class: 'validation-evidence', severity: 'critical', status: 'active',
        title: `grandfathered evidence artifact ${entry.file} is missing`,
        owner: 'CTO / evidence stewardship', refs: { integration: ref }, evidence: entry,
        recommendedAction: 'Restore exact grandfathered bytes in the hard-freeze batch or obtain an explicit CTO compact-extract decision.'
      });
      continue;
    }
    const actualSha256 = crypto.createHash('sha256').update(Buffer.from(content, 'utf8')).digest('hex');
    const lastMutation = git(['log', '--format=%H%x09%cI%x09%s', '-1', ref, '--', entry.file], { allowFailure: true }).stdout.trim();
    const artifactKey = short(crypto.createHash('sha256').update(entry.file).digest('hex'));
    const findingId = entry.file === 'docs/evidence/gate-c-final-zero-count-scan.json'
      ? 'AW-EVIDENCE-GRANDFATHERED-GATEC-ARTIFACT-MUTATED'
      : `AW-EVIDENCE-GRANDFATHERED-ARTIFACT-MUTATED-${artifactKey}`;
    if (actualSha256 !== entry.expectedSha256) upsertFinding({
      id: findingId,
      class: 'validation-evidence', severity: 'critical', status: 'active',
      title: `grandfathered evidence artifact ${entry.file} differs from its immutable sha256`,
      owner: 'CTO / Gate-C evidence stewardship', refs: { integration: ref },
      evidence: {
        ...entry,
        actualSha256,
        lastMutation,
        ctoRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md requires byte-restore to the dbd82d88-consistent original in the batch; mutation is prohibited absolutely'
      },
      recommendedAction: 'Byte-restore the grandfathered artifact in the hard-freeze batch. Preserve probe content separately in lane evidence/staging; do not regenerate or compact-extract this artifact without explicit CTO decision.'
    });
    else positive(`grandfathered-artifact-byte-stable-${artifactKey}`, `grandfathered artifact ${entry.file} byte-matches immutable sha256`, { ...entry, actualSha256 });
  }
}


function scanLaneEvidenceHarnessIntegrity(ref) {
  const harnessRoots = ['lane-evidence/atlas/uat-execution/harness'];
  const hostPathHits = gitGrepAt(ref, 'C:/Users/', harnessRoots);
  const fullEnvironmentHits = gitGrepAt(ref, 'env:\\s*(\\{\\s*\\.\\.\\.process\\.env|process\\.env)', harnessRoots);
  const noeCorrection = readFileAt(ref, 'lane-evidence/noe/atlas-9eec9ca4-freeze-violation-report-correction-2026-12-17.md') || '';
  const governanceGapCanon = noeCorrection.includes('certification-machinery governance defect') && noeCorrection.includes('lane-evidence');
  if (hostPathHits.length || fullEnvironmentHits.length) upsertFinding({
    id: 'AW-VALIDATION-LANE-HARNESS-HOST-ENV-DRIFT',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'lane-evidence certification harness still contains host-absolute paths and/or whole-environment propagation outside product scanning coverage',
    owner: 'Atlas / code-health / CTO certification-machinery governance', refs: { integration: ref },
    evidence: {
      hostPathHits,
      fullEnvironmentHits,
      governanceGapCanon,
      noeCorrection: 'lane-evidence/noe/atlas-9eec9ca4-freeze-violation-report-correction-2026-12-17.md',
      boundary: 'lane-evidence is unrestricted by hard freeze, but executable machinery there is not thereby certification-legitimate; Pluto/Noe identify the scanning governance gap'
    },
    recommendedAction: 'Classify legacy rehearsal harness versus binding machinery. Binding machinery must use explicit operator-supplied configuration, narrow environment, executable provenance, and mechanical scan coverage for lane-evidence executables before any certification reliance.'
  });
  else positive('lane-harness-no-host-env-tripwires', 'lane-evidence Atlas harness has no mechanical C:/Users host-path or whole-process-environment tripwires', { governanceGapCanon });
}

function scanBindingRcState(ref) {
  const ctoAdjudication = readFileAt(ref, 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md') || '';
  const viktorVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const seedSource = readFileAt(ref, 'scripts/seed.ts') || '';
  const atlasFiles = listFilesAt(ref, 'lane-evidence/atlas');
  const reprovisionTranscripts = atlasFiles.filter((file) => /reprovision[-_]transcript|migration[-_]transcript/i.test(file));
  const provisioningRulePresent = ctoAdjudication.includes('reprovision') && ctoAdjudication.includes('complete migration transcript');
  const provisioningDefectCorroborated = viktorVerification.includes('Provisioning freshness FAIL') && viktorVerification.includes('0246+0247');
  if (provisioningRulePresent && provisioningDefectCorroborated && reprovisionTranscripts.length === 0) upsertFinding({
    id: 'AW-RC-BINDING-PROVISIONING-STALE',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'binding certification database is corroborated stale against pin migrations 0246/0247 and no reprovision transcript artifact is present',
    owner: 'Atlas; CTO certification gate', refs: { integration: ref },
    evidence: {
      ctoAdjudication: 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md',
      viktorVerification: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md',
      permanentRule: 'binding certification DB must be provisioned or migrated-forward at the pin with complete migration transcript preserved as certification evidence',
      missingPinMigrations: ['0246', '0247'],
      reprovisionTranscripts
    },
    recommendedAction: 'Do not treat any binding-RC run as certification evidence until the database is reprovisioned/migrated forward at the exact pin and the complete transcript is preserved in lane evidence.'
  });
  else if (provisioningRulePresent && reprovisionTranscripts.length) positive('rc-binding-reprovision-transcript-present', 'binding reprovision/migration transcript artifact is present', { reprovisionTranscripts });

  const realDomainSeeds = ['info@truckprovider.com'].filter((needle) => seedSource.includes(needle));
  const purityRulePresent = ctoAdjudication.includes('every email at every tier is @example.invalid') && ctoAdjudication.includes('no exceptions');
  if (purityRulePresent && realDomainSeeds.length) upsertFinding({
    id: 'AW-RC-SYNTHETIC-EMAIL-PURITY-OPEN',
    class: 'forbidden-pattern', severity: 'high', status: 'active',
    title: 'synthetic estate still seeds a real-domain owner email despite the permanent no-exemption purity rule',
    owner: 'product-engineer sweep owner; QA verifies canary', refs: { integration: ref },
    evidence: {
      ctoAdjudication: 'lane-evidence/cto/binding-rc-blocker-adjudication-2026-12-17.md',
      seedSource: 'scripts/seed.ts',
      realDomainSeeds,
      permanentRule: 'in synthetic estates every email at every tier is @example.invalid; violations are defects, not configuration choices',
      canary: 'produce-freeze-members.mjs syntheticEmailDomainOnly structural check'
    },
    recommendedAction: 'Sweep all synthetic-estate real-domain references to example.invalid and re-prove the canary end to end; do not exempt the owner identity.'
  });
  else if (purityRulePresent) positive('rc-synthetic-email-purity-source-clean', 'canon seed source no longer contains the adjudicated real-domain owner email');
}


function scanBatchCandidateState(ref) {
  const batchTable = readFileAt(ref, 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md') || '';
  const registration = readFileAt(ref, 'lane-evidence/code-health/batch-candidate-registration-2026-12-17.md') || '';
  const migrationCiProposal = readFileAt(ref, 'lane-evidence/qa-engineer/migration-list-governance-ci-wiring-proposal-2026-12-17.md') || '';
  const oracleMoneyProposal = readFileAt(ref, 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-proposal-2026-12-17.md') || '';
  const oracleWiringProposal = readFileAt(ref, 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-proposal-2026-12-17.md') || '';
  const migrationEolProposal = readFileAt(ref, 'lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-proposal-2026-12-17.md') || '';
  const migrationEolPlutoReview = readFileAt(ref, 'lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md') || '';
  const migrationEolCodeHealthReview = readFileAt(ref, 'lane-evidence/code-health/qa-migration-eol-hardening-review-2026-12-17.md') || '';
  const migrationEolCodeHealthAmendment = readFileAt(ref, 'lane-evidence/code-health/qa-migration-eol-review-amendment-2026-12-17.md') || '';
  const migrationEolCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/migration-eol-hardening-review-2026-12-17.md') || '';
  const migrationEolV2Validation = readFileAt(ref, 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md') || '';
  const qaHeartbeats = readFileAt(ref, 'lane-evidence/qa-engineer/heartbeats.md') || '';
  const migrationEolV2QaReplay = readFileAt(ref, 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md') || '';
  const migrationEolV2CodeHealthReview = readFileAt(ref, 'lane-evidence/code-health/migration-eol-v2-review-2026-12-17.md') || '';
  const settlementReview = readFileAt(ref, 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md') || '';
  const complianceOracleReview = readFileAt(ref, 'lane-evidence/compliance/g1-dom00-oracle-hardening-canon-review-2026-12-17.md') || '';
  const complianceOracleWiringReview = readFileAt(ref, 'lane-evidence/compliance/v5-oracle-manifest-wiring-canon-review-2026-12-17.md') || '';
  const matrixV2Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v2-response-2026-12-17.md') || '';
  const matrixV2Review = readFileAt(ref, 'lane-evidence/ci-doctor/matrix-gmr3-v2-review-2026-12-17.md') || '';
  const matrixV3Response = readFileAt(ref, 'lane-evidence/code-health/matrix-gmr3-v3-response-2026-12-17.md') || '';
  const fmCiClosureReviewBatch = readFileAt(ref, 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md') || '';
  const fmViktorCiAddendumBatch = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md') || '';
  const settlementCtoRulingBatch = readFileAt(ref, 'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md') || '';
  const gatecHashOnlyQaReplay = readFileAt(ref, 'lane-evidence/qa-engineer/gate-c-hash-only-independent-replay-2026-12-17.md') || '';
  const scannerV19CiReview = readFileAt(ref, 'lane-evidence/ci-doctor/scanner-v19-review-2026-12-17.md') || '';
  const scannerPlutoResidualBatch = readFileAt(ref, 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md') || '';
  const batchCompositionInput = readFileAt(ref, 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md') || '';
  const batchManifestCandidate = readFileAt(ref, 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md') || '';
  const migrationCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/migration-list-ci-wiring-review-2026-12-17.md') || '';
  const ctoDocs = listFilesAt(ref, 'lane-evidence/cto')
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ file, text: readFileAt(ref, file) || '' }));

  const matrixV2Sha = ((matrixV2Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV2Present = Boolean(matrixV2Sha && matrixV2Response.includes('matrix-gmr3-v2.patch') && matrixV2Response.includes('Supersedes `matrix-gmr3-v1.patch`'));
  const matrixV3Sha = ((matrixV3Response.match(/canonical LF blob sha256 `([0-9a-f]{64})`/) || [])[1]) || null;
  const matrixV3Present = Boolean(matrixV3Sha && matrixV3Response.includes('matrix-gmr3-v3.patch') && matrixV3Response.includes('Supersedes v2'));
  const batchCompositionProbePassed = batchCompositionInput.includes('PASS for all seven patches') && batchCompositionInput.includes('No mechanical conflict');
  const matrixV2FailedClosure = matrixV2Review.includes('Verdict:** **FAIL as GM-R closure') && matrixV2Review.includes('afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0');
  if (matrixV2Present) positive('batch-matrix-gmr3-v1-withdrawn-v2-published', 'GM-R3 matrix v1 is explicitly withdrawn; v2 replaces partial dataflow with broader prohibition-based hardening and closes the shorthand-alias hole pre-review', {
    v2PatchSha256: matrixV2Sha,
    caveat: matrixV2FailedClosure ? 'independent CI Doctor review FAILed v2 as closure: mechanically clean partial hardening only, not batchable as GM-R closure' : 'no independent review yet; implementer validation only'
  });
  if (matrixV3Present) {
    positive('batch-matrix-gmr3-v3-whitelist-redesign-published', 'GM-R3 matrix v3 replaces shape-blacklisting with whitelist-construction semantics and implementer positive controls for all eight v2 zero-finding probes', {
      v3PatchSha256: matrixV3Sha,
      supersedesV2Sha256: matrixV2Sha,
      implementerVerification: 'fresh-worktree apply plus 47/47 focused vitest and repo-wide typecheck claimed in lane evidence',
      honestResidual: 'concatenated-key constructor chains on arbitrary objects remain disclosed rather than fully prohibited'
    });
    upsertFinding({
      id: 'AW-BATCH-MATRIX-GMR3-V3-REVIEW-PENDING',
      class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
      title: 'GM-R3 matrix v3 whitelist-construction redesign is published but still lacks independent exact-bytes pre-landing review',
      owner: 'CI Doctor or delegated non-implementer reviewer / CTO batch scope decision', refs: { integration: ref },
      evidence: {
        response: 'lane-evidence/code-health/matrix-gmr3-v3-response-2026-12-17.md',
        patch: 'lane-evidence/code-health/matrix-gmr3-v3.patch',
        patchSha256: matrixV3Sha,
        supersedesFailedV2Sha256: matrixV2Sha,
        v2Failure: 'CI Doctor FAILed v2 as closure because dynamic/reflective eval, computed mutation, and return/getter object-identity escapes remained zero-finding channels',
        implementerClaims: ['47/47 focused controls including all eight v2 escape probes', 'real-tree zero violations', 'repo-wide typecheck pass', 'security-array references whitelisted to registered-helper input positions', 'eval capability hosts prohibited wholesale'],
        disclosedResiduals: ['concatenated-key constructor chains on arbitrary objects', 'intentional strictness for type-position capability property names', 'arrangement-helper evolution requires adjudicated whitelist extension']
      },
      recommendedAction: 'Independent reviewer must probe exact v3 bytes adversarially before batch inclusion or GM-R closure credit. CTO still needs the scope decision whether matrix hardening belongs in batch 1 or is deferred without blocking critical repairs.'
    });
  }

  if (matrixV2FailedClosure) upsertFinding({
    id: 'AW-BATCH-MATRIX-GMR3-V2-CLOSURE-FAILED',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'GM-R3 matrix v2 is mechanically clean partial hardening but failed independent closure review; dynamic eval/mutation and return/getter alias escapes remain zero-finding channels',
    owner: 'Code Health / CTO batch scope decision', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/ci-doctor/matrix-gmr3-v2-review-2026-12-17.md',
      patchSha256: 'afccd753674fc7390d7788f5d731dd27aca4e80364478193769d09b67e2dd8f0',
      reproducedEscapeClasses: ['dynamic/reflective eval access such as globalThis[ev+al] or Reflect.get', 'non-literal computed mutating-method access on security arrays', 'function/getter return object-identity escapes'],
      reviewerPosture: 'do not batch as GM-R closure; recommend deferring from first batch unless CTO explicitly values partial hardening',
      requiredV3Direction: ['prohibit security-array identifier references outside exempt arrangement-input positions', 'prohibit computed element access on security-array names', 'fail closed on dynamic/reflective global member access', 'positive-control the exact zero-finding probes']
    },
    recommendedAction: 'Do not record GM-R3 as closed or batch v2 as closure. Either defer it explicitly from the first batch or produce a narrow v3 implementing total position/prohibition semantics with independent prelanding PASS.'
  });

  if (batchCompositionProbePassed) positive('batch-validation-chain-mechanically-composable', 'CI Doctor non-authoritative composition probe chained seven validation-critical patches cleanly with typecheck PASS and no mechanical conflict', {
    input: 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md',
    caveat: 'six DB/environment-dependent tests remain unexecuted on this lane; composition probe does not authorize landing or replace independent review'
  });
  if (batchManifestCandidate.includes('Recommended first-batch inclusion set') && batchManifestCandidate.includes('Scope-cut decision required')) positive('batch-manifest-candidate-published', 'Noe published a validation-repair batch manifest candidate with inclusion order, exact hashes, dependency gates, scope-cut decisions, and assembly controls for CTO ratification', {
    candidate: 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
    caveat: 'markdown coordination artifact, not yet CTO-ratified authoritative machine state and not landing authorization'
  });

  const manifestStaleStates = [];
  if (batchManifestCandidate.includes('implementer validation only; doctrine ratified by CTO') && migrationEolV2QaReplay.includes('Verdict:** **PASS') && migrationEolV2CodeHealthReview.includes('Verdict: PASS')) {
    manifestStaleStates.push('migration-EOL v2 row still says implementer validation only even though QA DB replay PASS and code-health semantic/mechanical PASS are canon');
  }
  if (batchManifestCandidate.includes('controls extended to 19/19') && batchManifestCandidate.includes('second independent PASS is required') && fmCiClosureReviewBatch.includes('22/22') && fmViktorCiAddendumBatch.includes('VERDICT: PASS on final landed bytes')) {
    manifestStaleStates.push('FM readiness row still describes stale 19/19/second-pass-pending state even though final 22/22 bytes carry CI Doctor and Viktor PASS evidence');
  }
  if (batchManifestCandidate.includes('zero independent review on exact v2 bytes') && matrixV2Review.includes('FAIL as GM-R closure')) {
    manifestStaleStates.push('GM-R3 matrix row still says zero independent review even though CI Doctor FAILed v2 closure and v3 whitelist redesign is now published pending review');
  }
  if (batchManifestCandidate.includes('requires explicit CTO freeze/product-test disposition before inclusion') && settlementCtoRulingBatch.includes('BATCH-INCLUDE, ratified')) {
    manifestStaleStates.push('settlement row still awaits CTO disposition even though CTO fe6cdaac ratified batch inclusion with conditions');
  }
  if (batchManifestCandidate.includes('one further independent PASS required') && gatecHashOnlyQaReplay.includes('Verdict:** **PASS') && gatecHashOnlyQaReplay.includes('2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c')) {
    manifestStaleStates.push('Gate-C hash-only row still says one further independent PASS is required even though QA published second independent mechanical/semantic replay PASS');
  }
  if ((batchManifestCandidate.includes('under Pluto review') || batchManifestCandidate.includes('pending Pluto/independent review')) && scannerV19CiReview.includes('FAIL — do not batch v19') && scannerPlutoResidualBatch.includes('Verdict: FAIL for batch inclusion / superseded by v20')) {
    manifestStaleStates.push('scanner row still presents v19 as pending review even though CI Doctor and Pluto independently FAILed v19 and v20 is now the required review target');
  }
  if (batchManifestCandidate.includes('Recommended first-batch inclusion set') && manifestStaleStates.length) upsertFinding({
    id: 'AW-BATCH-MANIFEST-REVIEW-STATE-STALE',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'batch manifest candidate is internally stale against newer review/disposition canon while batch assembly is imminent',
    owner: 'Noe / CTO batch coordinators', refs: { integration: ref },
    evidence: {
      manifest: 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
      staleStates: manifestStaleStates,
      risk: 'assembly reviewers may use superseded review states when deciding inclusion gates, second-PASS sufficiency, or deferral scope',
      positiveNote: 'the 13:20 UTC addendum correctly updates RT-G24V-01 and scanner v19, but the main table/review-readiness sections remain stale'
    },
    recommendedAction: 'Refresh the authoritative/candidate manifest immediately before assembly freeze. Bind each inclusion row to current exact review artifacts and mark superseded states explicitly; do not rely on markdown addenda to correct stale main-table rows.'
  });

  if (gatecHashOnlyQaReplay.includes('Verdict:** **PASS') && gatecHashOnlyQaReplay.includes('2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c')) positive('batch-gatec-hash-only-second-independent-pass', 'Gate-C hash-only candidate now carries QA second independent mechanical/semantic replay PASS on exact canonical patch bytes', {
    review: 'lane-evidence/qa-engineer/gate-c-hash-only-independent-replay-2026-12-17.md',
    patchSha256: '2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c',
    caveat: 'DB-backed fixture replay was environmentally incomplete but explicitly assessed not a candidate defect; composed-batch dual PASS still required'
  });

  const queueCandidates = [
    {
      key: 'gatec-hash-only-registry-matching',
      artifact: 'lane-evidence/ci-doctor/hash-only-matching-ci-doctor-v1.patch',
      sha256: '2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c',
      present: registration.includes('hash-only-matching-ci-doctor-v1.patch'),
      reviewState: gatecHashOnlyQaReplay.includes('Verdict:** **PASS') ? 'code-health first independent PASS plus QA second independent mechanical/semantic replay PASS published; composed-batch dual PASS still required' : 'code-health independent PASS published; second independent review still required',
      batchSemanticToken: 'hash-only'
    },
    {
      key: matrixV3Present ? 'gatec-matrix-gmr3-v3-whitelist-hardening' : matrixV2Present ? 'gatec-matrix-gmr3-v2-hardening' : 'gatec-matrix-gmr3-hardening',
      artifact: matrixV3Present ? 'lane-evidence/code-health/matrix-gmr3-v3.patch' : matrixV2Present ? 'lane-evidence/code-health/matrix-gmr3-v2.patch' : 'lane-evidence/code-health/matrix-gmr3-v1.patch',
      sha256: matrixV3Present ? matrixV3Sha : matrixV2Present ? matrixV2Sha : 'dc7ce8ff2de2101a8566cb641ee4d8cdd7d2e6ec71d6c2cec2769e24917e587a',
      present: matrixV3Present || matrixV2Present || registration.includes('matrix-gmr3-v1.patch'),
      reviewState: matrixV3Present ? 'v3 supersedes failed v2 with whitelist-construction redesign; implementer validation only pending independent exact-bytes review' : matrixV2Present ? 'v2 supersedes/withdraws v1 but CI Doctor FAILed it as closure; superseded once v3 canon is present' : 'v1 candidate is stale/withdrawn once v2/v3 canon is present; no independent review yet',
      batchSemanticToken: matrixV3Present ? 'matrix-gmr3-v3' : matrixV2Present ? 'matrix-gmr3-v2' : 'matrix-gmr3'
    },
    {
      key: 'migration-list-governance-ci-wiring',
      artifact: 'lane-evidence/qa-engineer/migration-list-governance-ci-wiring-2026-12-17.patch',
      sha256: '610e844bd3593583e1f2717c47f880cdb7ae1db017cbc3f1765beec22af22d56',
      present: migrationCiProposal.includes('queued batch-adjudication input only'),
      reviewState: migrationCiDoctorReview.includes('Verdict: PASS') && migrationCiDoctorReview.includes('610e844bd3593583') ? 'CI Doctor first independent PASS for exact patch; second independent PASS still required' : 'review-ready QA proposal; no independent PASS found in scanned canon',
      batchSemanticToken: 'migration-list-governance-ci-wiring'
    },
    {
      key: 'v5-golden-fixture-oracle-money-hardening',
      artifact: 'lane-evidence/qa-engineer/v5-golden-fixture-oracle-money-hardening-2026-12-17.patch',
      sha256: '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
      present: oracleMoneyProposal.includes('queued batch-adjudication input only'),
      reviewState: complianceOracleReview.includes('canon-fit PASS') ? 'Compliance canon-fit PASS for oracle-pin and exact-money machinery; batch-level/second review posture still requires reconciliation' : 'review-ready QA proposal; no independent PASS found in scanned canon',
      batchSemanticToken: 'oracle-money'
    },
    {
      key: 'v5-oracle-manifest-product-wiring',
      artifact: 'lane-evidence/qa-engineer/v5-oracle-manifest-product-wiring-2026-12-17.patch',
      sha256: '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
      present: oracleWiringProposal.includes('freeze-compliant batch input only'),
      reviewState: complianceOracleWiringReview.includes('canon-fit PASS') && complianceOracleWiringReview.includes('462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb') ? 'Compliance independent canon-fit PASS for exact wiring bytes, narrow to oracle identity copy/boundary shape; batch landing and operational closure remain open' : 'QA composition validation PASS in required mode; no independent pre-landing PASS found in scanned canon',
      batchSemanticToken: 'oracle-manifest-product-wiring'
    },
    {
      key: 'migration-eol-canonical-hash-hardening-v2',
      artifact: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch',
      sha256: '2ebf418922c07f3c93427e6f08c1df9abfcc62094beed1cb0c69287a327cd3a3',
      present: migrationEolV2Validation.includes('batch candidate only') && migrationEolV2Validation.includes('migration-eol-canonical-hash-hardening-ci-doctor-v2.patch'),
      reviewState: 'amended v2 candidate addresses the v1 semantic-control blocker by implementer validation; independent pre-landing PASS and authorized DB replay still required',
      batchSemanticToken: 'migration-eol-canonical-hash-hardening-ci-doctor-v2'
    }
  ].filter((candidate) => candidate.present);

  const batchCoordinationText = `${batchTable}
${batchManifestCandidate}`;
  const batchMentionsCandidate = (candidate) => Boolean(
    (candidate.sha256 && batchCoordinationText.includes(candidate.sha256))
    || (candidate.sha256 && batchCoordinationText.includes(`${candidate.sha256.slice(0, 8)}...`))
    || batchCoordinationText.includes(candidate.artifact)
    || batchCoordinationText.includes(candidate.batchSemanticToken)
  );
  const omittedCandidates = queueCandidates.filter((candidate) => !batchMentionsCandidate(candidate));
  if (omittedCandidates.length) upsertFinding({
    id: 'AW-BATCH-CANDIDATE-INVENTORY-INCOMPLETE',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'hard-freeze batch queue omits live validation-machinery patch candidates that canon says must enter the single batch path',
    owner: 'Noe/Pat batch coordinators / CTO', refs: { integration: ref },
    evidence: {
      batchTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md',
      registration: 'lane-evidence/code-health/batch-candidate-registration-2026-12-17.md',
      manifestCandidate: batchManifestCandidate ? 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md partially reconciles inventory but remains CTO-unratified coordination markdown' : null,
      omittedCandidates: omittedCandidates.map((candidate) => ({
        key: candidate.key,
        artifact: candidate.artifact,
        sha256: candidate.sha256,
        reviewState: candidate.reviewState
      })),
      consequence: 'under the single-batch ruling, an omitted live patch candidate has no alternate lawful landing channel; omission can silently strand freeze/certification repairs',
      independentCorroboration: readFileAt(ref, 'lane-evidence/code-health/batch-queue-visibility-gatec-2026-12-17.md') ? 'lane-evidence/code-health/batch-queue-visibility-gatec-2026-12-17.md independently re-surfaces the Gate-C omission and proves candidate composition' : null
    },
    recommendedAction: 'Reconcile the batch inventory mechanically: either include each live candidate in the single batch queue with explicit review state, or mark it withdrawn/superseded/deferred by CTO canon. Do not infer omission means withdrawal.'
  });
  else if (queueCandidates.length) positive('batch-candidate-live-inventory-registered', 'all scanned live validation-machinery patch candidates are represented in the hard-freeze batch queue or explicitly registered there', {
    candidateCount: queueCandidates.length
  });

  const authoritativeBatchManifests = [...listFilesAt(ref, 'lane-evidence/noe'), ...listFilesAt(ref, 'lane-evidence/cto')]
    .filter((file) => /batch/i.test(file) && /manifest/i.test(file) && file.endsWith('.json'));
  if (!authoritativeBatchManifests.length) upsertFinding({
    id: 'AW-BATCH-AUTHORITATIVE-MACHINE-MANIFEST-MISSING',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'hard-freeze batch still has no authoritative machine-readable manifest; markdown tables and non-authoritative probes are the only coordination state',
    owner: 'CTO / Noe / batch coordinators', refs: { integration: ref },
    evidence: {
      noeTable: 'lane-evidence/noe/hard-freeze-batch-adjudication-table-2026-12-17.md is explicitly a working draft/coordination evidence and does not authorize landing',
      compositionInput: 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json is machine-readable but explicitly non-authoritative',
      manifestCandidate: batchManifestCandidate ? 'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md is a detailed candidate but remains markdown, CTO-unratified, and not schema-versioned machine state' : null,
      missingControls: ['authoritative included/deferred scope classes', 'exact full canonical patch hashes', 'dependency edges', 'review bindings', 'byte-restore operations', 'final execution order'],
      risk: 'scope drift or silent omission can occur while well-formed candidates accumulate faster than markdown prose is reconciled'
    },
    recommendedAction: 'Publish a schema-versioned authoritative batch manifest under CTO/Noe control before staging. Use the CI Doctor composition artifact only as input; independently bind exact full hashes, scope-cut decisions, dependencies, reviewers, byte-restore operations, and execution order.'
  });

  const compositionIncludesOracleWiring = batchCompositionInput.includes('462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb');
  const compositionIncludesOracleMachinery = batchCompositionInput.includes('1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef');
  if (compositionIncludesOracleWiring && !compositionIncludesOracleMachinery) upsertFinding({
    id: 'AW-BATCH-ORACLE-WIRING-MACHINERY-DEPENDENCY-BROKEN',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'batch composition probe includes oracle-manifest wiring but omits the oracle/money machinery patch that makes the wiring operative',
    owner: 'CI Doctor / CTO / Noe batch coordinators', refs: { integration: ref },
    evidence: {
      compositionInput: 'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json',
      wiringSha256: '462937847ae7eee8e9275269c63211945b498e35f2ef6d7c10a1ea6a1470c8cb',
      requiredMachinerySha256: '1674963678e2d04964c8a874b54080dd9f6a8c461923798b4b2b46ffaac33bef',
      complianceRequirement: 'lane-evidence/compliance/v5-oracle-manifest-wiring-canon-review-2026-12-17.md requires machinery plus exact manifest wiring in the same batch, or an explicit CTO-approved machinery-first sequence',
      consequence: 'the chained seven-patch probe proves mechanical applyability but does not exercise required-mode oracle validation; the manifest file is inert under the currently landed unhardened validator'
    },
    recommendedAction: 'Either add the exact oracle/money machinery patch to the same authoritative batch composition and replay required-mode positive/negative controls, or explicitly defer the wiring patch. Do not treat the current seven-patch chain as oracle-pin composition evidence.'
  });

  const migrationEolSha = ((migrationEolProposal.match(/[0-9a-f]{64}/) || [])[0]) || '40ccf610f30cc4322910a8d8278d1b393c7be147edfce8e9812fe2120c68a6a8';
  const migrationEolPresent = migrationEolProposal.includes(migrationEolSha);
  const migrationEolPlutoConditionalPass = migrationEolPlutoReview.includes('PASS-with-amendments as a conditional batch candidate') && migrationEolPlutoReview.includes(migrationEolSha);
  const migrationEolCodeHealthPass = migrationEolCodeHealthReview.includes('Verdict: PASS') && migrationEolCodeHealthReview.includes(migrationEolSha);
  const migrationEolDoctrineRatified = ctoDocs.some(({ text }) => text.includes('Normalize-once doctrine') && text.includes('RATIFIED') && text.includes('migration SQL'));
  const migrationEolCiDoctorFail = migrationEolCiDoctorReview.includes('Verdict: FAIL / do-not-batch-as-is') && migrationEolCiDoctorReview.includes(migrationEolSha);
  const migrationEolCodeHealthAmended = migrationEolCodeHealthAmendment.includes('PASS-with-required-amendment') && migrationEolCodeHealthAmendment.includes('CI-EOL-1');
  const migrationEolBlockedAsIs = migrationEolCiDoctorFail || migrationEolCodeHealthAmended;
  const migrationEolTableRegistered = batchTable.includes(migrationEolSha);
  const migrationEolV2Sha = ((migrationEolV2Validation.match(/[0-9a-f]{64}/) || [])[0]) || null;
  const migrationEolV2Present = Boolean(migrationEolV2Sha && migrationEolV2Validation.includes('batch candidate only'));
  const migrationEolV2TableRegistered = Boolean(migrationEolV2Sha && (batchTable.includes(migrationEolV2Sha) || batchTable.includes('migration-eol-canonical-hash-hardening-ci-doctor-v2.patch')));
  const migrationEolV2ReviewClaimed = Boolean(migrationEolV2Sha && qaHeartbeats.includes(migrationEolV2Sha) && qaHeartbeats.includes('status=claim'));
  const migrationEolV2QaPass = Boolean(migrationEolV2Sha && migrationEolV2QaReplay.includes('Verdict:** **PASS') && migrationEolV2QaReplay.includes(migrationEolV2Sha) && migrationEolV2QaReplay.includes('16/16'));
  const migrationEolV2CodeHealthPass = Boolean(migrationEolV2Sha && migrationEolV2CodeHealthReview.includes('Verdict: PASS') && migrationEolV2CodeHealthReview.includes(migrationEolV2Sha) && /independent semantic probes/i.test(migrationEolV2CodeHealthReview));
  const migrationEolV2PatchReviewComplete = migrationEolV2QaPass && migrationEolV2CodeHealthPass;
  if (migrationEolV2Present) {
    positive('batch-migration-eol-v1-blocker-addressed-by-v2', 'migration EOL v1 semantic-control blocker has an amended v2 candidate claiming multiline execution-byte, lone-CR/mixed-ending, and cross-surface parity controls', {
      supersededPatchSha256: migrationEolSha,
      v2PatchSha256: migrationEolV2Sha,
      validation: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md',
      caveat: 'implementer validation only; not independent review evidence'
    });
    if (migrationEolV2QaPass) positive('batch-migration-eol-v2-independent-db-replay-pass', 'QA independently replayed exact migration-EOL v2 bytes with 16/16 DB-backed migration-runner tests, 36/36 focused sync/traceability tests, canonical 244-migration manifest validation, and scratch side-effect refusal probes', {
      review: 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md',
      patchSha256: migrationEolV2Sha,
      scopeBoundary: 'patch-level mechanical/DB replay only; does not replace Pluto doctrine/semantic review or composed-batch dual-PASS review'
    });
    if (migrationEolV2PatchReviewComplete) positive('batch-migration-eol-v2-patch-review-complete', 'migration-EOL v2 now has independent QA DB-backed replay PASS plus code-health semantic/mechanical PASS on exact bytes; remaining gate is composed-batch assembly/dual-PASS execution rather than patch deficiency', {
      qaReplay: 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md',
      codeHealthReview: 'lane-evidence/code-health/migration-eol-v2-review-2026-12-17.md',
      patchSha256: migrationEolV2Sha
    });
    if (!migrationEolV2PatchReviewComplete) upsertFinding({
      id: 'AW-BATCH-MIGRATION-EOL-V2-REVIEW-PENDING',
      class: 'migration-chain', severity: migrationEolV2QaPass ? 'medium' : 'high', status: 'tracked-batch-candidate',
      title: migrationEolV2QaPass
        ? 'migration EOL canonical-hash v2 has independent mechanical/DB replay PASS but still awaits doctrine/semantic review and composed-batch dual-PASS execution'
        : migrationEolV2TableRegistered
          ? 'migration EOL canonical-hash v2 candidate is registered batch material but still lacks independent PASS and authorized DB replay'
          : 'migration EOL canonical-hash v2 candidate is batch-only but still lacks independent PASS, authorized DB replay, and batch-table registration',
      owner: 'CI Doctor implementation; Pluto/QA/code-health independent review; CTO batch coordination', refs: { integration: ref },
      evidence: {
        v2Patch: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-ci-doctor-v2.patch',
        v2PatchSha256: migrationEolV2Sha,
        validation: 'lane-evidence/ci-doctor/migration-eol-canonical-hash-hardening-v2-validation-2026-12-17.md',
        supersedesV1PatchSha256: migrationEolSha,
        priorV1Blocker: 'v1 artifact 40ccf610 was blocked as-is because the multiline-SQL execution-byte positive control was partly vacuous and doctrine amendments remained',
        implementerValidationClaims: ['multiline SQL fixture asserts LF-only execution bytes', 'lone-CR/mixed-ending content refused', 'runner/manifest/sync parity controls present', '36/36 focused tests and 244-migration manifest/sync validation pass'],
        requiredUnexecutedDbReplay: ['npx vitest run tests/unit/migration-runner.test.ts -t "CRLF migration worktree bytes"', 'npx vitest run tests/unit/migration-runner.test.ts -t "lone-CR and mixed-ending"'],
        batchTableRegistered: migrationEolV2TableRegistered,
        reviewClaimedUnderClaimCanon: migrationEolV2ReviewClaimed,
        qaIndependentMechanicalDbReplayPass: migrationEolV2QaPass,
        qaReplayReview: migrationEolV2QaPass ? 'lane-evidence/qa-engineer/migration-eol-v2-independent-replay-2026-12-17.md' : null,
        batchTableStillReferencesSupersededV1: migrationEolTableRegistered && !migrationEolV2TableRegistered,
        ctoDoctrineRuling: migrationEolDoctrineRatified ? 'lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md ratifies normalize-once canonical LF construction' : null
      },
      recommendedAction: migrationEolV2QaPass ? 'Do not batch the superseded v1 artifact. Route exact v2 bytes for Pluto doctrine/semantic review, then rely only on the composed-tree dual-PASS and exact final batch execution for closure.' : migrationEolV2TableRegistered ? 'Do not batch the superseded v1 artifact. Complete the claimed independent exact-v2 replay/review, including scratch-PostgreSQL migration-runner controls, before batch execution.' : 'Do not batch the superseded v1 artifact. Independent reviewers must review exact v2 bytes, at least one reviewer with scratch PostgreSQL must replay the required migration-runner controls, and the batch inventory must substitute/register the v2 hash explicitly before batch execution.'
    });
  }
  else if (migrationEolPresent && migrationEolTableRegistered && migrationEolPlutoConditionalPass) {
    if (migrationEolBlockedAsIs) positive('batch-migration-eol-review-triangulation', 'migration EOL reviews now triangulate on a required non-vacuous execution-byte control rather than treating the current patch as batch-final', {
      patchSha256: migrationEolSha,
      ciDoctorFail: migrationEolCiDoctorFail,
      codeHealthAmended: migrationEolCodeHealthAmended,
      plutoPassWithAmendments: migrationEolPlutoConditionalPass
    });
    else positive('batch-migration-eol-candidate-double-review-present', 'migration EOL canonical-hash candidate is in the batch table and carries Pluto PASS-with-amendments plus code-health independent PASS', {
      patchSha256: migrationEolSha,
      plutoConditionalPass: migrationEolPlutoConditionalPass,
      codeHealthPass: migrationEolCodeHealthPass
    });
    if (migrationEolBlockedAsIs || !migrationEolDoctrineRatified) upsertFinding({
      id: 'AW-BATCH-MIGRATION-EOL-DOCTRINE-OPEN',
      class: 'migration-chain', severity: 'high', status: migrationEolBlockedAsIs ? 'active' : 'tracked-batch-candidate',
      title: migrationEolBlockedAsIs ? 'migration EOL canonical-hash candidate is blocked as-is: execution-byte positive control is partly vacuous and ratified-doctrine amendments remain' : 'migration EOL canonical-hash candidate remains non-binding because CTO/migration-steward doctrine and residual CR/mixed-ending controls are not ratified',
      owner: 'CTO / migration steward / QA', refs: { integration: ref },
      evidence: {
        patchSha256: migrationEolSha,
        proposal: 'lane-evidence/qa-engineer/migration-eol-canonical-hash-hardening-proposal-2026-12-17.md',
        plutoReview: 'lane-evidence/pluto/migration-eol-canonicality-review-2026-12-17.md',
        codeHealthReview: 'lane-evidence/code-health/qa-migration-eol-hardening-review-2026-12-17.md',
        plutoConditionalPass: migrationEolPlutoConditionalPass,
        codeHealthPass: migrationEolCodeHealthPass,
        reviewerDivergence: migrationEolBlockedAsIs ? 'resolved in favor of Pluto/CI Doctor: code-health amended its original PASS and now concurs the multiline SQL execution-byte control is blocking' : 'Pluto requires explicit doctrine plus lone-CR/mixed-ending, multiline SQL positive control, and cross-surface parity controls before final batch PASS; code-health records related observations as non-blocking',
        ciDoctorReview: migrationEolCiDoctorFail ? 'lane-evidence/ci-doctor/migration-eol-hardening-review-2026-12-17.md verdict FAIL/do-not-batch-as-is for artifact 40ccf610' : null,
        codeHealthAmendment: migrationEolCodeHealthAmended ? 'lane-evidence/code-health/qa-migration-eol-review-amendment-2026-12-17.md amends PASS to PASS-with-required-amendment' : null,
        batchTableRegistered: migrationEolTableRegistered,
        ctoDoctrineRuling: migrationEolDoctrineRatified ? 'lane-evidence/cto/migration-lf-doctrine-ruling-2026-12-17.md ratifies normalize-once canonical LF construction; remaining blockers are evidence/control amendments, not byte-form doctrine' : null
      },
      recommendedAction: migrationEolBlockedAsIs ? 'Do not batch artifact 40ccf610 as-is. QA must amend the migration fixture with a multiline string/data literal and assert stored LF-only bytes, cover lone-CR/mixed-ending refusal and cross-surface parity under the now-ratified normalize-once doctrine, then republish the amended patch/hash for independent review.' : 'Obtain explicit CTO/migration-steward byte-form doctrine and reconcile reviewer divergence before treating the candidate as batch-final. If normalization is ratified, ensure residual CR/mixed-ending behavior, multiline SQL positive control, and parity control are mechanically pinned in the final batch artifact.'
    });
  }

  const settlementPatchSha = 'f84071c570cac96075bde5274332e39295acb2c564925f226687ff41e75bd679';
  const settlementTechnicallyPassed = settlementReview.includes('Technical verdict: PASS') && settlementReview.includes(settlementPatchSha);
  const settlementCtoDisposition = ctoDocs.some(({ text }) => text.includes('settlement-overlap') && text.includes('ratif'));
  const settlementCtoBatchIncludeRatified = ctoDocs.some(({ text }) => text.includes('settlement-overlap') && text.includes('BATCH-INCLUDE, ratified'));
  const settlementReferencePaths = Array.from(new Set(gitGrepAt(ref, settlementPatchSha, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean)));
  const settlementNonReviewPaths = new Set([
    'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
    'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md',
    'lane-evidence/noe/batch-manifest-candidate-2026-12-17.md',
    'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.md',
    'lane-evidence/ci-doctor/ci-validation-batch-composition-input-2026-12-17.json'
  ]);
  const settlementSecondPassFile = settlementReferencePaths.find((file) => {
    if (settlementNonReviewPaths.has(file) || file.startsWith('lane-evidence/anomaly-watcher/')) return false;
    const text = readFileAt(ref, file) || '';
    return text.includes(settlementPatchSha) && new RegExp('verdict[^\n]{0,160}PASS|PASS[^\n]{0,160}settlement', 'i').test(text);
  }) || null;
  const settlementConstructionProofInManifest = /fresh UUID per fixture invocation/i.test(batchManifestCandidate);
  const settlementInTable = batchTable.includes('Settlement-overlap') || batchTable.includes('settlement-overlap');
  if (settlementTechnicallyPassed && settlementInTable) positive('batch-settlement-overlap-technical-pass-registered', 'settlement-overlap isolation repair is registered in batch canon and has Pluto technical PASS for the exact patch', {
    patchSha256: settlementPatchSha
  });
  if (settlementTechnicallyPassed && settlementCtoBatchIncludeRatified && (!settlementSecondPassFile || !settlementConstructionProofInManifest)) upsertFinding({
    id: 'AW-BATCH-SETTLEMENT-SECOND-PASS-AND-PROOF-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'settlement-overlap batch-include is CTO-ratified but still lacks the required second independent PASS and/or manifest construction proof',
    owner: 'non-implementer reviewer / Noe batch manifest owner', refs: { integration: ref },
    evidence: {
      patch: 'lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch',
      patchSha256: settlementPatchSha,
      firstTechnicalPass: 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
      ctoRuling: 'lane-evidence/cto/settlement-isolation-disposition-ruling-2026-12-17.md',
      secondIndependentPassFile: settlementSecondPassFile,
      constructionProofInManifest: settlementConstructionProofInManifest,
      ctoRequirement: 'second independent PASS plus a manifest paragraph showing fresh UUID per fixture invocation is the positive-control/collision-matrix proof; DB-backed execution is satisfied by exact-SHA heavy validation post-landing'
    },
    recommendedAction: 'Obtain a non-implementer second PASS on the exact patch and update the manifest with the fresh-UUID construction proof before composition freeze. Do not treat CTO batch-include ratification alone as review completion.'
  });
  else if (settlementTechnicallyPassed && settlementCtoBatchIncludeRatified) positive('batch-settlement-overlap-second-pass-and-proof-present', 'settlement-overlap batch-include carries second independent PASS evidence and manifest construction proof', {
    patchSha256: settlementPatchSha,
    secondIndependentPassFile: settlementSecondPassFile
  });

  if (settlementTechnicallyPassed && !settlementCtoDisposition) upsertFinding({
    id: 'AW-BATCH-SETTLEMENT-OVERLAP-DISPOSITION-OPEN',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'settlement-overlap fixture isolation repair has technical PASS but still lacks explicit CTO disposition and final batch execution',
    owner: 'CTO / Noe / batch coordinators', refs: { integration: ref },
    evidence: {
      patch: 'lane-evidence/noe/settlement-overlap-test-isolation-repair-2026-12-17.patch',
      patchSha256: settlementPatchSha,
      review: 'lane-evidence/pluto/heavy-277-settlement-overlap-test-isolation-2026-12-17.md',
      batchTableRegistered: settlementInTable,
      validationImpact: 'exact heavy validation remains probabilistically red while the isolation repair is unlanded'
    },
    recommendedAction: 'CTO must explicitly classify the product-test repair and keep it in the governed batch. Final closure requires batch landing plus deterministic exact heavy validation, not merely the technical pre-landing PASS.'
  });
}

function scanValidationState(ref) {
  const plutoReview = readFileAt(ref, 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md') || '';
  const v4Failed = plutoReview.includes('Verdict: FAIL for the exact v4 patch artifact');
  const v5Failed = plutoReview.includes('Verdict: FAIL for the exact v5 patch artifact');
  const v6Failed = plutoReview.includes('Verdict: FAIL for the exact v6 patch artifact');
  const v7Failed = plutoReview.includes('Verdict: FAIL for the exact v7 patch artifact');
  const v8Failed = plutoReview.includes('Scanner v8 review') && plutoReview.includes('Verdict: FAIL for this exact patch artifact');
  const v8Proposal = readFileAt(ref, 'lane-evidence/noe/product-evidence-boundary-scanner-hardening-v8-proposal-2026-12-17.md') || '';
  const v8CurrentHash = (v8Proposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1] || null;
  const v8InitialFailedHash = '8bd06919c9725e514907d5f39e6b0858298c1aa35a2f00d14426521b5adeff3d';
  const v8CorrectedFailed = Boolean(v8CurrentHash && plutoReview.includes(`artifact \`${v8CurrentHash}\``) && plutoReview.includes('Scanner-evasion verdict: FAIL'));
  const v8RebasedPendingReview = Boolean(v8Failed && v8CurrentHash && v8CurrentHash !== v8InitialFailedHash && !v8CorrectedFailed);
  const scannerProposalFiles = listFilesAt(ref, 'lane-evidence/noe')
    .map((file) => ({ file, version: (file.match(/product-evidence-boundary-scanner-hardening-v(\d+)-proposal-/) || [])[1] }))
    .filter((row) => row.version)
    .sort((a, b) => Number(a.version) - Number(b.version));
  const latestScannerProposalFile = scannerProposalFiles.at(-1)?.file || null;
  const latestScannerProposal = latestScannerProposalFile ? (readFileAt(ref, latestScannerProposalFile) || '') : '';
  const latestScannerVersion = latestScannerProposalFile ? `v${scannerProposalFiles.at(-1).version}` : null;
  const latestScannerHash = (latestScannerProposal.match(/Patch sha256:\s*`([0-9a-f]{64})`/) || [])[1] || null;
  const latestReviewedFail = Boolean(latestScannerVersion && latestScannerHash && plutoReview.includes(latestScannerHash) && new RegExp(`${latestScannerVersion}[\\s\\S]{0,900}verdict:\\s*FAIL`, 'i').test(plutoReview));
  const latestReviewedPass = Boolean(latestScannerVersion && latestScannerHash && plutoReview.includes(latestScannerHash) && new RegExp(`${latestScannerVersion}[\\s\\S]{0,900}verdict:\\s*PASS`, 'i').test(plutoReview));
  const latestPendingReview = Boolean(latestScannerHash && !plutoReview.includes(latestScannerHash));
  const scannerVersion = latestScannerVersion || (v8Failed ? 'v8' : v7Failed ? 'v7' : v6Failed ? 'v6' : 'v5');
  const v5Proposal = readFileAt(ref, 'lane-evidence/noe/product-evidence-boundary-scanner-hardening-v5-proposal-2026-12-17.md') || '';
  if (v4Failed || v5Failed || v6Failed || v7Failed || v8Failed) upsertFinding({
    id: 'AW-VALIDATION-EVBOUNDARY-SCANNER-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: latestPendingReview
      ? `product/evidence boundary scanner ${scannerVersion} artifact ${latestScannerHash.slice(0, 12)} is published after prior-review FAILs but still lacks independent pre-landing PASS`
      : latestReviewedFail
        ? `product/evidence boundary scanner ${scannerVersion} failed independent pre-landing review; certification boundary remains open`
        : v8RebasedPendingReview
          ? `product/evidence boundary scanner v8 was regenerated after the initial artifact FAIL; current artifact ${v8CurrentHash.slice(0, 12)} still lacks independent pre-landing PASS`
          : `product/evidence boundary scanner ${scannerVersion} failed independent pre-landing review; certification boundary remains open`,
    owner: 'CI Doctor/Noe implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      failedPatchSha256: v8Failed ? '8bd06919c9725e514907d5f39e6b0858298c1aa35a2f00d14426521b5adeff3d' : 'f96db18b12efbf1fd7a5149803baf6b9836cc00fe226b9defe3aafda00444ae4',
      review: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md',
      v5ProposalPresent: Boolean(v5Proposal),
      v5Failed,
      v6Failed,
      v7Failed,
      v8Failed,
      v8CurrentHash,
      v8CorrectedFailed,
      v8RebasedPendingReview,
      latestScannerProposalFile,
      latestScannerVersion,
      latestScannerHash,
      latestReviewedPass,
      latestPendingReview,
      latestReviewedFail,
      latestFailureClasses: latestScannerVersion === 'v18' && latestReviewedFail ? ['local shadowing of approved path transforms accepted as canon-contained', 'lookalike path/os/fs/process objects satisfy module-identity-dependent grammar', 'module-contained __dirname exception can be invoked through unverified lookalike objects', 'fake mkdtemp/path.join(os.tmpdir()) chains can mimic unique arrangement roots'] : latestScannerVersion === 'v16' && latestReviewedFail ? ['relative canon escape accepted as literal evidence input', 'approved runtime root can escape canon through parent traversal', 'fixed shared mutable /tmp input indistinguishable from unique arrangement temporaries'] : null,
      v16ProgressNote: latestScannerVersion === 'v16' && latestReviewedFail ? 'Pluto credits v16 with correct grammar-first/dynamic-code fail-closed direction; failure is semantic containment/allowance correctness, not another dataflow shape' : null,
      v18ProgressNote: latestScannerVersion === 'v18' && latestReviewedFail ? 'Pluto verifies v18 closes the v17 execution fail-open minimum and preserves containment controls; residual failure is lexical import/module identity, with v19 scoped to verified node:path/node:fs/node:os bindings and fail-closed shadowing' : null,
      validationEvidenceInconsistency: latestPendingReview ? 'the prior reviewed revision failed independent evasion review; the latest proposal claims closure of those repro classes but has not yet received independent pre-landing PASS, and its deliberate collector-red/witness/Gate-C blockers remain certification-bearing' : latestReviewedFail ? 'latest scanner revision failed independent evasion review' : v8CorrectedFailed ? 'corrected v8 applies cleanly and its deliberate collector-red state is reproduced, but Pluto independently reproduced remaining scanner-evasion zero-finding classes plus witness symlink/atomicity gaps' : v8RebasedPendingReview ? 'initial v8 exact patch artifact failed because it did not apply cleanly to the moved integration base; Noe then published a rebased v8 artifact whose deliberate collector-red legitimacy behavior and evasion closure claims still lack independent pre-landing review' : v8Failed ? 'v8 exact patch artifact does not apply cleanly to the moved integration base, so claimed patched-tree validation is not evidence for the current candidate; validation-witness legitimacy remains incomplete' : v7Failed ? 'v7 exact patched-tree scans are green but Pluto reproduced zero-finding evasion classes; validation-witness artifact legitimacy/freeze disposition remains open' : v5Failed ? 'v5 proposal claimed live-scan green, but Pluto independent replay at the exact reviewed base exited 1 with 8 findings; even diagnostic hash substitution left 3 findings' : null,
      reproducedClasses: latestPendingReview ? ['prior-version blockers addressed only as unreviewed latest-proposal claims', 'deliberate collector artifact-legitimacy red state', 'witness freeze/legitimacy disposition unresolved', 'Gate-C/177121a heavy regression unresolved'] : latestReviewedFail ? ['latest scanner revision independent review FAIL; inspect Pluto canon for exact residual classes'] : v8CorrectedFailed ? ['variable-bound array-joined evidence construction', 'object-wrapped process capability flow', 'destructured direct promise dynamic import', 'chained promise dynamic import', 'witness symlink containment bypass', 'witness overwrite publication not atomic'] : v8Failed ? ['patch artifact validity failure on current base', 'stale validation-witness context despite ee7e8cb partial repair', 'artifact legitimacy incomplete'] : v7Failed ? ['variable-split static lane/evidence construction', 'inline dynamic-import member call bypass', 'computed dynamic-import specifier silent pass', 'process capability passed as parameter', 'validation-witness artifact legitimacy incomplete'] : v5Failed ? ['self-scan red at exact reviewed base', 'transitive cross-file helper-chain reachability', 'unresolved dynamic non-code lane/evidence construction'] : ['cross-file helper validation-input reachability', 'export/default/alias binding forms', 'bracket/globalThis/spread environment access', 'dynamic non-code lane/evidence construction', 'whole-file opaque-input suppression in registered consumers']
    },
    recommendedAction: 'Do not treat product/evidence separation as closed. CTO scanner-boundary doctrine terminates shape-patch iteration: the next candidate must state and enforce a bounded evidence-input grammar or fail closed by construction, then receive independent pre-landing PASS and exact final-candidate execution.'
  });

  const angelBatchConvergence = readFileAt(ref, 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md') || '';
  const scannerSilentSuccessFlagged = angelBatchConvergence.includes('scanner silent-success is a fail-open shape') && angelBatchConvergence.includes('silently exits 0 with zero output');
  const scannerExecutionWitnessCovered = /non-empty execution witness|files-scanned count|filesScanned|scan-root identity/i.test(latestScannerProposal);
  if (scannerSilentSuccessFlagged) upsertFinding({
    id: 'AW-VALIDATION-SCANNER-SILENT-SUCCESS-FAILOPEN',
    class: 'validation-evidence', severity: 'high', status: scannerExecutionWitnessCovered ? (latestReviewedFail ? 'tracked-active-repair' : 'tracked-batch-candidate') : 'active',
    title: scannerExecutionWitnessCovered
      ? latestReviewedFail
        ? 'scanner execution-witness hardening satisfied its v18 minimum but must be carried into v19 because the host artifact failed lexical-binding review'
        : 'scanner silent-success fail-open hardening is present in the latest proposal but still unlanded/unreviewed'
      : 'evidence-dependency scanner can silently exit 0 with zero output; scanner non-execution is indistinguishable from a clean scan',
    owner: 'Noe/CI Doctor scanner owners; independent reviewer; CTO batch coordination', refs: { integration: ref },
    evidence: {
      source: 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md update ~12:30 UTC',
      observedShape: 'scripts/evidence-dependency-scan.ts silently exited 0 with zero output in an environmentally confused lane; the same behavior reproduced with the unpatched scanner, so this is a machinery fail-open shape rather than evidence of a v16 regression',
      certificationImpact: 'CI or operator review can read a scanner non-execution as a green boundary scan because no execution witness is emitted',
      latestScannerVersion,
      latestScannerHash,
      executionWitnessInLatestProposal: scannerExecutionWitnessCovered,
      latestArtifactReviewedFail: latestReviewedFail,
      requiredWitnessFields: ['schema/version', 'scan-root identity', 'files-scanned count', 'findings count', 'verdict']
    },
    recommendedAction: 'Add a scanner-hardening requirement independent of the containment grammar: every invocation must emit a non-empty structured execution witness, and zero output must be treated as scanner non-execution/failure. Carry it through independent pre-landing PASS and the governed batch.'
  });

  const scriptEvidenceReview = readFileAt(ref, 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md') || '';
  const seR3Failed = scriptEvidenceReview.includes('Verdict: FAIL for SE-R3 closure');
  const seR3Passed = /Verdict:\s*PASS for SE-R3 closure/i.test(scriptEvidenceReview);
  const seR3ViktorReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/SE-R3-R13-R19-REVIEW.md') || '';
  const seR3PatReview = readFileAt(ref, 'lane-evidence/pat/v5-conformance-delta15-2026-12-17.md') || '';
  const seR3ViktorPassed = seR3ViktorReview.includes('VERDICT: PASS') && seR3ViktorReview.includes('SE-R3-R13') && seR3ViktorReview.includes('10/10 PASS') && seR3ViktorReview.includes('5/5 PASS');
  const seR3PatPassed = seR3PatReview.includes('SE-R3') && seR3PatReview.includes('second independent review') && seR3PatReview.includes('PASS');
  const seR3IndependentPassed = seR3Passed || seR3ViktorPassed;
  if (seR3Failed && !seR3IndependentPassed) upsertFinding({
    id: 'AW-VALIDATION-SE-R3-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'SE-R3 script-evidence packaging remains independently FAILed; atomic emission/run-identity/reproducibility closure is not established',
    owner: 'Atlas implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md',
      reproducedResiduals: ['nonempty output merged rather than refused', 'partial evidence remains after refusal', 'missing driver canonicalized to unknown-driver', 'invalid run identity accepted', 'host-local mutable proof inputs', 'host-specific freeze-env generator'],
      convergenceRunbookPrecondition: 'A1 freeze residuals include SE-R3 closure'
    },
    recommendedAction: 'Do not treat freeze-script evidence as certification-grade until Pluto or another independent reviewer passes exact repair revision with the required positive controls.'
  });
  else if (seR3IndependentPassed) positive('validation-se-r3-independent-pass', 'SE-R3 emission machinery has independent PASS coverage; Viktor reproduced 10/10 positive controls and 5/5 true binding-path fixture controls', {
    review: seR3ViktorPassed ? 'lane-evidence/viktor/fm-r1-r8-review/SE-R3-R13-R19-REVIEW.md' : 'lane-evidence/pluto/scriptevidence-emitter-and-pin-provenance-review-2026-12-17.md',
    secondReviewPresent: seR3PatPassed,
    scope: 'emission machinery only; FM-V1 producer self-certification and lane-harness governance remain separate findings'
  });

  const ivcReview = readFileAt(ref, 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md') || '';
  const angelIvcSecondReview = readFileAt(ref, 'lane-evidence/angel/ivc-r9-r11-second-review-2026-12-17.md') || '';
  const viktorRepairVerification = readFileAt(ref, 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md') || '';
  const ivcR5R8OpenInPlutoReview = ivcReview.includes('IVC-R5') && ivcReview.includes('IVC-R8');
  const ivcR5R8PlutoSubstantialClosure = ivcReview.includes('substantial technical closure of the four named residuals');
  const ivcR9R11Open = ivcReview.includes('IVC-R9') && ivcReview.includes('IVC-R10') && ivcReview.includes('IVC-R11');
  const ivcR5R8IndependentPass = viktorRepairVerification.includes('71f74693') && /IVC-R5\.\.R8:\s*\*\*PASS\*\*/.test(viktorRepairVerification);
  if (ivcR5R8PlutoSubstantialClosure) positive('validation-ivc-r5-r8-technical-closure-reproduced', 'Pluto independently reproduces substantial technical closure of the four named IVC-R5..R8 residuals; certification remains blocked by newer R9..R11 amendments and other validation blockers', {
    review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
    procedureCaveat: 'CTO propagation-window ruling adjudicates the in-flight 71f74693 landing as not a violation; the no-precedent forward rule still applies after the enforcement clock'
  });
  else if (ivcR5R8IndependentPass) positive('validation-ivc-r5-r8-independent-pass-present', 'Viktor wave-6 records PASS for the landed IVC-R5..R8 repair; procedural freeze compliance is tracked separately because the PASS is post-landing', {
    review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md',
    procedureCaveat: 'CTO forward rule requires pre-landing PASS; post-landing PASS does not cure a procedure violation'
  });
  else if (ivcR5R8OpenInPlutoReview) upsertFinding({
    id: 'AW-VALIDATION-IVC-R5-R8-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'tracked-active-repair',
    title: 'integrated-validation collector IVC-R5..R8 residuals lack an independent closure PASS',
    owner: 'Release Tester implementation; Pluto/Viktor independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
      residualClasses: ['write-time artifact containment escape', 'mutable authority/matrix input rereads', 'predictable/non-unique staging', 'post-rename refusal leaves emitted bundle'],
      convergenceRunbookPrecondition: 'A1 freeze residuals include IVC closure'
    },
    recommendedAction: 'Keep convergence/pin blocked until the exact repair revision has independent closure evidence and freeze-procedure compliance.'
  });
  const ivcR9R11ScopedPass = ivcReview.includes('PASS-with-amendments for the scoped R9') && ivcReview.includes('8f1c06d05f5511c3');
  const ivcR9R11SecondPass = angelIvcSecondReview.includes('PASS — eligible as batch material') && angelIvcSecondReview.includes('8f1c06d05f5511c3');
  if (ivcR9R11ScopedPass) positive('validation-ivc-r9-r11-scoped-staged-pass', ivcR9R11SecondPass ? 'IVC-R9..R11 staged repair now carries Pluto PASS-with-amendments plus Angel second independent PASS; final certification still awaits batch landing, collector-byte review, and exact-pack execution' : 'Pluto independently gives PASS-with-amendments to the staged IVC-R9..R11 machinery patch; final certification still awaits second review, batch landing, collector-byte review, and exact-pack execution', {
    review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
    secondReview: ivcR9R11SecondPass ? 'lane-evidence/angel/ivc-r9-r11-second-review-2026-12-17.md' : null,
    patchSha256Prefix: '8f1c06d05f5511c3',
    cleanupSurfacingRuling: ivcR9R11SecondPass ? 'Angel rules cleanup-failure surfacing NONBLOCKING; verified amendment may ride as hardening' : null
  });
  if (ivcR9R11Open) upsertFinding({
    id: 'AW-VALIDATION-IVC-R9-R11-OPEN',
    class: 'validation-evidence', severity: ivcR9R11SecondPass ? 'medium' : 'high', status: ivcR9R11SecondPass ? 'tracked-batch-candidate' : 'tracked-active-repair',
    title: ivcR9R11SecondPass
      ? 'IVC-R9..R11 staged repair has two independent PASS reviews; final collector/certification closure remains pending batch execution'
      : ivcR9R11ScopedPass
        ? 'IVC-R9..R11 staged repair has scoped Pluto PASS-with-amendments, but final collector/certification closure remains pending batch execution'
        : 'integrated-validation collector still has Pluto IVC-R9..R11 amendments after the R5..R8 repair',
    owner: 'Release Tester implementation; Pluto independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/pluto/integrated-validation-collector-increment-residual-review-2026-12-17.md',
      residualClasses: ['duplicate artifact identity not rejected before write', 'staging cleanup not exception-safe across all pre-commit failure paths', 'quarantine identity remains PID-predictable'],
      stagedRepair: ivcR9R11ScopedPass ? 'patch sha256 prefix 8f1c06d05f5511c3 independently PASS-with-amendments; not final closure' : null,
      secondIndependentPass: ivcR9R11SecondPass ? 'Angel reproduced 73/73 suites plus own R9 collision construction and ruled cleanup surfacing NONBLOCKING' : null,
      proceduralStatus: 'CTO propagation-window ruling adjudicates 71f74693 as not a violation because it landed inside the bounded 15-minute propagation window; subsequent unreviewed landings are zero-tolerance'
    },
    recommendedAction: ivcR9R11SecondPass ? 'Include the exact reviewed patch in the governed batch without refreshing collector allowances prematurely; final closure requires batch landing, final collector-byte review, and exact-pack execution at the landed commit.' : 'Do not treat IVC as certification-closed until R9..R11 are repaired and independently passed. Any new repair landing after the enforcement clock must have pre-landing independent PASS.'
  });

  const integratedCollector = readFileAt(ref, 'lib/integrated-validation-collector.ts') || '';
  const integratedCli = readFileAt(ref, 'scripts/integrated-validation-collect.ts') || '';
  const hasFailClosedDoctrine = /no skip-if-missing/i.test(integratedCollector) && /no skip-if-missing/i.test(integratedCli);
  if (hasFailClosedDoctrine) positive('validation-collector-failclosed-doctrine-present', 'integrated-validation collector/CLI retain explicit no-skip-if-missing fail-closed doctrine comments');
  else upsertFinding({
    id: 'AW-VALIDATION-COLLECTOR-DOCTRINE-MISSING', class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'integrated-validation collector/CLI no longer carries the expected fail-closed doctrine marker',
    owner: 'Release Tester / CTO', refs: { integration: ref }, evidence: { collectorBytes: integratedCollector.length, cliBytes: integratedCli.length },
    recommendedAction: 'Inspect implementation behavior, not just comments; doctrine-marker loss is a drift tripwire requiring exact review.'
  });

  const witness = readFileAt(ref, 'scripts/validation-witness.mjs');
  if (witness) {
    const hostPathLine = firstLineEvidence(witness, 'C:/Users/');
    const credentialFallbackLine = firstLineEvidence(witness, "PGPASSWORD: process.env.PGPASSWORD || 'lpos'");
    const fullEnvironmentLine = firstLineEvidence(witness, 'env: { ...process.env') || firstLineEvidence(witness, 'env: process.env');
    const directOutputWriteLine = firstLineEvidence(witness, "writeFileSync(args.get('out'");
    const executableProvenancePresent = witness.includes('psql_sha256') || witness.includes('executableProvenance');
    const narrowRepairPass = viktorRepairVerification.includes('6a0de204') && /validation-witness PGPASSWORD removal — verdict: PASS/.test(viktorRepairVerification);
    if (narrowRepairPass) positive('validation-witness-narrow-host-credential-pass', 'Viktor assigned verification records PASS for the narrow host-path/credential-fallback repair arc; broader artifact-legitimacy residuals are tracked separately', {
      review: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md'
    });
    if (hostPathLine || credentialFallbackLine || fullEnvironmentLine || directOutputWriteLine || !executableProvenancePresent) upsertFinding({
      id: 'AW-VALIDATION-WITNESS-HOST-CREDENTIAL-DRIFT',
      class: 'validation-evidence', severity: 'high', status: 'active',
      title: hostPathLine
        ? 'validation-witness machinery contains host-specific executable fallback, credential fallback, and/or full-environment propagation'
        : narrowRepairPass
          ? 'validation-witness narrow host/credential repair is PASS, but the landed artifact still lacks certification-grade containment and executable provenance'
          : 'validation-witness machinery still contains credential fallback and/or full-environment propagation after host-path repair',
      owner: 'Metric / Viktor / CTO; Pluto independent artifact-legitimacy review', refs: { integration: ref },
      evidence: {
        file: 'scripts/validation-witness.mjs',
        hostPathLine,
        credentialFallbackLine,
        fullEnvironmentLine,
        directOutputWriteLine,
        executableProvenancePresent,
        narrowRepairPass,
        viktorReview: 'lane-evidence/viktor/rc-pin-7f33a19-verification/REPAIR-VERIFICATION-0248.md wave-9 narrow PASS verdict',
        plutoReview: 'lane-evidence/pluto/product-evidence-boundary-repair-residual-review-2026-12-17.md scanner v7/v8 review witness legitimacy residuals',
        operationalEffect: hostPathLine
          ? 'current integration fails host-path scan and the artifact is not legitimate certification machinery'
          : 'host-path defect appears repaired, but one or more legitimacy tripwires remain: credential fallback, whole-process-environment propagation, direct uncontained output write, or missing executable provenance'
      },
      recommendedAction: 'Complete the CTO-ordered repair before pin selection: no credential fallback, minimal explicit environment, executable identity witness, contained/atomic output; obtain independent verification through the required pre-landing process for any further validation-machinery landing.'
    });
    else positive('validation-witness-host-credential-boundary', 'validation-witness machinery has no mechanical host-path/credential-fallback/full-environment tripwire');
  }
  const g14Materiality = readFileAt(ref, 'lane-evidence/noe/rt-g24v-01-applicability-materiality-2026-12-17.md') || '';
  const rtG24Ruling = readFileAt(ref, 'lane-evidence/cto/rt-g24v-01-disposition-ruling-2026-12-17.md') || '';
  const rtG24RepairRuled = rtG24Ruling.includes('REPAIR REQUIRED') && rtG24Ruling.includes('waiver rejected');
  if (g14Materiality.includes('zero-applicability waiver is impossible') && g14Materiality.includes('production CLI')) upsertFinding({
    id: 'AW-VALIDATION-RT-G24V-01-LIVE-CONTROL-DEAD',
    class: 'validation-evidence', severity: 'high', status: rtG24RepairRuled ? 'tracked-batch-candidate' : 'active',
    title: rtG24RepairRuled ? 'RT-G24V-01 waiver is rejected and repair is CTO-required before binding RC; production rollup CLI still lacks the required g14 applicability injection' : 'RT-G24V-01 is materially applicable but the production rollup CLI lacks required g14 applicability injection; a live consequential-mutation control is dead outside tests',
    owner: 'CTO / Release Tester / batch implementation owner', refs: { integration: ref },
    evidence: {
      materialityFact: 'lane-evidence/noe/rt-g24v-01-applicability-materiality-2026-12-17.md',
      minimumCertainApplicableScripts: ['EG-01', 'EG-02', 'EG-04', 'EG-15', 'EG-16', 'EG-33'],
      consequence: 'zero-applicability waiver is impossible; binding RC validation cannot rely on the current production-path g14_cross_reference control',
      requiredRepairShape: ['canon/hash-bound applicability derivation', 'production CLI injection of g14ApplicableScriptIds', 'positive control fails when required cross-reference is absent', 'positive control passes only when correct cross-reference exists'],
      batchManifestState: 'Noe batch-manifest candidate classifies RT-G24V-01 repair/waiver decision as required before manifest freeze',
      ctoDisposition: rtG24RepairRuled ? 'lane-evidence/cto/rt-g24v-01-disposition-ruling-2026-12-17.md rejects waiver and requires hash-bound applicability derivation plus production-path positive controls before binding RC' : null
    },
    recommendedAction: 'Treat RT-G24V-01 as certification-blocking. Do not waive as vacuous. Implement the applicability-input repair off-branch, independently review exact bytes, and include it in the governed batch or an explicitly sequenced follow-up before binding RC validation.'
  });

  const fmReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md') || '';
  const fmClosureEvidence = readFileAt(ref, 'lane-evidence/atlas/fm-r1-r8-closure-evidence-2026-12-17.md') || '';
  const fmReReview = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md') || '';
  const angelFmReproduction = readFileAt(ref, 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md') || '';
  const fmHardeningNotice = readFileAt(ref, 'lane-evidence/atlas/fm-v3-v4-obs1-hardening-notice-2026-12-17.md') || '';
  const fmV3Review = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md') || '';
  const fmCiDoctorReview = readFileAt(ref, 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md') || '';
  const fmCiRepairNotice = readFileAt(ref, 'lane-evidence/atlas/ci-fm-hardening-closure-notice-2026-12-17.md') || '';
  const fmCiClosureReview = readFileAt(ref, 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md') || '';
  const fmViktorCiAddendum = readFileAt(ref, 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md') || '';
  const fmRepairClaimsClosure = fmClosureEvidence.includes('repairs complete and control-verified') && fmClosureEvidence.includes('11/11 pass');
  const fmV1Open = fmReview.includes('VERDICT: FAIL') && fmReview.includes('FM-V1') && fmReview.includes('operator self-certification channel');
  const fmReReviewPass = fmReReview.includes('VERDICT: PASS') && fmReReview.includes('15/15 PASS');
  const fmSecondIndependentPass = angelFmReproduction.includes('15/15 PASS reproduced') && angelFmReproduction.includes('FM-C15');
  const fmPostReviewHardening = fmHardeningNotice.includes('58ebc3d9') && fmHardeningNotice.includes('19/19');
  const fmMachineryLastChange = lastCommitTimeSeconds(ref, 'lane-evidence/atlas/uat-execution/harness/produce-freeze-members.mjs');
  const fmViktorReviewTime = commitTimeSeconds('b5a33287');
  const fmAngelReviewTime = commitTimeSeconds('bad1dbc4');
  const fmReviewsStale = Boolean(fmPostReviewHardening && fmMachineryLastChange && fmViktorReviewTime && fmAngelReviewTime && fmMachineryLastChange > fmViktorReviewTime && fmMachineryLastChange > fmAngelReviewTime);
  const fmCurrentViktorPass = fmV3Review.includes('VERDICT: PASS') && fmV3Review.includes('19/19 PASS') && fmV3Review.includes('FM-C16..C19');
  const fmCurrentCiDoctorPass = fmCiDoctorReview.includes('second independent PASS') && fmCiDoctorReview.includes('PASS — 19/19') && fmCiDoctorReview.includes('CI-FM-1');
  const fmCurrentHardeningResidualsOpen = fmCiDoctorReview.includes('CI-FM-1') && fmCiDoctorReview.includes('CI-FM-2') && fmCiDoctorReview.includes('CI-FM-3');
  const fmCiRepairPublished = fmCiRepairNotice.includes('29f73b09') && fmCiRepairNotice.includes('22/22') && fmCiRepairNotice.includes('CI-FM-1/2/3');
  const fmFinalCiDoctorPass = fmCiClosureReview.includes('PASS') && fmCiClosureReview.includes('22/22');
  const fmFinalViktorPass = fmViktorCiAddendum.includes('VERDICT: PASS on final landed bytes') && fmViktorCiAddendum.includes('22/22');
  const fmFinalDualPass = fmFinalCiDoctorPass && fmFinalViktorPass;
  const fmPass = /VERDICT:\s*PASS/i.test(fmReview) || fmReReviewPass || (fmClosureEvidence.includes('Independent') && fmClosureEvidence.includes('VERDICT: PASS'));
  if (fmV1Open && !fmPass) upsertFinding({
    id: 'AW-VALIDATION-FM-V1-SELF-CERT-OPEN',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: fmRepairClaimsClosure ? 'freeze-member journal/producer FM repair claims closure but still lacks independent pre-landing PASS for binding use' : 'freeze-member journal/producer still leaves scans.* as an operator self-certification channel',
    owner: 'Atlas implementation; Viktor independent review', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md',
      reproducedChain: ['operator scans.* facts accepted outside CERTIFICATION_KEYS', 'harnessProvenance copies journal.scans verbatim', 'rollup carries verbatim values', 'validator gates on scalar values without parsing harnessScanRef content'],
      observationalResiduals: ['prototype-pollution dotted-key segment guard missing', 'checkout-clean witness does not bind pin', 'mark timestamps operator-asserted'],
      positiveControlStatus: 'Viktor reproduces 11/11 controls PASS but verdict remains FAIL for FM-V1',
      atlasRepair: fmRepairClaimsClosure ? 'lane-evidence/atlas/fm-r1-r8-closure-evidence-2026-12-17.md claims FM-R1..R8 closure with 11/11 producer controls plus live smoke; independent review still required' : null,
      repairCommit: fmRepairClaimsClosure ? '2562e80e/c91c5e47 lane-evidence machinery+evidence; lane-evidence landing is freeze-allowed but not certification proof' : null
    },
    recommendedAction: fmRepairClaimsClosure ? 'Independent reviewer must reproduce the 11/11 journal/producer controls and binding-path behavior against the exact post-repair bytes before any certification reliance; keep FM output non-binding until that PASS and batch inclusion.' : 'Do not treat freeze-member producer output as binding-usable until scans.* is witness/machine-derived or validator parses and verifies harnessScanRef content; repair through the off-branch batch path with independent PASS.'
  });
  else if (fmPass) positive('validation-freeze-member-producer-independent-pass', fmReReviewPass ? (fmReviewsStale ? 'Viktor re-review PASSed the pre-hardening FM-V1/V2 repair bytes with 15/15 controls; that PASS is stale for current post-58ebc3d9 machinery' : 'Viktor re-review PASSes the FM-V1/V2 forgery-channel repair at exact landed bytes with 15/15 controls and original PoC refusals') : 'Viktor independent review records PASS for freeze-member producer/journal machinery', {
    review: fmReReviewPass ? 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md' : 'lane-evidence/viktor/fm-r1-r8-review/VERDICT.md'
  });
  if (fmSecondIndependentPass && !fmReviewsStale) positive('validation-freeze-member-producer-second-independent-pass', 'Angel independently reproduced the FM-V1/V2 closure controls 15/15 on landed bytes, completing the second non-implementer verification layer', {
    review: 'lane-evidence/angel/batch-convergence-verification-2026-12-17.md'
  });
  if (fmCurrentViktorPass) positive('validation-freeze-member-producer-current-bytes-independent-pass', fmCiRepairPublished ? 'Viktor independently PASSed the pre-repair 19/19 post-hardening bytes; that PASS is stale for the current 22/22 CI-FM repair bytes' : 'Viktor independently PASSes the current post-hardening freeze-member producer bytes with 19/19 controls, closing FM-V3/FM-V4/OBS-1 standing observations', {
    review: 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md',
    scope: 'first independent PASS on current 19/19 machinery bytes; second independent PASS still required for batch/binding reliance',
    residual: 'journal authenticity remains procedural rather than cryptographic; witness headSha presence requirement is a cosmetic hardening observation'
  });
  if (fmReviewsStale && !fmCurrentViktorPass) upsertFinding({
    id: 'AW-VALIDATION-FM-CURRENT-BYTES-UNREVIEWED',
    class: 'validation-evidence', severity: 'high', status: 'active',
    title: 'freeze-member producer machinery changed after both independent PASSes; current FM bytes have no independent pre-reliance review',
    owner: 'Atlas / assigned independent reviewer / CTO certification gate', refs: { integration: ref },
    evidence: {
      postReviewHardeningCommit: '58ebc3d9',
      hardeningNotice: 'lane-evidence/atlas/fm-v3-v4-obs1-hardening-notice-2026-12-17.md',
      stalePasses: ['Viktor b5a33287 reviewed pre-hardening 15/15 bytes', 'Angel bad1dbc4 reproduced pre-hardening 15/15 bytes'],
      machineryLastChangeEpoch: fmMachineryLastChange,
      viktorReviewEpoch: fmViktorReviewTime,
      angelReviewEpoch: fmAngelReviewTime,
      canonInconsistency: 'Atlas notice calls Viktor the first PASS on final bytes even though the hardening commit postdates that review; current 19/19-control bytes are not the reviewed 15/15 bytes',
      claimedNewControls: 'FM-C16..C19 cover pin-bound checkout witness, timestamp fabrication bounds, and scalar/artifact agreement'
    },
    recommendedAction: 'Treat all pre-hardening FM PASS evidence as historical. Require independent review of the exact current 19/19 machinery bytes before any certification reliance, and correct the canon claim that Viktor reviewed final bytes.'
  });
  if (fmCurrentCiDoctorPass) positive('validation-freeze-member-producer-current-bytes-second-pass', fmCiRepairPublished ? 'CI Doctor independently reproduced the pre-repair 19/19 machinery as a second PASS-with-residuals; that PASS is stale for the current 22/22 CI-FM repair bytes' : 'CI Doctor independently reproduces 19/19 journal/producer controls plus emission/containment/end-to-end suites and counts as a second non-implementer machinery PASS, while explicitly narrowing hardening closure', {
    review: 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md',
    caveat: 'PASS covers machinery logic/controls, not real-DB smoke; CI-FM-1..CI-FM-3 cheap hardening residuals remain open'
  });
  if (fmFinalDualPass) positive('validation-freeze-machinery-final-bytes-dual-pass', 'CI Doctor and Viktor independently PASS the final 22/22 freeze journal/producer bytes; CI-FM-1..3 are closed and only the documented procedural journal-authenticity limit remains', {
    ciDoctorReview: 'lane-evidence/ci-doctor/ci-fm-closure-review-2026-12-17.md',
    viktorAddendum: 'lane-evidence/viktor/fm-r1-r8-review/CI-FM-HARDENING-ADDENDUM.md',
    scope: 'lane-evidence freeze machinery final bytes; binding use still requires governed batch/pin/heavy-validation path'
  });
  if (fmCurrentHardeningResidualsOpen && !fmFinalDualPass) upsertFinding({
    id: 'AW-VALIDATION-FM-HARDENING-RESIDUALS-OPEN',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-active-repair',
    title: fmCiRepairPublished ? 'CI-FM hardening residuals have a 22/22 repair publication, but the new machinery bytes still lack independent verification' : 'FM-V3/FM-V4/OBS-1 hardening is only partial: missing headSha, mutable/missing createdAt, and unresolved-artifact paths bypass cheap fail-closed controls',
    owner: 'Atlas / batch machinery reviewer', refs: { integration: ref },
    evidence: {
      review: 'lane-evidence/ci-doctor/fm-v3-v4-obs1-review-2026-12-17.md',
      reproducedBypasses: ['missing observed.headSha reaches scan corroboration without pin-binding refusal', 'missing or mutated top-level createdAt skips lifetime/future fabrication bounds', 'missing locally resolvable harness scan artifact degrades scalar/artifact agreement to warning-only deferral'],
      reviewerPosture: 'second independent PASS for machinery with residuals; explicitly not closure approval for FM-V3/FM-V4/OBS-1 hardening claims',
      overclaimCorrected: 'Atlas notice/closure language must not record the three standing OBS items as fully closed until these repairs land and are independently reprobed',
      inherentLimitContext: 'attacks generally require malformed/fabricated journals, but these are cheap input-validation/tamper-evidence controls rather than cryptographic authenticity requirements',
      repairPublication: fmCiRepairPublished ? 'Atlas 29f73b09/f8d7c01a repair notice claims FM-C20..C22, header-bound chain genesis, mandatory createdAt/headSha, mandatory artifact corroboration, 22/22 controls, and live smoke; honestly marked as new bytes awaiting verification' : null
    },
    recommendedAction: fmCiRepairPublished ? 'Treat 29f73b09 as unreviewed repair bytes. An independent reviewer must replay 22/22 journal controls plus emission/containment/end-to-end suites and specifically probe missing headSha, missing/mutated createdAt, and missing artifact refusal before any certification reliance or closure claim.' : 'Repair in lane-evidence machinery or the governed batch as applicable: require exact observed.headSha presence/match, require and tamper-bind createdAt, and fail closed or validator-verify scalar/artifact agreement when the artifact is unavailable. Obtain independent reprobe before marking FM-V3/FM-V4/OBS-1 closed.'
  });
  if (fmCurrentViktorPass && !fmCurrentCiDoctorPass) upsertFinding({
    id: 'AW-VALIDATION-FM-CURRENT-BYTES-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'current 19/19 freeze-member producer bytes have first independent PASS but still require second independent PASS before batch/binding reliance',
    owner: 'assigned non-implementer reviewer / Atlas / batch coordinators', refs: { integration: ref },
    evidence: {
      firstCurrentBytesPass: 'lane-evidence/viktor/fm-r1-r8-review/FM-V3-V4-OBS1-REVIEW.md',
      currentControlCount: '19/19 including FM-C16..C19',
      preHardeningPasses: 'Viktor b5a33287 and Angel bad1dbc4 remain valid for the earlier FM-V1/V2 15/15 scope but do not count as second review of the newer hardened bytes',
      batchManifestState: 'Noe batch-manifest candidate explicitly requires second independent PASS if the newer hardened bytes are used for binding evidence',
      inherentResidual: 'journal authenticity remains procedural, not cryptographic; this is adjudicator-visible rather than cheaply eliminable'
    },
    recommendedAction: 'Claim and execute a non-implementer second PASS against the exact current 19/19 bytes under reviewer-claim canon. Treat FM output as non-binding until that review plus the governed batch/pin path completes.'
  });
  if (fmReReviewPass && !fmSecondIndependentPass) upsertFinding({
    id: 'AW-VALIDATION-FM-BATCH-SECOND-PASS-PENDING',
    class: 'validation-evidence', severity: 'medium', status: 'tracked-batch-candidate',
    title: 'freeze-member journal/producer has first independent PASS but batch doctrine still requires second review plus exact batch provenance',
    owner: 'assigned independent batch reviewer / Atlas / batch coordinators', refs: { integration: ref },
    evidence: {
      firstPass: 'lane-evidence/viktor/fm-r1-r8-review/FM-V1-V2-REVIEW.md',
      closureScope: 'FM-V1/V2 forgery channel closed at journal, machine-witness, and producer layers; SE-R3 emission machinery separately double-PASSed',
      nonBlockingResiduals: ['journal authenticity remains procedural rather than cryptographic', 'producer does not yet cross-check artifact scalar content against journal scalars', 'FM-V3/V4/V5 checkout-pin/timestamp/server-env witness limitations remain appendix-tracked'],
      bindingUseGate: 'batch landing, heavy green, pin, and actual binding artifact emission remain required'
    },
    recommendedAction: 'Assign a non-implementer second reviewer for the exact post-repair bytes and carry Viktor non-blocking residuals in the batch appendix. Do not use FM output as binding evidence before the governed batch/pin path completes.'
  });
}

function scanSharedWorktreeObservation() {
  const status = git(['status', '--short'], { allowFailure: true });
  if (!status.ok) return;
  const dirtyProduct = lines(status.stdout).map((line) => line.slice(3))
    .filter((file) => /^(app|lib|db|tests|scripts|\.github)\//.test(file));
  if (dirtyProduct.length) positive('shared-worktree-product-dirt-observed', 'shared local clone has uncommitted product/validation-surface modifications; scanner scans committed refs only and does not treat local dirt as canon', {
    files: dirtyProduct,
    caution: 'do not land these changes without independent pre-landing PASS if they are validation infrastructure; product surfaces remain frozen'
  });
}

function writeMarkdownReport(register, reportPath) {
  const active = register.findings.filter((finding) => !['resolved', 'closed'].includes(finding.status));
  const out = [];
  out.push('# Anomaly Watcher scan heartbeat', '');
  out.push(`Generated: ${register.generatedAt}`);
  out.push(`Integration: \`${register.refs.integration.sha}\``);
  out.push(`Main: \`${register.refs.main.sha}\``);
  out.push(`Freeze ruling commit: \`${register.freeze.commit}\``, '');
  out.push('## Active / tracked findings', '');
  if (!active.length) out.push('No active findings detected by the mechanical scanners.');
  else for (const finding of active) out.push(`- **${finding.severity.toUpperCase()}** \`${finding.id}\` — ${finding.title} — status \`${finding.status}\`; owner: ${finding.owner}`);
  out.push('', '## Positive controls / non-anomalies', '');
  for (const check of register.positiveChecks) out.push(`- \`${check.id}\` — ${check.summary}`);
  out.push('', '## Scan limits', '');
  out.push('- Scans bind to committed `origin/main` and `origin/devin/phase11-ancillary-election-consent` refs, not uncommitted shared-worktree dirt.');
  out.push('- Historical adjudicated items are tracked as such rather than re-escalated as new: main duplicate 0136/static manifest are accepted pre-convergence transient state; #140 collapse shape is CTO-adjudicated; z-paired legacy migrations are not exact numeric-token collisions.');
  out.push('- Financial scanning is a targeted ratchet for adjudicated escrow/PF shapes plus the known G2 sequence-allocation residual, not a complete MC-02 implementation.');
  out.push('- Validation-evidence scanning is a tripwire for known forbidden/pass-vacuity shapes and currently open certification-boundary defects; it does not prove semantic correctness of scanner implementations.');
  fs.writeFileSync(reportPath, `${out.join('\n')}\n`);
}

const started = Date.now();
const fetch = git(['fetch', 'origin', mainBranch, integrationBranch], { allowFailure: true, timeout: 60000 });
if (!fetch.ok) scanErrors.push({ scan: 'fetch', error: fetch.stderr || 'fetch failed' });
const tips = {
  integration: git(['rev-parse', integrationRef]).stdout.trim(),
  main: git(['rev-parse', mainRef]).stdout.trim()
};
const branchTips = scanBranchIntegrity(tips);
const migration = {
  integration: scanMigrationSurface(tips.integration, 'integration'),
  main: scanMigrationSurface(tips.main, 'main')
};
const migrationDivergence = scanMigrationDivergence(tips.integration, tips.main);
const freeze = scanFreezeWindow(tips.integration);
const financial = scanFinancialInvariants(tips.integration);
scanForbiddenPatterns(tips.integration);
scanMergeShape(tips);
scanValidationState(tips.integration);
scanGrandfatheredArtifacts(tips.integration);
scanLaneEvidenceHarnessIntegrity(tips.integration);
scanBatchCandidateState(tips.integration);
scanBindingRcState(tips.integration);
scanSharedWorktreeObservation();
if (!isAncestor(freezeCommit, tips.integration)) upsertFinding({
  id: 'AW-FREEZE-RULING-NOT-ANCESTOR', class: 'freeze-window', severity: 'critical', status: 'active',
  title: 'freeze ruling commit is not an ancestor of integration tip; scan baseline invalid',
  owner: 'Anomaly Watcher / CTO', refs: { integration: tips.integration, freezeCommit }, evidence: { freezeCommit },
  recommendedAction: 'Do not consume this scan for freeze conformance until refs are rebound.'
});

const severityCounts = findings.reduce((acc, finding) => ({ ...acc, [finding.severity]: (acc[finding.severity] || 0) + 1 }), {});
const register = {
  schema: 'anomaly-watcher-register/v1',
  lane: 'anomaly-watcher',
  generatedAt: now,
  scanDurationMs: Date.now() - started,
  cadence: { standingMinutes: 15, doctrine: 'lane-evidence/cto/polling-cadence-ruling-2026-12-17.md' },
  refs: {
    integration: { branch: integrationBranch, ref: integrationRef, sha: tips.integration },
    main: { branch: mainBranch, ref: mainRef, sha: tips.main }
  },
  freeze: {
    commit: freezeCommit,
    ruling: 'lane-evidence/cto/re-pin-and-freeze-ruling-2026-12-17.md',
    clarification: 'lane-evidence/cto/freeze-exemption-and-0136-adjudication-2026-12-17.md',
    proceduralAdjudication: 'lane-evidence/cto/freeze-procedural-adjudication-2026-12-17.md',
    propagationWindowClarification: 'lane-evidence/cto/revert-forward-enforcement-clarification-2026-12-17.md',
    forwardRuleZeroToleranceAfter: '2026-12-17T07:43:20Z',
    hardFreezeRuling: 'lane-evidence/cto/hard-freeze-treadmill-ruling-2026-12-17.md',
    hardFreezeRulingCommit,
    hardFreezeTotalFreezeAfter: '2026-12-17T09:11:24Z',
    hardFreezeDoctrine: 'no product/validation-surface landings; in-flight work queued off-branch for exactly one double-reviewed batch landing',
    scannerBoundaryRuling: 'lane-evidence/cto/scanner-boundary-and-freeze-scope-ruling-2026-12-17.md',
    freezeScopeClarification: 'docs outside docs/evidence are unrestricted only while purely descriptive; certification-status claims are evidence-adjacent and batch-gated',
    ratifiedValidationExemptions: Array.from(ratifiedFreezeExemptions)
  },
  branchTips,
  migration,
  migrationDivergence,
  freezeWindow: freeze,
  financial,
  summary: {
    findingCount: findings.length,
    activeFindingCount: findings.filter((finding) => !['resolved', 'closed'].includes(finding.status)).length,
    severityCounts,
    positiveCheckCount: positiveChecks.length,
    scanErrorCount: scanErrors.length
  },
  findings,
  positiveChecks,
  scanErrors,
  knownDoctrine: {
    acceptedMainTransient: ['duplicate 0136 collision accepted on main until convergence', 'main stale static migration expectation is part of known pre-convergence red class', 'main is not a provisioning target pre-convergence'],
    adjudicatedMergeHistory: ['#36-40 consolidation into #140 was retroactively canonized by CTO', 'intermediate rewritten train heads do not require exact-commit certification; final candidate does']
  }
};
fs.mkdirSync(outputDir, { recursive: true });
fs.writeFileSync(registerPath, `${JSON.stringify(register, null, 2)}\n`);
writeMarkdownReport(register, path.join(outputDir, 'heartbeat-latest.md'));
console.log(JSON.stringify({
  generatedAt: now,
  integration: short(tips.integration),
  main: short(tips.main),
  findings: register.summary.findingCount,
  activeFindings: register.summary.activeFindingCount,
  severityCounts,
  positiveChecks: positiveChecks.length,
  scanErrors: scanErrors.length,
  scanDurationMs: register.scanDurationMs,
  output: path.relative(repo, registerPath)
}, null, 2));
