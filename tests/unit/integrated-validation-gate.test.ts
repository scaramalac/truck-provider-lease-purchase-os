// Non-vacuous adversarial suite for the integrated-validation pack evaluator.
// Positive control: a fully valid pack evaluates pass/conditional as designed.
// Negative controls: single-mutation variants must each fail closed.
// Synthetic test evidence only; no production meaning.

import { describe, expect, it } from 'vitest';
import { evaluateIntegratedValidationPack } from '../../lib/integrated-validation-gate';
import { INTEGRATED_PROBES, INTEGRATED_VALIDATION_CERTIFIES, INTEGRATED_VALIDATION_DOES_NOT_CERTIFY } from '../../lib/integrated-validation-manifest';

const CANDIDATE_SHA = 'a'.repeat(40);
const TREE_HASH = 'b'.repeat(40);
const HASH_A = 'c'.repeat(64);
const VALIDATED_AT = '2026-12-17T12:00:00.000Z';

function artifactRef(path: string) {
  return { path, sha256: HASH_A, byteLength: 128, contentType: 'application/json' };
}

function buildProbeResult(probeId: string, overrides: Record<string, unknown> = {}) {
  const def = INTEGRATED_PROBES.find((probe) => probe.id === probeId)!;
  const base: Record<string, unknown> = {
    schema: 'integrated-validation-probe/v1',
    probeId,
    candidateSha: CANDIDATE_SHA,
    candidateTreeHash: TREE_HASH,
    status: 'pass',
    positiveControl: {
      status: 'pass',
      witnessArtifactRef: artifactRef(`artifacts/${probeId}/positive-witness.json`),
      detail: 'synthetic positive witness'
    },
    artifactRefs: [artifactRef(`artifacts/${probeId}/raw-output.json`)],
    startedAt: '2026-12-17T10:00:00.000Z',
    finishedAt: '2026-12-17T10:05:00.000Z'
  };
  if (def.requiresNegativeControl) {
    base.negativeControl = { status: 'pass', detail: 'synthetic negative refusal observed' };
    base.nonVacuity = {
      controlPairingId: `${probeId}-pair-1`,
      preStateEvidence: { rowCounts: { target: 5 }, stateHash: HASH_A },
      positiveControlWitness: `artifacts/${probeId}/positive-witness.json`,
      observedReasonCode: 'tenant_isolation_refusal',
      reasonCodeAllowlisted: true,
      postStateEvidence: { rowCounts: { target: 5 }, stateHash: HASH_A },
      isolationSemantics: 'transaction rollback after destructive fixture',
      artifactRefs: [artifactRef(`artifacts/${probeId}/negative-raw.json`)]
    };
  }
  return { ...base, ...overrides };
}

function buildValidPack(overrides: Record<string, unknown> = {}) {
  return {
    schema: 'integrated-validation-pack/v1',
    candidateSha: CANDIDATE_SHA,
    candidateTreeHash: TREE_HASH,
    generatedAt: '2026-12-17T11:00:00.000Z',
    provenance: {
      generatorVersion: 'integrated-validation-collector/0.1.0',
      collectorVersion: 'integrated-validation-collector/0.1.0',
      executionEnvironment: 'synthetic-ci-linux-x64-node22',
      startedAt: '2026-12-17T10:00:00.000Z',
      finishedAt: '2026-12-17T10:59:00.000Z',
      commandInventory: ['node scripts/integrated-validation-collect.mjs'],
      externalCandidateInput: {
        candidateSha: CANDIDATE_SHA,
        candidateTreeHash: TREE_HASH
      },
      checkoutState: {
        refIdentity: 'detached-pin:' + CANDIDATE_SHA,
        worktreeDirty: false,
        shallowHistory: false,
        fetchProvenance: 'synthetic immutable object-store fetch',
        mergeParentAncestryAttestation: 'not-applicable-unit-fixture'
      },
      authorityDesignation: {
        path: 'artifacts/_inputs/authority-designation.json',
        sha256: HASH_A,
        byteLength: 128,
        authority: 'CTO',
        designatedSha: CANDIDATE_SHA
      },
      matrixInput: {
        path: 'artifacts/_inputs/matrix.json',
        sha256: HASH_A,
        byteLength: 128,
        probeCount: INTEGRATED_PROBES.length
      }
    },
    nonGoals: {
      certifies: INTEGRATED_VALIDATION_CERTIFIES,
      doesNotCertify: [...INTEGRATED_VALIDATION_DOES_NOT_CERTIFY]
    },
    machineryDefectDispositions: [
      {
        defectId: 'RT-G24V-01',
        resolution: 'canon applicability injection wired into production CLI in commit deadbeef',
        authority: 'CTO',
        dispositionArtifactRef: artifactRef('artifacts/rt-g24v-01-disposition.json')
      }
    ],
    probeResults: INTEGRATED_PROBES.map((probe) => buildProbeResult(probe.id)),
    waivers: [],
    ...overrides
  };
}

function hashProbe(path: string) {
  // test double: any path under artifacts/ resolves to HASH_A bytes
  if (path.startsWith('artifacts/')) {
    return { path, sha256: HASH_A, byteLength: 128 };
  }
  return null;
}

function mutateProbe(pack: Record<string, unknown>, probeId: string, mutation: Record<string, unknown>) {
  const results = (pack.probeResults as Record<string, unknown>[]).map((result) =>
    result.probeId === probeId ? { ...result, ...mutation } : result
  );
  return { ...pack, probeResults: results };
}

function failingCheckIds(evaluation: ReturnType<typeof evaluateIntegratedValidationPack>) {
  return evaluation.findings.filter((finding) => finding.severity === 'fail').map((finding) => finding.checkId);
}

describe('integrated-validation-gate evaluator', () => {
  it('positive control: fully valid pack evaluates pass with zero findings', () => {
    const evaluation = evaluateIntegratedValidationPack({ packRaw: buildValidPack(), artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('pass');
    expect(evaluation.findings).toEqual([]);
    expect(evaluation.probeSummary.passedCount).toBe(INTEGRATED_PROBES.length);
  });

  it('negative: probe executed at wrong candidate SHA fails closed (semantic drift forgery)', () => {
    const pack = mutateProbe(buildValidPack(), 'rls-cross-tenant-isolation', { candidateSha: 'f'.repeat(40) });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-IDENTITY');
  });

  it('negative: probe tree hash disagreeing with pack fails closed', () => {
    const pack = mutateProbe(buildValidPack(), 'exact-commit-provenance', { candidateTreeHash: 'e'.repeat(40) });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-IDENTITY');
  });

  it('negative: missing required probe fails completeness', () => {
    const pack = buildValidPack();
    pack.probeResults = (pack.probeResults as Record<string, unknown>[]).filter(
      (result) => result.probeId !== 'escrow-reserve-integrity'
    );
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(evaluation.probeSummary.missingProbeIds).toContain('escrow-reserve-integrity');
  });

  it('negative: unknown probe ID fails completeness (coverage inflation resistance)', () => {
    const pack = buildValidPack();
    (pack.probeResults as unknown[]).push(buildProbeResult('rls-cross-tenant-isolation', { probeId: 'invented-probe' }));
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(evaluation.probeSummary.unknownProbeIds).toContain('invented-probe');
  });

  it('negative: vacuous negative control (missing non-vacuity pack) fails closed', () => {
    const pack = mutateProbe(buildValidPack(), 'auth-control-plane-forced-rls', { nonVacuity: undefined });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-NONVACUITY');
  });

  it('negative: refusal with reason code off the allowlist fails closed', () => {
    const probe = buildProbeResult('rls-cross-tenant-isolation');
    (probe.nonVacuity as Record<string, unknown>).reasonCodeAllowlisted = false;
    const pack = mutateProbe(buildValidPack(), 'rls-cross-tenant-isolation', { nonVacuity: probe.nonVacuity });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-NONVACUITY');
  });

  it('negative: pass verdict with failed positive control fails closed (reachability unproven)', () => {
    const probe = buildProbeResult('settlement-double-entry-integrity');
    (probe.positiveControl as Record<string, unknown>).status = 'fail';
    const pack = mutateProbe(buildValidPack(), 'settlement-double-entry-integrity', { positiveControl: probe.positiveControl });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-CONTROLS');
  });

  it('negative: artifact hash mismatch fails closed (evidence forgery)', () => {
    const evaluation = evaluateIntegratedValidationPack({
      packRaw: buildValidPack(),
      artifactHashProbe: (path) => ({ path, sha256: 'd'.repeat(64), byteLength: 128 }),
      expectedCandidateSha: CANDIDATE_SHA,
      expectedCandidateTreeHash: TREE_HASH,
      validatedAt: VALIDATED_AT
    });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-ARTIFACTS');
  });

  it('negative: unreadable artifact fails closed', () => {
    const evaluation = evaluateIntegratedValidationPack({
      packRaw: buildValidPack(),
      artifactHashProbe: () => null,
      expectedCandidateSha: CANDIDATE_SHA,
      expectedCandidateTreeHash: TREE_HASH,
      validatedAt: VALIDATED_AT
    });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-ARTIFACTS');
  });

  it('negative: expired waiver fails closed', () => {
    const probeId = 'output-download-export-security';
    const pack = buildValidPack({
      waivers: [
        {
          waiverId: 'WV-1',
          probeIds: [probeId],
          scope: 'cosmetic export formatting only',
          expiry: '2026-12-17T11:59:59.000Z',
          owner: 'fleet-security-lead',
          applicability: 'exact candidate only',
          decisionArtifactRef: artifactRef('artifacts/waiver-decision.json'),
          productionInferenceForbidden: true
        }
      ]
    });
    pack.probeResults = (pack.probeResults as Record<string, unknown>[]).map((result) =>
      result.probeId === probeId ? { ...result, status: 'fail' } : result
    );
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-WAIVERS');
  });

  it('positive: lawful unexpired waiver over a genuinely failed probe yields conditional', () => {
    const probeId = 'output-download-export-security';
    const pack = buildValidPack({
      waivers: [
        {
          waiverId: 'WV-1',
          probeIds: [probeId],
          scope: 'cosmetic export formatting only',
          expiry: '2027-01-17T00:00:00.000Z',
          owner: 'fleet-security-lead',
          applicability: 'exact candidate only',
          decisionArtifactRef: artifactRef('artifacts/waiver-decision.json'),
          productionInferenceForbidden: true
        }
      ]
    });
    pack.probeResults = (pack.probeResults as Record<string, unknown>[]).map((result) =>
      result.probeId === probeId ? { ...result, status: 'fail' } : result
    );
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('conditional');
    expect(evaluation.probeSummary.lawfullyWaivedCount).toBe(1);
  });

  it('negative: waiver covering a passing probe fails closed (accounting drift)', () => {
    const pack = buildValidPack({
      waivers: [
        {
          waiverId: 'WV-2',
          probeIds: ['exact-commit-provenance'],
          scope: 'unneeded waiver',
          expiry: '2027-01-17T00:00:00.000Z',
          owner: 'fleet-security-lead',
          applicability: 'exact candidate only',
          decisionArtifactRef: artifactRef('artifacts/waiver-decision.json'),
          productionInferenceForbidden: true
        }
      ]
    });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-WAIVERS');
  });


  it('negative: malformed waiver expiry fails closed', () => {
    const probeId = 'output-download-export-security';
    const waiver = {
      waiverId: 'WV-BAD-EXPIRY',
      probeIds: [probeId],
      scope: 'cosmetic export formatting only',
      expiry: 'not-a-date',
      owner: 'fleet-security-lead',
      applicability: 'exact candidate only',
      decisionArtifactRef: artifactRef('artifacts/waiver-decision.json'),
      productionInferenceForbidden: true
    };
    const pack = buildValidPack({ waivers: [waiver] });
    pack.probeResults = (pack.probeResults as Record<string, unknown>[]).map((result) =>
      result.probeId === probeId ? { ...result, status: 'fail' } : result
    );
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-WAIVERS');
  });

  it('negative: malformed waiver decision artifact reference fails closed', () => {
    const probeId = 'output-download-export-security';
    const waiver = {
      waiverId: 'WV-BAD-DECISION-REF',
      probeIds: [probeId],
      scope: 'cosmetic export formatting only',
      expiry: '2027-01-17T00:00:00.000Z',
      owner: 'fleet-security-lead',
      applicability: 'exact candidate only',
      decisionArtifactRef: {},
      productionInferenceForbidden: true
    };
    const pack = buildValidPack({ waivers: [waiver] });
    pack.probeResults = (pack.probeResults as Record<string, unknown>[]).map((result) =>
      result.probeId === probeId ? { ...result, status: 'fail' } : result
    );
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-WAIVERS');
  });

  it('negative: non-vacuity artifact reference not hash-bound fails closed', () => {
    const probe = buildProbeResult('rls-cross-tenant-isolation');
    (probe.nonVacuity as Record<string, unknown>).artifactRefs = ['artifacts/rls-cross-tenant-isolation/negative-raw.json'];
    const pack = mutateProbe(buildValidPack(), 'rls-cross-tenant-isolation', { nonVacuity: probe.nonVacuity });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-NONVACUITY');
  });

  it('negative: unreadable positive-control witness fails closed', () => {
    const probe = buildProbeResult('auth-control-plane-forced-rls');
    (probe.positiveControl as Record<string, unknown>).witnessArtifactRef = artifactRef('missing/positive-witness.json');
    const pack = mutateProbe(buildValidPack(), 'auth-control-plane-forced-rls', { positiveControl: probe.positiveControl });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-CONTROLS');
  });

  it('negative: failed probe with failed positive control cannot be waived to conditional', () => {
    const probeId = 'output-download-export-security';
    const probe = buildProbeResult(probeId);
    probe.status = 'fail';
    (probe.positiveControl as Record<string, unknown>).status = 'fail';
    const pack = buildValidPack({
      waivers: [{
        waiverId: 'WV-NONEVIDENCE',
        probeIds: [probeId],
        scope: 'cosmetic export formatting only',
        expiry: '2027-01-17T00:00:00.000Z',
        owner: 'fleet-security-lead',
        applicability: 'exact candidate only',
        decisionArtifactRef: artifactRef('artifacts/waiver-decision.json'),
        productionInferenceForbidden: true
      }]
    });
    pack.probeResults = (pack.probeResults as Record<string, unknown>[]).map((result) =>
      result.probeId === probeId ? probe : result
    );
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-CONTROLS');
  });

  it('negative: malformed machinery-defect disposition artifact reference fails closed', () => {
    const pack = buildValidPack({
      machineryDefectDispositions: [{
        defectId: 'RT-G24V-01',
        resolution: 'canon applicability injection wired',
        authority: 'CTO',
        dispositionArtifactRef: {}
      }]
    });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-KNOWNDEFECTS');
  });

  it('negative: non-goals deviation fails closed (green scope containment)', () => {
    const pack = buildValidPack();
    (pack.nonGoals as Record<string, unknown>).certifies = 'production readiness and legal compliance';
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-NONGOALS');
  });

  it('negative: missing RT-G24V-01 machinery defect disposition fails closed', () => {
    const pack = buildValidPack({ machineryDefectDispositions: [] });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-KNOWNDEFECTS');
  });

  it('negative: wrong schema fails closed', () => {
    const pack = buildValidPack({ schema: 'integrated-validation-pack/v0' });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-SCHEMA');
  });

  it('negative: probe without artifact references fails closed', () => {
    const pack = mutateProbe(buildValidPack(), 'migration-chain-integrity', { artifactRefs: [] });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-ARTIFACTS');
  });

  it('negative: missing provenance command inventory fails closed', () => {
    const pack = buildValidPack();
    (pack.provenance as Record<string, unknown>).commandInventory = [];
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });


  it('negative: externally expected candidate SHA mismatch fails closed', () => {
    const evaluation = evaluateIntegratedValidationPack({
      packRaw: buildValidPack(),
      artifactHashProbe: hashProbe,
      expectedCandidateSha: 'f'.repeat(40),
      expectedCandidateTreeHash: TREE_HASH,
      validatedAt: VALIDATED_AT
    });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-IDENTITY');
  });

  it('negative: externally expected candidate tree hash mismatch fails closed', () => {
    const evaluation = evaluateIntegratedValidationPack({
      packRaw: buildValidPack(),
      artifactHashProbe: hashProbe,
      expectedCandidateSha: CANDIDATE_SHA,
      expectedCandidateTreeHash: 'e'.repeat(40),
      validatedAt: VALIDATED_AT
    });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-IDENTITY');
  });

  it('negative: missing external candidate input provenance fails closed', () => {
    const pack = buildValidPack();
    delete (pack.provenance as Record<string, unknown>).externalCandidateInput;
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });

  it('negative: dirty checkout state fails closed', () => {
    const pack = buildValidPack();
    ((pack.provenance as Record<string, unknown>).checkoutState as Record<string, unknown>).worktreeDirty = true;
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });

  it('negative: malformed checkout state fails closed', () => {
    const pack = buildValidPack();
    (pack.provenance as Record<string, unknown>).checkoutState = {};
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });
});

describe('inconclusive execution semantics (CTO 88d16ce placement doctrine)', () => {
  it('inconclusive probe execution fails closed — timeout/unexecuted evidence is non-evidence', () => {
    const pack = mutateProbe(buildValidPack(), 'migration-upgrade-path-replay', { status: 'inconclusive' });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(
      evaluation.findings.some(
        (finding) => finding.severity === 'fail' && finding.checkId === 'IV-COMPLETENESS'
      )
    ).toBe(true);
  });
});

describe('integrated probe registry integrity', () => {
  it('registry has no duplicate probe IDs (parallel-write collision guard)', () => {
    const ids = INTEGRATED_PROBES.map((probe) => probe.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('registry artifact keys are unique per probe', () => {
    const keys = INTEGRATED_PROBES.map((probe) => probe.artifactKey);
    expect(new Set(keys).size).toBe(keys.length);
  });

  it('registry count matches canonical matrix canon (32 probes)', () => {
    expect(INTEGRATED_PROBES.length).toBe(32);
  });
});

describe('pluto collector-increment residuals IVC-R1/R2 — positive controls', () => {
  it('IVC-R1: artifact reference escaping bundle containment (../ traversal) fails closed', () => {
    const probe = buildProbeResult('exact-commit-provenance');
    (probe.artifactRefs as Record<string, unknown>[]).push({ path: '../outside.json', sha256: HASH_A, byteLength: 128 });
    const pack = mutateProbe(buildValidPack(), 'exact-commit-provenance', { artifactRefs: probe.artifactRefs });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-ARTIFACTS');
  });

  it('IVC-R1b: absolute/drive-letter artifact reference fails closed', () => {
    const probe = buildProbeResult('exact-commit-provenance');
    (probe.artifactRefs as unknown[]).push({ path: 'C:/evil/outside.json', sha256: HASH_A, byteLength: 128 });
    const pack = mutateProbe(buildValidPack(), 'exact-commit-provenance', { artifactRefs: probe.artifactRefs });
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-ARTIFACTS');
  });

  it('IVC-R2: pack omitting authorityDesignation provenance fails closed', () => {
    const pack = buildValidPack();
    delete (pack.provenance as Record<string, unknown>).authorityDesignation;
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });

  it('IVC-R2b: pack omitting matrixInput provenance fails closed', () => {
    const pack = buildValidPack();
    delete (pack.provenance as Record<string, unknown>).matrixInput;
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });

  it('IVC-R2c: authority artifact hash mismatch fails closed (forged input)', () => {
    const evaluation = evaluateIntegratedValidationPack({
      packRaw: buildValidPack(),
      artifactHashProbe: (path) =>
        path === 'artifacts/_inputs/authority-designation.json' ? { path, sha256: 'd'.repeat(64), byteLength: 128 } : hashProbe(path),
      expectedCandidateSha: CANDIDATE_SHA,
      expectedCandidateTreeHash: TREE_HASH,
      validatedAt: VALIDATED_AT
    });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });

  it('IVC-R2d: authority designating wrong SHA fails closed', () => {
    const pack = buildValidPack();
    ((pack.provenance as Record<string, unknown>).authorityDesignation as Record<string, unknown>).designatedSha = 'f'.repeat(40);
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });

  it('IVC-R2e: matrix probe-count drift fails closed', () => {
    const pack = buildValidPack();
    ((pack.provenance as Record<string, unknown>).matrixInput as Record<string, unknown>).probeCount = 31;
    const evaluation = evaluateIntegratedValidationPack({ packRaw: pack, artifactHashProbe: hashProbe, expectedCandidateSha: CANDIDATE_SHA, expectedCandidateTreeHash: TREE_HASH, validatedAt: VALIDATED_AT });
    expect(evaluation.verdict).toBe('fail');
    expect(failingCheckIds(evaluation)).toContain('IV-PROVENANCE');
  });
});
