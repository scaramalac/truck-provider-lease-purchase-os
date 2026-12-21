// RC-G24 rollup validator non-vacuity suite.
//
// Implements the positive and negative controls of pluto's blueprint section
// 9: a validator that cannot demonstrate both passing and failing fixtures is
// itself non-authoritative. Fixture construction is consistency-by-construction:
// artifact bytes exist in an in-memory package first, and every ArtifactRef is
// computed from those bytes, so each negative control mutates exactly one fact.
//
// Synthetic development evidence only — these fixtures authorize nothing.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  EG_SCRIPT_IDS,
  EXPECTED_SCRIPT_IDS,
  GLOBAL_REQUIRED_ASSERTION_KEYS,
  GLOBAL_SCRIPT_IDS,
  REQUIRED_SCOPE_ATTESTED,
  REQUIRED_SCOPE_EXCLUSIONS,
  REQUIRED_SCOPE_PASS_BOUNDARY,
  RETIRED_ATLAS_REHEARSAL_IDS,
  evaluateAssertionComparator,
  exitCodeForVerdict,
  sha256Hex,
  validateRcG24Rollup,
  type ArtifactProbe,
  type ArtifactRef
} from '../../lib/rc-g24-uat-rollup';

const FREEZE_SHA = 'a'.repeat(40);
const BRANCH = 'devin/phase11-ancillary-election-consent';
const RUN_ID = 'bbbbbbbb-cccc-4ddd-8eee-ffffffffffff';

function shaHex(char: string): string {
  return char.repeat(64);
}

interface FixturePackage {
  rollup: Record<string, unknown>;
  files: Map<string, Buffer>;
  probe: ArtifactProbe;
}

function probeFromFiles(files: Map<string, Buffer>): ArtifactProbe {
  return {
    readArtifact(packageRelativePath: string): Buffer | null {
      return files.get(packageRelativePath) ?? null;
    }
  };
}

// ---------- v2.1 CI-gate artifact that genuinely re-evaluates to pass ----------

function passingCiGateArtifact(commitSha: string): Record<string, unknown> {
  const heavyRun = {
    runId: 9001,
    runAttempt: 1,
    event: 'push',
    status: 'completed',
    conclusion: 'success',
    headSha: commitSha,
    headBranch: BRANCH,
    validateJobExecuted: true,
    validateJobConclusion: 'success',
    changesGateRunHeavy: true,
    changesGateEvidence: {
      source: 'workflow_log',
      matchedLineCount: 1,
      firstMatchedLine: '2026-12-16T10:00:00.0000000Z run_heavy=True: non-documentation changes since baseline 84312d84: lib/escrow.ts',
      logSha256: shaHex('0')
    }
  };
  return {
    schema: 'phase12-ci-gate-evidence/v2.1',
    evaluatedAt: '2026-12-16T10:00:00.000Z',
    syntheticDevelopmentEvidenceOnly: true,
    productionAuthorization: false,
    repo: 'example/lease-purchase-os',
    branch: BRANCH,
    rcCommitSha: commitSha,
    rcCommitIsEmpty: false,
    verdict: 'pass',
    mechanism: 'commit_selection',
    qualifyingRunIds: [9001],
    checks: [{ id: 'CIG-001', status: 'pass', detail: 'fixture' }],
    runEvidence: [heavyRun],
    chainEvidence: [
      { sha: 'c'.repeat(40), greenPushRunSkippedHeavy: false, cumulativeDiffFiles: null, ownDiffBaseSha: null, ownDiffFiles: null }
    ],
    chainEvidenceComplete: true,
    chainTermination: {
      status: 'heavy_baseline_reached',
      complete: true,
      terminalSha: 'c'.repeat(40),
      ancestorsInspected: 1,
      depthRequested: 25,
      detail: 'fixture termination'
    },
    harnessProvenance: {
      schemaVersion: 'phase12-ci-gate-evidence/v2.1',
      evaluator: { path: 'lib/phase12-ci-gate-evidence.ts', sha256: shaHex('1') },
      collector: { path: 'scripts/validate-phase12-ci-gate-evidence.ts', sha256: shaHex('2') },
      gate: { path: 'scripts/ci-heavy-gate.py', sha256: shaHex('3') },
      workflow: { path: '.github/workflows/ci.yml', sha256: shaHex('4') },
      checkout: {
        sha: commitSha,
        clean: true,
        shallowRepository: false,
        branch: BRANCH,
        candidateAncestorOfCheckout: true
      }
    },
    chainDepth: 25
  };
}

// ---------- script-record fixture builders ----------

function machineTrueAssertion(key: string, evidenceRef: ArtifactRef | null = null): Record<string, unknown> {
  // Every fixture assertion machine-evaluates true under its comparator with
  // a non-vacuous observed value (counts, state enums, hashes, id sets).
  const shapes: Record<string, unknown> = {
    eq: { comparator: 'eq', expected: 'blocked_not_approved', observed: 'blocked_not_approved' },
    count: { comparator: 'eq', expected: 49, observed: 49 },
    gte: { comparator: 'gte', expected: 1, observed: 3 },
    exact_set: { comparator: 'exact_set', expected: ['TP-LP-001'], observed: ['TP-LP-001'] },
    hash: { comparator: 'hash_eq', expected: shaHex('a'), observed: shaHex('a') },
    contains: { comparator: 'contains', expected: 'synthetic', observed: 'synthetic nonproduction evidence boundary' }
  };
  const shape = Object.values(shapes)[key.length % 6] as { comparator: string; expected: unknown; observed: unknown };
  return {
    key,
    comparator: shape.comparator,
    expected: shape.expected,
    observed: shape.observed,
    pass: true,
    evidenceRef
  };
}

function scriptRecordFixture(
  scriptId: string,
  family: 'global' | 'execution_gate',
  evidenceRef: ArtifactRef,
  overrides: Record<string, unknown> = {}
): Record<string, unknown> {
  const requiredKeys = family === 'global'
    ? (GLOBAL_REQUIRED_ASSERTION_KEYS[scriptId] ?? ['generic_assertion'])
    : ['checklist_documents_exact', 'blocking_state_matches', 'probe_surface_capture_complete', 'surface_read_access_operational', 'contractor_boundary_structural', 'evidence_artifact_present'];
  return {
    scriptId,
    family,
    title: `${scriptId} fixture`,
    rcCommitSha: FREEZE_SHA,
    runId: RUN_ID,
    executorRole: 'MIXED',
    executorIdentity: 'fixture-executor',
    startedAt: '2026-12-16T10:00:00.000Z',
    finishedAt: '2026-12-16T10:05:00.000Z',
    environmentRef: 'rollup.servingEnvironment',
    databaseRef: 'rollup.database',
    objectIds: { contractInstanceId: '11111111-2222-4333-8444-555555555555' },
    disposition: 'PASS',
    failureClass: null,
    assertions: requiredKeys.map((key) => machineTrueAssertion(key)),
    negativeResults: [],
    evidenceRefs: [evidenceRef],
    nonAuthorizationWordingPresent: true,
    syntheticOnly: true,
    secretsScanPassed: true,
    productionApprovalClaimsPresent: false,
    ...overrides
  };
}

// ---------- top-level fixture factory ----------

function buildValidFixture(): FixturePackage {
  const files = new Map<string, Buffer>();
  const addArtifact = (packagePath: string, content: string | Buffer, contentType = 'application/json'): ArtifactRef => {
    const bytes = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
    files.set(packagePath, bytes);
    return { path: packagePath, sha256: sha256Hex(bytes), byteLength: bytes.length, contentType };
  };

  const transcriptRef = addArtifact('provisioning-transcript.json', '{"fixture":true}');
  const rowsRef = addArtifact('migration-db-rows.json', '{"rows":40}');
  const seedRef = addArtifact('seed-summary.json', '{"seeded":true}');
  const provenanceRef = addArtifact('harness-provenance.json', '{"provenance":true}');
  const attestationRef = addArtifact('environment-attestation.json', '{"attested":true}');
  const scanRef = addArtifact('scans/harness-scan.json', '{"scan":"pass"}');
  const boundaryScanRef = addArtifact('scans/boundary-scan.json', '{"boundary":"clean"}');

  const ciGateArtifact = passingCiGateArtifact(FREEZE_SHA);
  const ciGateRef = addArtifact('ci-gate-evidence.json', JSON.stringify(ciGateArtifact, null, 2));

  const scriptEvidenceRef = addArtifact('artifacts/script-evidence.txt', 'synthetic script evidence bytes', 'text/plain');
  const g12ResponseRef = (report: string, format: string) => addArtifact(
    `artifacts/g12/${report}.${format}`,
    `synthetic ${report} ${format} export bytes`,
    format === 'csv' ? 'text/csv' : 'application/octet-stream'
  );
  const arrangementRef = addArtifact('artifacts/g12/arrangement.json', '{"arranged":true}');
  const negativeEvidenceRef = addArtifact('artifacts/g12/negative-probe.json', '{"probe":"429"}');

  const combinations = [];
  for (const report of ['inventory', 'dependency_matrix', 'readiness', 'audit']) {
    for (const format of ['csv', 'xlsx', 'pdf']) {
      const responseRef = g12ResponseRef(report, format);
      combinations.push({
        report,
        format,
        purposeToken: `token-${report}-${format}-${'x'.repeat(24)}`,
        requestId: `req-${report}-${format}`,
        status: 200,
        contentType: responseRef.contentType,
        contentDisposition: `attachment; filename="${report}.${format}"`,
        response: responseRef,
        responseSha256: responseRef.sha256,
        byteLength: responseRef.byteLength,
        auditCorrelation: {
          action: `legal_${report}.${format}_exported`,
          exactlyOneRow: true,
          requestIdMatches: true,
          purposeMatches: true,
          afterHash: responseRef.sha256,
          afterHashMatchesResponse: true,
          evidenceByteLength: responseRef.byteLength,
          byteLengthMatchesResponse: true,
          rowCount: 1
        },
        contentBoundary: {
          syntheticWordingPresent: true,
          productionApprovalClaimsPresent: false,
          publicArtifactFindings: 0,
          secretsScanPassed: true
        },
        pass: true
      });
    }
  }

  // RT-G24V-01 repair consistency: the production CLI now non-optionally
  // injects canon-derived applicability, so the valid fixture must carry the
  // g14_cross_reference assertion on every canon-applicable execution gate —
  // loaded from the committed deterministic artifact, never hand-maintained.
  const applicabilityArtifact = JSON.parse(
    readFileSync(path.join(__dirname, '..', 'fixtures', 'certification', 'g14-applicability.json'), 'utf8')
  ) as { g14ApplicableScriptIds: string[]; perEgMapping: { id: string; g14Classes: string[] }[] };
  const g14Applicable = new Set(applicabilityArtifact.g14ApplicableScriptIds);
  const G14_FRAGMENTS: Record<string, string> = {
    equipment_assignment_activation: 'equipment-assignment-activation',
    contractor_activation: 'contractor-activation',
    contract_execution: 'contract-execution',
    settlement_posting: 'settlement-posting-block',
    settlement_deduction: 'negative-settlement-deduction',
    ancillary_authorization: 'ancillary-charge-authorization',
    title_transfer: 'title-transfer-event'
  };
  const classesByScript = new Map(applicabilityArtifact.perEgMapping.map((entry) => [entry.id, entry.g14Classes]));
  const scriptRecords = EXPECTED_SCRIPT_IDS.map((scriptId) => {
    const family = scriptId.startsWith('UAT-') ? 'global' as const : 'execution_gate' as const;
    const record = scriptRecordFixture(scriptId, family, scriptEvidenceRef);
    if (family === 'execution_gate' && g14Applicable.has(scriptId)) {
      const classes = classesByScript.get(scriptId) ?? [];
      for (const cls of classes) {
        const fragment = G14_FRAGMENTS[cls];
        if (!fragment) continue;
        (record.assertions as Array<Record<string, unknown>>).push({
          key: 'g14_cross_reference',
          comparator: 'regex',
          expected: '^G14-P\\d+-\\S+\\|rejected=true\\|exactError=true\\|absenceProof=true\\|absentGateControl=true\\|errorClass=ERROR:',
          observed: `G14-P1-${fragment}|rejected=true|exactError=true|absenceProof=true|absentGateControl=true|errorClass=ERROR: synthetic probe failure`,
          pass: true,
          evidenceRef: null
        });
      }
    }
    return record;
  });

  const rollup: Record<string, unknown> = {
    schema: 'rc-g24-uat-rollup/v1',
    artifactType: 'rc-g24-uat-rollup',
    generatedAt: '2026-12-16T12:00:00.000Z',
    runId: RUN_ID,
    syntheticDevelopmentEvidenceOnly: true,
    productionAuthorization: false,
    freeze: {
      rcCommitSha: FREEZE_SHA,
      integrationBranch: BRANCH,
      checkoutSha: FREEZE_SHA,
      checkoutCleanAtStart: true,
      shallowRepository: false,
      executionStartedAt: '2026-12-16T09:00:00.000Z',
      executionFinishedAt: '2026-12-16T11:59:00.000Z',
      executorLane: 'release-tester',
      operatorRoles: ['MGMT-LEGAL', 'EVIDENCE']
    },
    database: {
      hostClass: 'loopback',
      dbName: `lease_purchase_os_rc_${FREEZE_SHA.slice(0, 8)}_${RUN_ID.replace(/-/g, '').slice(0, 12)}`,
      freshDisposable: true,
      priorLifecycle: 'created_for_this_run',
      provisioning: {
        transcriptRef,
        migrationCommandFamily: 'npm run migrate',
        seedCommandFamily: 'npm run seed',
        migrationStartedAt: '2026-12-16T09:01:00.000Z',
        migrationFinishedAt: '2026-12-16T09:20:00.000Z',
        seedFinishedAt: '2026-12-16T09:30:00.000Z',
        migrationManifest: {
          schemaVersion: 1,
          commitSha: FREEZE_SHA,
          canonicalSha256: shaHex('b'),
          entryCount: 241,
          headFilename: '0241_fixture.sql'
        },
        databaseRows: {
          rowsRef,
          rowCount: 241,
          rowsSha256: shaHex('c'),
          comparison: {
            missingAppliedMigrations: [],
            unexpectedAppliedMigrations: [],
            mismatchedMigrationHashes: []
          }
        },
        seedSummaryRef: seedRef,
        requiredCounts: {
          organizations: 1,
          syntheticContractors: 3,
          legalManifestEntries: 49,
          syntheticUsers: 5
        }
      },
      canaries: {
        zeroNonSyntheticContractors: true,
        organizationPresent: true,
        syntheticEmailDomainOnly: true,
        appEnvProduction: false
      },
      disposal: { quarantinedForReview: true, destroyedAt: null }
    },
    harnessProvenance: {
      schema: 'uat-harness-v2-provenance/1',
      provenanceRef,
      checkout: { sha: FREEZE_SHA, cleanAtStart: true, shallowRepository: false, branch: BRANCH },
      files: {
        coreHarness: { path: 'lane-evidence/atlas/uat-execution/harness/harness2.mjs', sha256: shaHex('d') },
        drivers: [
          { path: 'lane-evidence/atlas/uat-execution/harness/exec-chain-fresh.mjs', sha256: shaHex('e'), role: 'chain execution' }
        ],
        emitters: [
          { path: 'lane-evidence/atlas/uat-execution/harness/emit-evidence.mjs', sha256: shaHex('f') }
        ],
        canonInputs: [
          { path: 'lane-evidence/atlas/uat-execution/harness/eg-meta.json', sha256: shaHex('5') },
          { path: 'lane-evidence/atlas/uat-execution/harness/eg-sections.json', sha256: shaHex('6') },
          { path: 'lane-evidence/atlas/uat-execution/harness/synthetic-evidence.pdf', sha256: shaHex('7') }
        ],
        uatContract: { path: 'docs/phase11-execution-gate-uat-scripts.md', sha256: shaHex('8') }
      },
      scans: { harnessScanRef: scanRef, result: 'pass', v1ImportCount: 0, forbiddenLiteralCount: 0 }
    },
    servingEnvironment: {
      baseUrl: 'http://127.0.0.1:3110',
      nodeVersion: 'v22.0.0',
      platform: 'linux-x64',
      buildId: 'fixture-build',
      serverStartedAt: '2026-12-16T09:35:00.000Z',
      readinessStatus: 200,
      requestServerAttestationRef: attestationRef,
      controlledCredentialsPresent: { DATABASE_URL_SYSTEM: false, MIGRATION_DATABASE_URL: false },
      negativeStartupProbesPassed: true
    },
    subjects: {
      organizationId: '11111111-1111-4111-8111-111111111111',
      ownerUserId: '22222222-2222-4222-8222-222222222222',
      contractorUserId: '33333333-3333-4333-8333-333333333333',
      contractors: [
        { contractorId: '44444444-4444-4444-8444-444444444444', legalName: 'Synthetic Contractor Fixture', synthetic: true, discoveredAtRuntime: true }
      ],
      chains: [
        {
          chainId: 'chain-complete',
          mode: 'complete',
          contractInstanceId: '55555555-5555-4555-8555-555555555555',
          workflowInstanceId: '66666666-6666-4666-8666-666666666666',
          envelopeId: '77777777-7777-4777-8777-777777777777',
          recipientId: '88888888-8888-4888-8888-888888888888',
          signingSessionId: '99999999-9999-4999-8999-999999999999',
          generatedDuringRun: true
        },
        {
          chainId: 'chain-decline',
          mode: 'decline',
          contractInstanceId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
          workflowInstanceId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
          envelopeId: 'cccccccc-cccc-4ccc-8ccc-cccccccccccc',
          recipientId: 'dddddddd-dddd-4ddd-8ddd-dddddddddddd',
          signingSessionId: null,
          generatedDuringRun: true
        }
      ]
    },
    scriptRecords,
    g12Evidence: {
      unauthenticatedProbe: {
        report: 'inventory',
        format: 'csv',
        status: 307,
        finalUrl: 'http://127.0.0.1:3110/login',
        noArtifactBytes: true,
        controlledExportRowsCreated: 0,
        pass: true
      },
      combinations,
      negativeControlledProbe: {
        probeId: 'controlled_export_rate_limit_reject',
        arrangementRef,
        windowRowCountBeforeProbe: 5,
        purposeToken: `token-negative-${'y'.repeat(24)}`,
        httpStatus: 429,
        artifactBytesMaterialized: false,
        controlledExportRowsForPurpose: 0,
        durableRateCountIncremented: true,
        evidenceRef: negativeEvidenceRef,
        pass: true
      }
    },
    negativeMatrix: {
      applicableProbeCount: 3,
      passedProbeCount: 3,
      failedProbeCount: 0,
      missingRequiredProbeCount: 0,
      probes: [
        { probeId: 'fixture-probe', scriptId: 'UAT-G14', pass: true }
      ]
    },
    boundary: {
      syntheticOnly: true,
      zeroProductionData: true,
      zeroProductionActivation: true,
      realExternalHostnamesFound: false,
      secretsFound: false,
      credentialValuesInArtifacts: false,
      productionApprovalClaimsFound: false,
      requiredVerdictWordingExact: true,
      scanRefs: [boundaryScanRef]
    },
    ciGateLinkage: {
      artifactRef: ciGateRef,
      schema: 'phase12-ci-gate-evidence/v2.1',
      rcCommitSha: FREEZE_SHA,
      verdict: 'pass',
      mechanism: 'commit_selection',
      qualifyingRunIds: [9001],
      qualifyingRunAttempts: [1],
      chainEvidenceComplete: true,
      chainTerminationStatus: 'heavy_baseline_reached',
      harnessProvenancePresent: true,
      evaluatorRecalculatedVerdict: 'pass',
      artifactHashMatches: true
    },
    scopeWording: {
      attested: REQUIRED_SCOPE_ATTESTED,
      notAttested: [...REQUIRED_SCOPE_EXCLUSIONS],
      passConsumptionBoundary: REQUIRED_SCOPE_PASS_BOUNDARY
    },
    waivers: [],
    artifactManifest: [
      transcriptRef, rowsRef, seedRef, provenanceRef, attestationRef, scanRef, boundaryScanRef,
      ciGateRef, scriptEvidenceRef, arrangementRef, negativeEvidenceRef,
      ...combinations.map((combination) => combination.response)
    ]
  };

  return { rollup, files, probe: probeFromFiles(files) };
}

function validate(fixture: FixturePackage, options: Parameters<typeof validateRcG24Rollup>[2] = {}) {
  return validateRcG24Rollup(fixture.rollup, fixture.probe, {
    now: new Date('2026-12-16T12:30:00.000Z'),
    // BRANCH-AUTH-2: passing fixtures supply the authoritative release ref
    // externally, exactly as the production validator CLI requires.
    expectedBranch: BRANCH,
    ...options
  });
}

function mutate(fixture: FixturePackage, mutator: (rollup: Record<string, unknown>) => void): FixturePackage {
  const clone = JSON.parse(JSON.stringify(fixture.rollup)) as Record<string, unknown>;
  mutator(clone);
  return { rollup: clone, files: fixture.files, probe: fixture.probe };
}

// ---------- the 22 blueprint non-vacuity controls ----------

describe('rc-g24 rollup validation — non-vacuity controls', () => {
  it('control 1 (positive): a minimal valid synthetic rollup passes with exit code 0', () => {
    const fixture = buildValidFixture();
    const result = validate(fixture);
    expect(result.findings).toEqual([]);
    expect(result.verdict).toBe('pass');
    expect(exitCodeForVerdict(result.verdict)).toBe(0);
    expect(result.artifactsRecomputed).toBeGreaterThan(0);
    // every check family passed
    expect(result.checks.every((check) => check.status === 'pass')).toBe(true);
    expect(result.checks).toHaveLength(15);
  });

  it('control 2: deleting one EG record fails with exact missing-ID detail', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<{ scriptId: string }>;
      rollup.scriptRecords = records.filter((record) => record.scriptId !== 'EG-37');
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes("missing required script record 'EG-37'"))).toBe(true);
    expect(exitCodeForVerdict(result.verdict)).toBe(1);
  });

  it('control 3: duplicating one EG record and omitting another fails even though count remains 52', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const duplicate = JSON.parse(JSON.stringify(records.find((record) => record.scriptId === 'EG-01')));
      rollup.scriptRecords = [...records.filter((record) => record.scriptId !== 'EG-02'), duplicate];
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes("duplicate script record 'EG-01'"))).toBe(true);
    expect(result.findings.some((finding) => finding.detail.includes("missing required script record 'EG-02'"))).toBe(true);
    expect((rollup => rollup)(mutated.rollup).scriptRecords).toHaveLength(52);
  });

  it('control 4: changing one script commit by one hex character fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'EG-01')!;
      target.rcCommitSha = `b${FREEZE_SHA.slice(1)}`;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('record commit does not equal the freeze commit'))).toBe(true);
  });

  it("control 5: a database named 'lease_purchase_os_atlas' fails even with otherwise perfect evidence", () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      (rollup.database as Record<string, unknown>).dbName = 'lease_purchase_os_atlas';
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.family === 'R24-DB' && finding.detail.includes('lease_purchase_os_atlas'))).toBe(true);
  });

  it('control 5b: compositional database names are accepted only when pin and runtag match the exact rollup identity', () => {
    const fixture = buildValidFixture();
    expect(validate(fixture).findings.filter((finding) => finding.family === 'R24-DB')).toEqual([]);

    const wrongRuntag = mutate(fixture, (rollup) => {
      (rollup.database as Record<string, unknown>).dbName = `lease_purchase_os_rc_${FREEZE_SHA.slice(0, 8)}_ccccccccdddd`;
    });
    const wrongRuntagResult = validate(wrongRuntag);
    expect(wrongRuntagResult.verdict).toBe('fail');
    expect(wrongRuntagResult.findings.some((finding) => finding.family === 'R24-DB' && finding.detail.includes('runtag'))).toBe(true);

    const wrongPin = mutate(fixture, (rollup) => {
      (rollup.database as Record<string, unknown>).dbName = `lease_purchase_os_rc_bbbbbbbb_${RUN_ID.replace(/-/g, '').slice(0, 12)}`;
    });
    const wrongPinResult = validate(wrongPin);
    expect(wrongPinResult.verdict).toBe('fail');
    expect(wrongPinResult.findings.some((finding) => finding.family === 'R24-DB' && finding.detail.includes('pin component'))).toBe(true);

    const legacy = mutate(fixture, (rollup) => {
      (rollup.database as Record<string, unknown>).dbName = `lease_purchase_os_rc_${FREEZE_SHA.slice(0, 8)}`;
    });
    const legacyResult = validate(legacy);
    expect(legacyResult.verdict).toBe('fail');
    expect(legacyResult.findings.some((finding) => finding.family === 'R24-DB' && finding.detail.includes('exactly lease_purchase_os_rc_<pin8>_<runtag12>'))).toBe(true);
  });

  it('control 6: migration evidence without full manifest equality fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const database = rollup.database as Record<string, unknown>;
      const provisioning = database.provisioning as Record<string, unknown>;
      const rows = provisioning.databaseRows as Record<string, unknown>;
      rows.comparison = {
        missingAppliedMigrations: ['0241_missing.sql'],
        unexpectedAppliedMigrations: [],
        mismatchedMigrationHashes: []
      };
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('missingAppliedMigrations'))).toBe(true);
  });

  it('control 7: a zero synthetic contractor seed count fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const database = rollup.database as Record<string, unknown>;
      const provisioning = database.provisioning as Record<string, unknown>;
      (provisioning.requiredCounts as Record<string, unknown>).syntheticContractors = 0;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('synthetic contractor count'))).toBe(true);
  });

  it('control 8: a v1 import scan failure fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const harness = rollup.harnessProvenance as Record<string, unknown>;
      (harness.scans as Record<string, unknown>).v1ImportCount = 1;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('v1 import count'))).toBe(true);
  });

  it('control 8b: a missing driver hash listing fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const harness = rollup.harnessProvenance as Record<string, unknown>;
      (harness.files as Record<string, unknown>).drivers = [];
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('no contributing driver is hash-listed'))).toBe(true);
  });

  it('control 9: reuse of a retired Atlas hardcoded UUID fails', () => {
    const fixture = buildValidFixture();
    const retiredId = RETIRED_ATLAS_REHEARSAL_IDS[0];
    const mutated = mutate(fixture, (rollup) => {
      (rollup.subjects as Record<string, unknown>).organizationId = retiredId;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('retired Atlas rehearsal constant'))).toBe(true);
    expect(retiredId).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('control 10: a G12 entry with correct bytes/hash but no conforming purpose token fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const g12 = rollup.g12Evidence as Record<string, unknown>;
      const combinations = g12.combinations as Array<Record<string, unknown>>;
      combinations[0]!.purposeToken = 'bad token with spaces';
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('purpose token missing or nonconforming'))).toBe(true);
  });

  it('control 11: a G12 entry without exactly-one-row proof fails even when hashes match', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const g12 = rollup.g12Evidence as Record<string, unknown>;
      const combinations = g12.combinations as Array<Record<string, unknown>>;
      (combinations[0]!.auditCorrelation as Record<string, unknown>).exactlyOneRow = false;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('exactly-one-row audit correlation absent'))).toBe(true);
  });

  it('control 12: a mismatched G12 byte length fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const g12 = rollup.g12Evidence as Record<string, unknown>;
      const combinations = g12.combinations as Array<Record<string, unknown>>;
      combinations[1]!.byteLength = (combinations[1]!.byteLength as number) + 1;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('byteLength'))).toBe(true);
  });

  it('control 13: absence of one of the 12 Cartesian combinations fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const g12 = rollup.g12Evidence as Record<string, unknown>;
      const combinations = g12.combinations as Array<Record<string, unknown>>;
      g12.combinations = combinations.filter((combination) => !(combination.report === 'audit' && combination.format === 'pdf'));
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes("'audit/pdf' missing"))).toBe(true);
  });

  it('control 14: an unauthenticated probe returning HTTP 200 fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const g12 = rollup.g12Evidence as Record<string, unknown>;
      (g12.unauthenticatedProbe as Record<string, unknown>).status = 200;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('HTTP 200'))).toBe(true);
  });

  it('control 14b: an unauthenticated probe creating a controlled-export row fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const g12 = rollup.g12Evidence as Record<string, unknown>;
      (g12.unauthenticatedProbe as Record<string, unknown>).controlledExportRowsCreated = 1;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('created controlled-export rows'))).toBe(true);
  });

  it('control 15: omission of the controlled rate-limit negative probe fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      delete (rollup.g12Evidence as Record<string, unknown>).negativeControlledProbe;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('controlled rate-limit negative probe missing'))).toBe(true);
  });

  it('control 16: a G14 rollback-proof assertion evaluating false fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const g14 = records.find((record) => record.scriptId === 'UAT-G14')!;
      const assertions = g14.assertions as Array<Record<string, unknown>>;
      const rollback = assertions.find((assertion) => assertion.key === 'negative_transactions_rolled_back')!;
      // machine recomputation now yields false while the record still claims PASS
      rollback.comparator = 'eq';
      rollback.expected = 'rolled_back';
      rollback.observed = 'committed';
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('negative_transactions_rolled_back'))).toBe(true);
  });

  it('control 17: a waiver missing expiry fails; a waiver applied to G12 fails', () => {
    const fixture = buildValidFixture();
    const waiverBase = {
      waiverId: 'w-1',
      scriptId: 'EG-05',
      stepIds: ['step-1'],
      failureClass: 'cosmetic',
      authorityName: 'Named Authority',
      authorityRole: 'CTO',
      decisionArtifactRef: (fixture.rollup.artifactManifest as ArtifactRef[])[0],
      exactScope: 'one cosmetic wording defect in one step',
      rationale: 'documented',
      compensatingControls: ['manual review'],
      expiry: '2027-01-01T00:00:00.000Z',
      appliesToCommit: FREEZE_SHA,
      productionInferenceForbidden: true
    };
    const missingExpiry = mutate(fixture, (rollup) => {
      rollup.waivers = [{ ...waiverBase, expiry: '' }];
    });
    const resultMissing = validate(missingExpiry);
    expect(resultMissing.verdict).toBe('fail');
    expect(resultMissing.findings.some((finding) => finding.detail.includes('expiry'))).toBe(true);

    const g12Waiver = mutate(fixture, (rollup) => {
      rollup.waivers = [{ ...waiverBase, scriptId: 'UAT-G12' }];
    });
    const resultG12 = validate(g12Waiver);
    expect(resultG12.verdict).toBe('fail');
    expect(resultG12.findings.some((finding) => finding.detail.includes('UAT-G12') && finding.detail.includes('never machine-waivable'))).toBe(true);
  });

  it('control 18: production-approval language or secrets in evidence fails', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      (rollup.boundary as Record<string, unknown>).productionApprovalClaimsFound = true;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('production-approval claims found'))).toBe(true);

    const secrets = mutate(fixture, (rollup) => {
      (rollup.boundary as Record<string, unknown>).secretsFound = true;
    });
    expect(validate(secrets).verdict).toBe('fail');
  });

  it('control 19: a valid-but-wrong-commit CI-gate artifact fails', () => {
    const fixture = buildValidFixture();
    const wrongSha = 'f'.repeat(40);
    const wrongArtifact = passingCiGateArtifact(wrongSha);
    const wrongBytes = Buffer.from(JSON.stringify(wrongArtifact, null, 2), 'utf8');
    fixture.files.set('ci-gate-evidence.json', wrongBytes);
    const mutated = mutate(fixture, (rollup) => {
      const linkage = rollup.ciGateLinkage as Record<string, unknown>;
      linkage.artifactRef = {
        path: 'ci-gate-evidence.json',
        sha256: sha256Hex(wrongBytes),
        byteLength: wrongBytes.length,
        contentType: 'application/json'
      };
      linkage.rcCommitSha = wrongSha;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('wrong-commit'))).toBe(true);
  });

  it('control 20: a copied pass verdict whose embedded v2.1 evidence re-evaluates to fail must fail', () => {
    const fixture = buildValidFixture();
    const artifact = passingCiGateArtifact(FREEZE_SHA);
    // Corrupt the embedded evidence: the only qualifying run skipped heavy —
    // the artifact still claims verdict pass, but recalculation must disagree.
    artifact.runEvidence = [{
      ...(artifact.runEvidence as Array<Record<string, unknown>>)[0]!,
      validateJobExecuted: false,
      validateJobConclusion: null,
      changesGateRunHeavy: false
    }] as never;
    const corruptedBytes = Buffer.from(JSON.stringify(artifact, null, 2), 'utf8');
    fixture.files.set('ci-gate-evidence.json', corruptedBytes);
    const mutated = mutate(fixture, (rollup) => {
      const linkage = rollup.ciGateLinkage as Record<string, unknown>;
      linkage.artifactRef = {
        path: 'ci-gate-evidence.json',
        sha256: sha256Hex(corruptedBytes),
        byteLength: corruptedBytes.length,
        contentType: 'application/json'
      };
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('re-evaluates to FAIL'))).toBe(true);
  });

  it('control 24 (CTO scope wording): missing scopeWording block fails closed', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      delete rollup.scopeWording;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('scopeWording'))).toBe(true);
  });

  it('control 24b: omission of one canonical exclusion fails even with otherwise exact wording', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const scope = rollup.scopeWording as Record<string, unknown>;
      scope.notAttested = (scope.notAttested as string[]).filter((entry) => entry !== 'production contractor activation controls');
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('production contractor activation controls'))).toBe(true);
  });

  it('control 24c: softened pass-consumption boundary wording fails — a clean pass must never read as product-completeness proof', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const scope = rollup.scopeWording as Record<string, unknown>;
      scope.passConsumptionBoundary = 'A clean pass certifies broad product completeness.';
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('passConsumptionBoundary'))).toBe(true);
  });

  it('control 21: malformed rollup input fails and never emits a pass verdict', () => {
    const fixture = buildValidFixture();
    const result = validateRcG24Rollup('not an object', fixture.probe);
    expect(result.verdict).toBe('fail');
    expect(exitCodeForVerdict(result.verdict)).toBe(1);
    const nullResult = validateRcG24Rollup(null, fixture.probe);
    expect(nullResult.verdict).toBe('fail');
    const arrayResult = validateRcG24Rollup([], fixture.probe);
    expect(arrayResult.verdict).toBe('fail');
  });

  it('control 22: a lawful EG fixture gap emits conditional_disposition with exit code 3, never pass', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'EG-20')!;
      target.disposition = 'BLOCKED_FIXTURE_GAP';
      target.evidenceRefs = [];
      target.assertions = [{
        key: 'fixture_gap_named',
        comparator: 'contains',
        expected: 'walkaway',
        observed: 'no applicable synthetic fixture exists: walkaway-ineligible equipment state cannot exist under current seed facts',
        pass: true,
        evidenceRef: null
      }];
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('conditional_disposition');
    expect(exitCodeForVerdict(result.verdict)).toBe(3);
    expect(result.conditionalReasons.length).toBeGreaterThan(0);
  });

  it('control 23 (BRANCH-AUTH-2): valid-but-wrong-branch rollup fails; absent external ref fails closed', () => {
    const fixture = buildValidFixture();
    // Positive control: matching authoritative ref passes (covered by control 1).
    // Wrong external ref — the authoritative doctrine ref disagrees with a
    // perfectly-formed package — never passes.
    const wrongRef = validate(fixture, { expectedBranch: 'release/some-other-branch' });
    expect(wrongRef.verdict).toBe('fail');
    expect(wrongRef.findings.some((finding) => finding.detail.includes('authoritative release ref'))).toBe(true);
    // Absent external ref is circular provenance — fails closed even though
    // the package is internally consistent.
    const absent = validate(fixture, { expectedBranch: undefined });
    expect(absent.verdict).toBe('fail');
    expect(absent.findings.some((finding) => finding.detail.includes('expected-branch input absent'))).toBe(true);
    // Internally consistent wrong branch: assemble-consistent but
    // authoritative-ref-mismatched — exactly the circularity the rule kills.
    const foreignPackage = mutate(fixture, (rollup) => {
      (rollup.freeze as Record<string, unknown>).integrationBranch = 'release/foreign';
    });
    const foreign = validate(foreignPackage);
    expect(foreign.verdict).toBe('fail');
  });
});

// ---------- supplementary validator-behavior pins ----------

describe('rc-g24 rollup validation — comparator machine evaluation', () => {
  it('every comparator machine-evaluates rather than trusting claimed pass flags', () => {
    expect(evaluateAssertionComparator('eq', 1, 1)).toBe(true);
    expect(evaluateAssertionComparator('eq', 1, 2)).toBe(false);
    expect(evaluateAssertionComparator('neq', 1, 2)).toBe(true);
    expect(evaluateAssertionComparator('gte', 2, 2)).toBe(true);
    expect(evaluateAssertionComparator('lte', 2, 3)).toBe(false);
    expect(evaluateAssertionComparator('contains', 'bc', 'abcd')).toBe(true);
    expect(evaluateAssertionComparator('not_contains', 'x', 'abcd')).toBe(true);
    expect(evaluateAssertionComparator('exact_set', ['a', 'b'], ['b', 'a'])).toBe(true);
    expect(evaluateAssertionComparator('exact_set', ['a'], ['a', 'b'])).toBe(false);
    expect(evaluateAssertionComparator('regex', '^abc$', 'abc')).toBe(true);
    expect(evaluateAssertionComparator('hash_eq', 'a'.repeat(64), 'a'.repeat(64))).toBe(true);
    expect(evaluateAssertionComparator('count_eq', 2, [1, 2])).toBe(true);
    expect(evaluateAssertionComparator('count_eq', 3, [1, 2])).toBe(false);
  });

  it('a claimed pass flag contradicted by machine recomputation is a finding', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'UAT-G00')!;
      const assertions = target.assertions as Array<Record<string, unknown>>;
      // claim pass=true while expected/observed disagree — self-attestation rejected
      assertions[0] = { ...assertions[0], comparator: 'eq', expected: 49, observed: 48, pass: true };
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('machine recomputation'))).toBe(true);
  });

  it('vacuous pass-word observations are rejected even when machine-consistent', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'UAT-G01')!;
      const assertions = target.assertions as Array<Record<string, unknown>>;
      assertions[0] = { ...assertions[0], comparator: 'eq', expected: 'pass', observed: 'pass', pass: true };
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('vacuous observed value'))).toBe(true);
  });
});

describe('rc-g24 rollup validation — BRANCH-SCOPE-1 provenance pins', () => {
  it('a null-provenance qualifying run row fails closed as artifact-poisoning', () => {
    const fixture = buildValidFixture();
    const artifact = passingCiGateArtifact(FREEZE_SHA);
    (artifact.runEvidence as Array<Record<string, unknown>>)[0]!.headBranch = null as never;
    const poisonedBytes = Buffer.from(JSON.stringify(artifact, null, 2), 'utf8');
    fixture.files.set('ci-gate-evidence.json', poisonedBytes);
    const mutated = mutate(fixture, (rollup) => {
      const linkage = rollup.ciGateLinkage as Record<string, unknown>;
      linkage.artifactRef = {
        path: 'ci-gate-evidence.json',
        sha256: sha256Hex(poisonedBytes),
        byteLength: poisonedBytes.length,
        contentType: 'application/json'
      };
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    // strict semantics: a null-provenance row never attests the release ref,
    // whether flagged as foreign-branch mismatch or evaluator poisoning
    expect(result.findings.some((finding) => finding.family === 'R24-CI-GATE')).toBe(true);
  });

  it('a foreign-branch qualifying run row fails even when the artifact branch field matches doctrine', () => {
    const fixture = buildValidFixture();
    const artifact = passingCiGateArtifact(FREEZE_SHA);
    // artifact.branch remains the doctrine branch, but the qualifying run
    // executed on a foreign ref — the run-level check must catch what the
    // artifact-level comparison cannot
    (artifact.runEvidence as Array<Record<string, unknown>>)[0]!.headBranch = 'devin/foreign-topic';
    const foreignBytes = Buffer.from(JSON.stringify(artifact, null, 2), 'utf8');
    fixture.files.set('ci-gate-evidence.json', foreignBytes);
    const mutated = mutate(fixture, (rollup) => {
      const linkage = rollup.ciGateLinkage as Record<string, unknown>;
      linkage.artifactRef = {
        path: 'ci-gate-evidence.json',
        sha256: sha256Hex(foreignBytes),
        byteLength: foreignBytes.length,
        contentType: 'application/json'
      };
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.family === 'R24-CI-GATE' && finding.detail.includes('run'))).toBe(true);
  });
});

describe('rc-g24 rollup validation — artifact integrity', () => {
  it('a tampered artifact byte stream fails hash recomputation even when the ref is unchanged', () => {
    const fixture = buildValidFixture();
    // flip bytes on disk without updating the recorded ref
    fixture.files.set('artifacts/script-evidence.txt', Buffer.from('tampered bytes', 'utf8'));
    const result = validate(fixture);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('sha256 mismatch'))).toBe(true);
  });

  it('a missing referenced artifact fails', () => {
    const fixture = buildValidFixture();
    fixture.files.delete('artifacts/script-evidence.txt');
    const result = validate(fixture);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('missing from the package'))).toBe(true);
  });

  it('path traversal in artifact refs fails closed and never reads outside the package', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const manifest = rollup.artifactManifest as Array<Record<string, unknown>>;
      manifest.push({ path: '../../etc/passwd', sha256: shaHex('0'), byteLength: 10, contentType: 'text/plain' });
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('escapes the package'))).toBe(true);
  });

  it('OBS-RCG24-2: Windows-style backslash traversal segments fail closed', () => {
    // The POSIX-only split missed '..\\..\\evil' style paths; on Windows
    // hosts backslash is a real separator so the escape was live. Both the
    // evaluator schema check and the filesystem probe must reject them.
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const manifest = rollup.artifactManifest as Array<Record<string, unknown>>;
      manifest.push({ path: '..\\..\\etc\\passwd', sha256: shaHex('0'), byteLength: 10, contentType: 'text/plain' });
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('escapes the package'))).toBe(true);
    // Positive control: forward-slash package-relative paths still pass (control 1 covers).
  });

  it('controlled credentials in request serving fail closed', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const serving = rollup.servingEnvironment as Record<string, unknown>;
      (serving.controlledCredentialsPresent as Record<string, unknown>).DATABASE_URL_SYSTEM = true;
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('DATABASE_URL_SYSTEM'))).toBe(true);
  });

  it('a NOT_RUN script fails regardless of waivers', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'EG-10')!;
      target.disposition = 'NOT_RUN';
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('NOT_RUN'))).toBe(true);
  });

  it('expired waivers fail even when otherwise lawful', () => {
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      rollup.waivers = [{
        waiverId: 'w-expired',
        scriptId: 'EG-05',
        stepIds: ['step-1'],
        failureClass: 'cosmetic',
        authorityName: 'Named Authority',
        authorityRole: 'CTO',
        decisionArtifactRef: (fixture.rollup.artifactManifest as ArtifactRef[])[0],
        exactScope: 'one cosmetic defect',
        rationale: 'documented',
        compensatingControls: ['manual review'],
        expiry: '2020-01-01T00:00:00.000Z',
        appliesToCommit: FREEZE_SHA,
        productionInferenceForbidden: true
      }];
    });
    const result = validate(mutated);
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('expired'))).toBe(true);
  });

  it('the g14 cross-reference is required on canon-applicable gates when applicability is injected', () => {
    // Post-RT-G24V-01-repair the valid fixture already carries the
    // cross-reference on canon-applicable gates — so the negative control
    // strips it and must fail; the unmodified fixture passes (non-vacuity).
    const fixture = buildValidFixture();
    const applicable = new Set(['EG-01']);
    const stripped = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'EG-01')!;
      target.assertions = (target.assertions as Array<Record<string, unknown>>).filter(
        (assertion) => assertion.key !== 'g14_cross_reference'
      );
    });
    const expectedClasses = new Map<string, readonly string[]>([['EG-01', ['contract_execution', 'equipment_assignment_activation']]]);
    const result = validate(stripped, { g14ApplicableScriptIds: applicable, g14ExpectedClassesByScriptId: expectedClasses });
    expect(result.verdict).toBe('fail');
    expect(result.findings.some((finding) => finding.detail.includes('g14_cross_reference'))).toBe(true);

    // applicability injected without class expectations fails closed —
    // key-presence alone can never satisfy the cross-reference requirement
    expect(validate(fixture, { g14ApplicableScriptIds: applicable }).verdict).toBe('fail');

    // the unmodified fixture carries per-class cross-references and passes
    // when both applicability and class expectations are injected
    expect(validate(fixture, { g14ApplicableScriptIds: applicable, g14ExpectedClassesByScriptId: expectedClasses }).verdict).toBe('pass');
  });

  it('validator-v4 per-class verification discriminates partial coverage, duplication, and extraneous probes', () => {
    const fixture = buildValidFixture();
    const applicable = new Set(['EG-01']);
    const expectedClasses = new Map<string, readonly string[]>([['EG-01', ['contract_execution', 'equipment_assignment_activation']]]);

    // partial coverage: only one of the two applicable classes cross-referenced
    const partial = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'EG-01')!;
      const assertions = target.assertions as Array<Record<string, unknown>>;
      const crossRefs = assertions.filter((a) => a.key === 'g14_cross_reference');
      target.assertions = assertions.filter((a) => a !== crossRefs[0]);
    });
    const partialResult = validate(partial, { g14ApplicableScriptIds: applicable, g14ExpectedClassesByScriptId: expectedClasses });
    expect(partialResult.verdict).toBe('fail');
    expect(partialResult.findings.some((finding) => finding.detail.includes('per-class evidence incomplete') || finding.detail.includes('per-class totality'))).toBe(true);

    // duplication: same fragment covered twice inflates evidence shape
    const duplicated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'EG-01')!;
      const assertions = target.assertions as Array<Record<string, unknown>>;
      const first = assertions.find((a) => a.key === 'g14_cross_reference');
      assertions.push({ ...first });
    });
    const dupResult = validate(duplicated, { g14ApplicableScriptIds: applicable, g14ExpectedClassesByScriptId: expectedClasses });
    expect(dupResult.verdict).toBe('fail');
    expect(dupResult.findings.some((finding) => finding.detail.includes('duplication') || finding.detail.includes('per-class totality'))).toBe(true);

    // extraneous: a cross-reference covering no applicable canon class is substituted evidence
    const extraneous = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'EG-01')!;
      (target.assertions as Array<Record<string, unknown>>).push({
        key: 'g14_cross_reference',
        comparator: 'regex',
        expected: '^G14-P\\d+-\\S+\\|rejected=true',
        observed: 'G14-P9-title-transfer-event|rejected=true|exactError=true|absenceProof=true|absentGateControl=true|errorClass=ERROR: x',
        pass: true,
        evidenceRef: null
      });
    });
    const extResult = validate(extraneous, { g14ApplicableScriptIds: applicable, g14ExpectedClassesByScriptId: expectedClasses });
    expect(extResult.verdict).toBe('fail');
    expect(extResult.findings.some((finding) => finding.detail.includes('no applicable canon class') || finding.detail.includes('per-class totality'))).toBe(true);
  });
});

// ---------- CLI end-to-end pin ----------
// The validator logic is proven against in-memory fixtures above; this test
// materializes the valid fixture to a real on-disk freeze package and runs
// the actual CLI as a subprocess, pinning exit-code semantics, filesystem
// probe path resolution, and validation-artifact emission together.

describe('rc-g24 validator CLI end-to-end', () => {
  it('a valid on-disk freeze package exits 0 and writes a passing validation artifact', () => {
    const fixture = buildValidFixture();
    const packageDir = mkdtempSync(path.join(tmpdir(), 'rcg24-cli-'));
    for (const [packagePath, bytes] of fixture.files) {
      const absolute = path.join(packageDir, ...packagePath.split('/'));
      mkdirSync(path.dirname(absolute), { recursive: true });
      writeFileSync(absolute, bytes);
    }
    writeFileSync(path.join(packageDir, 'rollup.json'), JSON.stringify(fixture.rollup, null, 2));
    const outPath = path.join(packageDir, 'rollup-validation.json');
    let exitCode = 0;
    let stdout = '';
    try {
      stdout = execFileSync(process.execPath, ['--import', 'tsx', 'scripts/validate-rc-g24-uat-rollup.ts', '--package', packageDir, '--expected-branch', BRANCH, ...g14CliArgs(), '--out', outPath], {
        cwd: repoRootForCli(),
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 120000
      });
    } catch (error) {
      exitCode = (error as { status?: number }).status ?? -1;
      stdout = String((error as { stdout?: string }).stdout ?? '') + String((error as { stderr?: string }).stderr ?? '');
    }
    expect({ exitCode, stdout }).toEqual(expect.objectContaining({ exitCode: 0 }));
    const artifact = JSON.parse(readFileSync(outPath, 'utf8')) as Record<string, unknown>;
    expect(artifact.verdict).toBe('pass');
    expect(artifact.schema).toBe('rc-g24-uat-rollup-validation/v1');
    expect(artifact.artifactsRecomputed as number).toBeGreaterThan(0);
    const selfProvenance = artifact.validatorSelfProvenance as Record<string, { sha256: string }>;
    expect(selfProvenance.evaluator!.sha256).toMatch(/^[0-9a-f]{64}$/);
  }, 150000);

  it('malformed invocation exits 2 without a verdict artifact', () => {
    let exitCode = 0;
    try {
      execFileSync(process.execPath, ['--import', 'tsx', 'scripts/validate-rc-g24-uat-rollup.ts'], {
        cwd: repoRootForCli(),
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
        timeout: 120000
      });
    } catch (error) {
      exitCode = (error as { status?: number }).status ?? -1;
    }
    expect(exitCode).toBe(2);
  }, 150000);
});

function repoRootForCli(): string {
  return path.resolve(__dirname, '..', '..');
}

// ---------- blueprint item 5: inventory-drift guard ----------
// The validator's expected 52-ID inventory must exactly match the UAT
// contract document headings and the canon eg-meta.json at the same commit.
// Drift in any of the three authorities fails this test closed.

describe('rc-g24 inventory-drift guard', () => {
  const repoRoot = path.resolve(__dirname, '..', '..');

  it('EXPECTED_SCRIPT_IDS is exactly UAT-G00..G14 plus EG-01..EG-37 (52 unique)', () => {
    expect(EXPECTED_SCRIPT_IDS).toHaveLength(52);
    expect(new Set(EXPECTED_SCRIPT_IDS).size).toBe(52);
    expect(GLOBAL_SCRIPT_IDS).toHaveLength(15);
    expect(EG_SCRIPT_IDS).toHaveLength(37);
    expect(GLOBAL_SCRIPT_IDS[0]).toBe('UAT-G00');
    expect(GLOBAL_SCRIPT_IDS[14]).toBe('UAT-G14');
    expect(EG_SCRIPT_IDS[0]).toBe('EG-01');
    expect(EG_SCRIPT_IDS[36]).toBe('EG-37');
  });

  it('the UAT contract document enumerates exactly the validator inventory', () => {
    const contract = readFileSync(path.join(repoRoot, 'docs', 'phase11-execution-gate-uat-scripts.md'), 'utf8');
    const globalMatches = [...contract.matchAll(/^### (UAT-G\d{2}) /gm)].map((match) => match[1]);
    const egMatches = [...contract.matchAll(/^### (EG-\d{2}) /gm)].map((match) => match[1]);
    expect(globalMatches).toEqual([...GLOBAL_SCRIPT_IDS]);
    expect(egMatches).toEqual([...EG_SCRIPT_IDS]);
  });

  it('canon eg-meta.json covers exactly EG-01..EG-37 with no drift', () => {
    const egMeta = JSON.parse(
      readFileSync(path.join(repoRoot, 'tests', 'fixtures', 'certification', 'eg-meta.json'), 'utf8')
    ) as Array<{ id: string; effect: string; docs: string[] }>;
    expect(egMeta.map((entry) => entry.id)).toEqual([...EG_SCRIPT_IDS]);
    for (const entry of egMeta) {
      expect(entry.effect.length).toBeGreaterThan(0);
      expect(Array.isArray(entry.docs)).toBe(true);
    }
  });

  it('retired rehearsal denylist entries are well-formed lowercase UUIDs', () => {
    expect(RETIRED_ATLAS_REHEARSAL_IDS.length).toBeGreaterThan(0);
    for (const id of RETIRED_ATLAS_REHEARSAL_IDS) {
      expect(id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/);
    }
  });

  it('drift guard: assembler scope-wording mirror exactly matches the lib canonical constants', () => {
    const assemblerSource = readFileSync(path.join(repoRoot, 'scripts', 'assemble-rc-g24-uat-rollup.mjs'), 'utf8');
    for (const canonical of [REQUIRED_SCOPE_ATTESTED, REQUIRED_SCOPE_PASS_BOUNDARY, ...REQUIRED_SCOPE_EXCLUSIONS]) {
      expect(assemblerSource.includes(canonical)).toBe(true);
    }
  });

  it('createHash sanity: fixture hash helper matches node crypto', () => {
    expect(sha256Hex(Buffer.from('x'))).toBe(createHash('sha256').update(Buffer.from('x')).digest('hex'));
  });
});

// ---------- RT-G24V-01 repair: production-path positive controls ----------
// These execute the REAL CLI/package path — the exact surface where the
// pre-repair control was dead. Non-vacuity: each control would fail against
// the pre-repair CLI (which never injected applicability at all).

function g14CliArgs(): string[] {
  const fixtures = path.join(repoRootForCli(), 'tests', 'fixtures', 'certification');
  return [
    '--eg-meta', path.join(fixtures, 'eg-meta.json'),
    '--g14-canon', path.join(fixtures, 'g14-effect-class-canon.json'),
    '--g14-applicability', path.join(fixtures, 'g14-applicability.json')
  ];
}

function writeFixturePackage(fixture: FixturePackage): string {
  const packageDir = mkdtempSync(path.join(tmpdir(), 'rcg24-cli-g14-'));
  for (const [packagePath, bytes] of fixture.files) {
    const absolute = path.join(packageDir, ...packagePath.split('/'));
    mkdirSync(path.dirname(absolute), { recursive: true });
    writeFileSync(absolute, bytes);
  }
  writeFileSync(path.join(packageDir, 'rollup.json'), JSON.stringify(fixture.rollup, null, 2));
  return packageDir;
}

function runCli(args: string[]): { exitCode: number; output: string } {
  try {
    const stdout = execFileSync(process.execPath, ['--import', 'tsx', 'scripts/validate-rc-g24-uat-rollup.ts', ...args], {
      cwd: repoRootForCli(),
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 120000
    });
    return { exitCode: 0, output: stdout };
  } catch (error) {
    const err = error as { status?: number; stdout?: string; stderr?: string };
    return { exitCode: err.status ?? -1, output: String(err.stdout ?? '') + String(err.stderr ?? '') };
  }
}

describe('RT-G24V-01 production-path positive controls (real CLI)', () => {
  it('missing g14_cross_reference on a canon-applicable gate FAILS through the real CLI path', () => {
    // EG-01 is canon-applicable (contract_execution). Stripping its
    // cross-reference must fail validation — pre-repair this passed silently.
    const fixture = buildValidFixture();
    const mutated = mutate(fixture, (rollup) => {
      const records = rollup.scriptRecords as Array<Record<string, unknown>>;
      const target = records.find((record) => record.scriptId === 'EG-01')!;
      target.assertions = (target.assertions as Array<Record<string, unknown>>).filter(
        (assertion) => assertion.key !== 'g14_cross_reference'
      );
    });
    const packageDir = writeFixturePackage(mutated);
    const outPath = path.join(packageDir, 'rollup-validation.json');
    const { exitCode, output } = runCli(['--package', packageDir, '--expected-branch', BRANCH, ...g14CliArgs(), '--out', outPath]);
    expect(exitCode).toBe(1);
    expect(output).toContain('g14_cross_reference');
  }, 150000);

  it('correct cross-reference on all applicable gates passes through the real CLI path (non-vacuity)', () => {
    const packageDir = writeFixturePackage(buildValidFixture());
    const outPath = path.join(packageDir, 'rollup-validation.json');
    const { exitCode } = runCli(['--package', packageDir, '--expected-branch', BRANCH, ...g14CliArgs(), '--out', outPath]);
    expect(exitCode).toBe(0);
    const artifact = JSON.parse(readFileSync(outPath, 'utf8')) as Record<string, unknown>;
    const provenance = artifact.g14ApplicabilityProvenance as Record<string, unknown>;
    expect(provenance.rederivationByteExactVerified).toBe(true);
    expect(provenance.applicableScriptCount as number).toBeGreaterThanOrEqual(6);
  }, 150000);

  it('absent applicability input fails closed — invocation refuses validation', () => {
    const packageDir = writeFixturePackage(buildValidFixture());
    const fixtures = path.join(repoRootForCli(), 'tests', 'fixtures', 'certification');
    const { exitCode, output } = runCli([
      '--package', packageDir, '--expected-branch', BRANCH,
      '--eg-meta', path.join(fixtures, 'eg-meta.json'),
      '--g14-canon', path.join(fixtures, 'g14-effect-class-canon.json')
    ]);
    expect(exitCode).toBe(2);
    expect(output).toContain('usage');
  }, 150000);

  it('stale/mismatched applicability artifact fails closed — byte-exact re-derivation enforced', () => {
    const packageDir = writeFixturePackage(buildValidFixture());
    const fixtures = path.join(repoRootForCli(), 'tests', 'fixtures', 'certification');
    const artifactBytes = readFileSync(path.join(fixtures, 'g14-applicability.json'), 'utf8');
    // Flip one key inside the artifact payload — still parseable JSON, but no
    // longer byte-exact with a fresh derivation from the canon bytes.
    const corrupted = artifactBytes.replace('"g14ApplicableScriptIds":', '"g14ApplicableScriptIdsX":');
    expect(corrupted).not.toBe(artifactBytes);
    const corruptedPath = path.join(packageDir, 'corrupted-applicability.json');
    writeFileSync(corruptedPath, corrupted);
    const { exitCode, output } = runCli([
      '--package', packageDir, '--expected-branch', BRANCH,
      '--eg-meta', path.join(fixtures, 'eg-meta.json'),
      '--g14-canon', path.join(fixtures, 'g14-effect-class-canon.json'),
      '--g14-applicability', corruptedPath
    ]);
    expect(exitCode).toBe(2);
    expect(output).toContain('g14 applicability input refuses validation');
  }, 150000);

  it('derivation itself fails closed on canon/eg-meta drift', async () => {
    const { deriveG14Applicability } = await import('../../lib/rc-g24-g14-applicability');
    const fixtures = path.join(repoRootForCli(), 'tests', 'fixtures', 'certification');
    const egMetaBytes = readFileSync(path.join(fixtures, 'eg-meta.json'));
    const canonBytes = readFileSync(path.join(fixtures, 'g14-effect-class-canon.json'));
    // positive: canonical inputs derive cleanly with the expected inventory
    const clean = deriveG14Applicability({ egMetaBytes, canonBytes });
    expect(clean.errors).toEqual([]);
    expect((clean.artifact.g14ApplicableScriptIds as string[]).length).toBeGreaterThanOrEqual(6);
    // negative: drifted canon effect string refuses derivation
    const driftedCanon = Buffer.from(canonBytes.toString('utf8').replace('title_transfer', 'title_transfer_mutated'));
    const drifted = deriveG14Applicability({ egMetaBytes, canonBytes: driftedCanon });
    expect(drifted.errors.length).toBeGreaterThan(0);
  });
});
