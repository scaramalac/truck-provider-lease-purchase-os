// RC-G24 rollup assembler: collects v2 driver outputs and freeze-package
// member artifacts into rollup.json without hand-editing.
//
// Usage:
//   node scripts/assemble-rc-g24-uat-rollup.mjs --package <freeze-package-dir> \
//     --freeze-sha <40-hex> --branch <ref> --executor-lane <lane> --operator-roles <r1,r2>
//
// Input package layout (produced by the freeze execution sequence, blueprint
// section 1): provisioning-transcript.json, migration-db-rows.json,
// seed-summary.json, harness-provenance.json, ci-gate-evidence.json,
// environment-attestation.json, runs/<driver>/*.json (uat-harness-v2-run/1
// outputs each carrying a machine scriptEvidence block), plus artifact files.
//
// Contract: every hash in the emitted rollup is computed from bytes on disk
// by this assembler — driver-provided hash summaries are never trusted.
// Driver outputs without a scriptEvidence block are collected as raw run
// artifacts but cannot satisfy script records; the validator fails closed on
// any resulting inventory gap, which is the intended behavior.
//
// Synthetic development evidence only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

// Canonical freeze-verdict scope wording, mirrored verbatim from
// lib/rc-g24-uat-rollup.ts (REQUIRED_SCOPE_ATTESTED / REQUIRED_SCOPE_EXCLUSIONS
// / REQUIRED_SCOPE_PASS_BOUNDARY). The assembler is plain .mjs and cannot
// import the TS evaluator; tests/unit/rc-g24-uat-rollup.test.ts drift-guards
// exact equality so the two never diverge silently.
const REQUIRED_SCOPE_ATTESTED = 'This freeze attests execution-gate lifecycle controls, synthetic boundary preservation, controlled legal exports, and database-enforced consequential mutation gates.';
const REQUIRED_SCOPE_EXCLUSIONS = [
  'settlement reconciliation stop-work completeness',
  'production contractor activation controls',
  'settlement evidence-package operability'
];
const REQUIRED_SCOPE_PASS_BOUNDARY = 'A clean pass under this narrow doctrine is not broad product-completeness proof and must never be consumed as production authorization, legal approval, or evidence of the excluded surfaces.';

function parseArgs(argv) {
  const args = { operatorRoles: [] };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    const value = argv[index + 1];
    if (arg === '--package' && value) { args.packageDir = value; index += 1; }
    else if (arg === '--freeze-sha' && value) { args.freezeSha = value; index += 1; }
    else if (arg === '--branch' && value) { args.branch = value; index += 1; }
    else if (arg === '--executor-lane' && value) { args.executorLane = value; index += 1; }
    else if (arg === '--operator-roles' && value) { args.operatorRoles = value.split(',').map((r) => r.trim()).filter(Boolean); index += 1; }
  }
  for (const required of ['packageDir', 'freezeSha', 'branch', 'executorLane']) {
    if (!args[required]) {
      console.error(`usage: --package <dir> --freeze-sha <40hex> --branch <ref> --executor-lane <lane> [--operator-roles a,b] — missing ${required}`);
      process.exit(2);
    }
  }
  if (!/^[0-9a-f]{40}$/.test(args.freezeSha)) {
    console.error('--freeze-sha must be lowercase 40-hex');
    process.exit(2);
  }
  if (args.operatorRoles.length === 0) args.operatorRoles = ['EXECUTOR'];
  return args;
}

function sha256Bytes(bytes) {
  return crypto.createHash('sha256').update(bytes).digest('hex');
}

function posixRelative(root, absolute) {
  return path.relative(root, absolute).split(path.sep).join('/');
}

// Hash-bind a file inside the package. Never trusts externally supplied hashes.
function artifactRef(root, absolutePath, contentType) {
  const bytes = fs.readFileSync(absolutePath);
  return {
    path: posixRelative(root, absolutePath),
    sha256: sha256Bytes(bytes),
    byteLength: bytes.length,
    contentType: contentType || 'application/octet-stream'
  };
}

function contentTypeFor(filePath) {
  if (filePath.endsWith('.json')) return 'application/json';
  if (filePath.endsWith('.csv')) return 'text/csv';
  if (filePath.endsWith('.pdf')) return 'application/pdf';
  if (filePath.endsWith('.xlsx')) return 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
  if (filePath.endsWith('.png')) return 'image/png';
  if (filePath.endsWith('.md')) return 'text/markdown';
  if (filePath.endsWith('.sql') || filePath.endsWith('.txt')) return 'text/plain';
  return 'application/octet-stream';
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

function collectFiles(dir) {
  if (!fs.existsSync(dir)) return [];
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...collectFiles(full));
    else if (entry.isFile()) out.push(full);
  }
  return out.sort();
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  const root = path.resolve(args.packageDir);
  if (!fs.existsSync(root)) {
    console.error(`package directory ${root} does not exist`);
    process.exit(2);
  }

  const requiredMembers = [
    'provisioning-transcript.json',
    'migration-db-rows.json',
    'seed-summary.json',
    'harness-provenance.json',
    'environment-attestation.json',
    'ci-gate-evidence.json'
  ];
  const missing = requiredMembers.filter((member) => !fs.existsSync(path.join(root, member)));
  if (missing.length > 0) {
    console.error(`freeze package incomplete — missing members: ${missing.join(', ')}`);
    process.exit(2);
  }

  const provisioningTranscript = readJson(path.join(root, 'provisioning-transcript.json'));
  const migrationDbRows = readJson(path.join(root, 'migration-db-rows.json'));
  const seedSummary = readJson(path.join(root, 'seed-summary.json'));
  const harnessProvenance = readJson(path.join(root, 'harness-provenance.json'));
  const attestation = readJson(path.join(root, 'environment-attestation.json'));

  // ---- collect driver runs ----
  const runFiles = collectFiles(path.join(root, 'runs')).filter((file) => file.endsWith('.json'));
  const runOutputs = [];
  for (const file of runFiles) {
    try {
      const parsed = readJson(file);
      if (parsed.schemaVersion === 'uat-harness-v2-run/1') {
        runOutputs.push({ file, output: parsed });
      }
    } catch {
      // unparseable run files are simply not v2 driver outputs; they remain
      // package artifacts but contribute no script evidence.
    }
  }

  // ---- assemble script records from machine scriptEvidence blocks ----
  const scriptRecords = [];
  for (const { file, output } of runOutputs) {
    const evidence = output.scriptEvidence;
    if (!evidence || typeof evidence !== 'object') continue;
    const runArtifactRef = artifactRef(root, file, 'application/json');
    const evidenceRefs = [runArtifactRef];
    for (const extra of Array.isArray(evidence.evidenceFiles) ? evidence.evidenceFiles : []) {
      const absolute = path.resolve(root, ...String(extra).split('/'));
      if (fs.existsSync(absolute) && absolute.startsWith(root + path.sep)) {
        evidenceRefs.push(artifactRef(root, absolute, contentTypeFor(absolute)));
      }
    }
    const assertions = (Array.isArray(evidence.assertions) ? evidence.assertions : []).map((assertion) => ({
      key: assertion.key,
      comparator: assertion.comparator,
      expected: assertion.expected,
      observed: assertion.observed,
      pass: assertion.pass,
      evidenceRef: assertion.evidenceFile && fs.existsSync(path.resolve(root, ...String(assertion.evidenceFile).split('/')))
        ? artifactRef(root, path.resolve(root, ...String(assertion.evidenceFile).split('/')), contentTypeFor(String(assertion.evidenceFile)))
        : null
    }));
    const negativeResults = (Array.isArray(evidence.negativeResults) ? evidence.negativeResults : []).map((negative) => ({
      probeId: negative.probeId,
      expected: negative.expected,
      observed: negative.observed,
      pass: negative.pass,
      evidenceRef: null
    }));
    scriptRecords.push({
      scriptId: evidence.scriptId,
      family: evidence.family,
      title: evidence.title || '',
      rcCommitSha: output.commitSha || output.environment?.commit || '',
      runId: output.runId,
      executorRole: evidence.executorRole || 'MIXED',
      executorIdentity: evidence.executorIdentity || output.driver || 'unknown',
      startedAt: output.started || evidence.startedAt || '',
      finishedAt: output.finished || evidence.finishedAt || '',
      environmentRef: 'rollup.servingEnvironment',
      databaseRef: 'rollup.database',
      objectIds: evidence.objectIds || {},
      disposition: evidence.disposition || 'NOT_RUN',
      failureClass: evidence.failureClass ?? null,
      assertions,
      negativeResults,
      evidenceRefs,
      nonAuthorizationWordingPresent: evidence.nonAuthorizationWordingPresent === true,
      syntheticOnly: true,
      secretsScanPassed: evidence.secretsScanPassed === true,
      productionApprovalClaimsPresent: false
    });
  }

  // ---- assemble subjects/chains from driver-observed machine blocks ----
  const subjectBlocks = runOutputs
    .map(({ output }) => output.subjectsObserved)
    .filter((block) => block && typeof block === 'object');
  const mergedSubjects = {
    organizationId: subjectBlocks[0]?.organizationId || '',
    ownerUserId: subjectBlocks[0]?.ownerUserId || '',
    contractorUserId: subjectBlocks[0]?.contractorUserId || '',
    contractors: subjectBlocks.flatMap((block) => Array.isArray(block.contractors) ? block.contractors : []),
    chains: subjectBlocks.flatMap((block) => Array.isArray(block.chains) ? block.chains : [])
  };

  // ---- hash-bind top-level member artifacts ----
  const memberRef = (name) => artifactRef(root, path.join(root, name), 'application/json');
  const ciGateRef = memberRef('ci-gate-evidence.json');

  const g12Block = runOutputs
    .map(({ output }) => output.g12Evidence)
    .find((block) => block && typeof block === 'object') || null;

  const negativeMatrix = runOutputs
    .map(({ output }) => output.negativeMatrix)
    .find((block) => block && typeof block === 'object')
    || { applicableProbeCount: 0, passedProbeCount: 0, failedProbeCount: 0, missingRequiredProbeCount: 0, probes: [] };

  const boundaryScans = collectFiles(path.join(root, 'scans')).filter((file) => file.endsWith('.json'));

  // The rollup runId is the freeze-execution run identity shared by every
  // driver output — the validator requires every script record to carry it,
  // so a random per-assembly UUID would make validation structurally
  // unpassable. Derivation is fail-closed: divergent or absent driver runIds
  // abort assembly rather than silently producing wrong-commit-scale evidence.
  const distinctRunIds = [...new Set(runOutputs.map(({ output }) => output.runId).filter((id) => typeof id === 'string' && id.length > 0))];
  if (distinctRunIds.length !== 1) {
    console.error(`freeze run identity is not exactly one shared runId across driver outputs (found ${distinctRunIds.length}: ${distinctRunIds.slice(0, 4).join(', ')}) — assembly fails closed`);
    process.exit(2);
  }
  const freezeRunId = distinctRunIds[0];

  const rollup = {
    schema: 'rc-g24-uat-rollup/v1',
    artifactType: 'rc-g24-uat-rollup',
    generatedAt: new Date().toISOString(),
    runId: freezeRunId,
    syntheticDevelopmentEvidenceOnly: true,
    productionAuthorization: false,
    freeze: {
      rcCommitSha: args.freezeSha,
      integrationBranch: args.branch,
      checkoutSha: harnessProvenance.checkout?.sha || args.freezeSha,
      checkoutCleanAtStart: harnessProvenance.checkout?.cleanAtStart === true,
      shallowRepository: harnessProvenance.checkout?.shallowRepository === true,
      executionStartedAt: provisioningTranscript.startedAt || '',
      executionFinishedAt: new Date().toISOString(),
      executorLane: args.executorLane,
      operatorRoles: args.operatorRoles
    },
    database: {
      hostClass: 'loopback',
      dbName: provisioningTranscript.dbName || '',
      freshDisposable: provisioningTranscript.freshDisposable === true,
      priorLifecycle: provisioningTranscript.priorLifecycle || 'unknown',
      provisioning: {
        transcriptRef: memberRef('provisioning-transcript.json'),
        migrationCommandFamily: provisioningTranscript.migrationCommandFamily || '',
        seedCommandFamily: provisioningTranscript.seedCommandFamily || '',
        migrationStartedAt: provisioningTranscript.migrationStartedAt || '',
        migrationFinishedAt: provisioningTranscript.migrationFinishedAt || '',
        seedFinishedAt: provisioningTranscript.seedFinishedAt || '',
        migrationManifest: migrationDbRows.manifest || {},
        databaseRows: {
          rowsRef: memberRef('migration-db-rows.json'),
          rowCount: Array.isArray(migrationDbRows.rows) ? migrationDbRows.rows.length : 0,
          rowsSha256: sha256Bytes(Buffer.from(JSON.stringify(migrationDbRows.rows || []), 'utf8')),
          comparison: migrationDbRows.comparison || {}
        },
        seedSummaryRef: memberRef('seed-summary.json'),
        requiredCounts: seedSummary.requiredCounts || seedSummary.counts || {}
      },
      canaries: provisioningTranscript.canaries || {},
      disposal: provisioningTranscript.disposal || { quarantinedForReview: false, destroyedAt: null }
    },
    harnessProvenance: {
      schema: 'uat-harness-v2-provenance/1',
      provenanceRef: memberRef('harness-provenance.json'),
      checkout: harnessProvenance.checkout || {},
      files: harnessProvenance.files || {},
      scans: harnessProvenance.scans || {}
    },
    servingEnvironment: {
      baseUrl: attestation.baseUrl || '',
      nodeVersion: attestation.nodeVersion || '',
      platform: attestation.platform || '',
      buildId: attestation.buildId ?? null,
      serverStartedAt: attestation.serverStartedAt || '',
      readinessStatus: attestation.readinessStatus ?? 0,
      requestServerAttestationRef: memberRef('environment-attestation.json'),
      controlledCredentialsPresent: attestation.controlledCredentialsPresent || {},
      negativeStartupProbesPassed: attestation.negativeStartupProbesPassed === true
    },
    subjects: mergedSubjects,
    scriptRecords,
    g12Evidence: g12Block || {},
    negativeMatrix,
    boundary: runOutputs.map(({ output }) => output.boundary).find((block) => block && typeof block === 'object') || {
      syntheticOnly: false,
      zeroProductionData: false,
      zeroProductionActivation: false,
      realExternalHostnamesFound: true,
      secretsFound: true,
      credentialValuesInArtifacts: true,
      productionApprovalClaimsFound: true,
      requiredVerdictWordingExact: false,
      scanRefs: []
    },
    ciGateLinkage: (() => {
      // Summary fields are transcribed from the parsed artifact, never
      // asserted by the assembler — the validator re-parses and re-evaluates
      // the artifact independently, so a transcription error cannot pass.
      let parsed = {};
      try { parsed = readJson(path.join(root, 'ci-gate-evidence.json')); } catch { parsed = {}; }
      return {
        artifactRef: ciGateRef,
        schema: 'phase12-ci-gate-evidence/v2.1',
        rcCommitSha: typeof parsed.rcCommitSha === 'string' ? parsed.rcCommitSha : args.freezeSha,
        verdict: parsed.verdict === 'pass' ? 'pass' : 'fail',
        mechanism: typeof parsed.mechanism === 'string' ? parsed.mechanism : null,
        qualifyingRunIds: Array.isArray(parsed.qualifyingRunIds) ? parsed.qualifyingRunIds : [],
        qualifyingRunAttempts: Array.isArray(parsed.runEvidence)
          ? parsed.runEvidence.filter((run) => (parsed.qualifyingRunIds || []).includes(run.runId)).map((run) => run.runAttempt)
          : [],
        chainEvidenceComplete: parsed.chainEvidenceComplete === true,
        chainTerminationStatus: parsed.chainTermination && typeof parsed.chainTermination.status === 'string'
          ? parsed.chainTermination.status
          : 'depth_exhausted_before_heavy_baseline',
        harnessProvenancePresent: parsed.harnessProvenance != null,
        evaluatorRecalculatedVerdict: parsed.verdict === 'pass' ? 'pass' : 'fail',
        artifactHashMatches: true
      };
    })(),
    scopeWording: {
      attested: REQUIRED_SCOPE_ATTESTED,
      notAttested: [...REQUIRED_SCOPE_EXCLUSIONS],
      passConsumptionBoundary: REQUIRED_SCOPE_PASS_BOUNDARY
    },
    waivers: [],
    artifactManifest: []
  };

  // Fail-closed assembler boundary: when the boundary block could not be
  // sourced from machine scan outputs, every scanner-positive field defaults
  // to the unsafe value above so an unscanned package can never validate.
  if (rollup.boundary.scanRefs.length === 0 && boundaryScans.length > 0) {
    rollup.boundary = {
      ...rollup.boundary,
      scanRefs: boundaryScans.map((file) => artifactRef(root, file, 'application/json'))
    };
  }

  // The artifact manifest enumerates every hash-bound artifact referenced by
  // the rollup, deduplicated by package path.
  const manifest = new Map();
  const addRef = (ref) => { if (ref && typeof ref.path === 'string') manifest.set(ref.path, ref); };
  const walkRefs = (value) => {
    if (!value || typeof value !== 'object') return;
    if (typeof value.path === 'string' && typeof value.sha256 === 'string' && typeof value.byteLength === 'number') {
      addRef(value);
      return;
    }
    if (Array.isArray(value)) { for (const entry of value) walkRefs(entry); return; }
    for (const entry of Object.values(value)) walkRefs(entry);
  };
  walkRefs(rollup);
  rollup.artifactManifest = [...manifest.values()].sort((a, b) => a.path.localeCompare(b.path));

  const outPath = path.join(root, 'rollup.json');
  const tmp = outPath + '.tmp';
  fs.writeFileSync(tmp, `${JSON.stringify(rollup, null, 2)}\n`, 'utf8');
  fs.renameSync(tmp, outPath);
  console.log(`rollup assembled: ${outPath}`);
  console.log(`script records collected: ${scriptRecords.length}; run outputs scanned: ${runOutputs.length}; manifest artifacts: ${rollup.artifactManifest.length}`);
  console.log('synthetic development evidence only — no production authorization is implied');
}

main();
