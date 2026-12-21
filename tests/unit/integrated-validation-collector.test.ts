// Non-vacuous suite for the integrated-validation collector core.
// Positive control: lawful exact-commit binding passes verification and an
// assembled pack round-trips through the independent evaluator.
// Negative controls: wrong-SHA checkout, dirty worktree, authority mismatch,
// matrix drift, executor crash — each must fail closed or degrade to
// inconclusive non-evidence, never fabricate pass/fail.
// Synthetic test evidence only; no production meaning.

import { describe, expect, it } from 'vitest';
import {
  verifyCollectorBinding,
  reconcileRegistryMatrix,
  executeProbeInventory,
  assemblePack,
  sha256Hex,
  type CollectorGitEvidence
} from '../../lib/integrated-validation-collector';
import { evaluateIntegratedValidationPack } from '../../lib/integrated-validation-gate';
import { INTEGRATED_PROBES } from '../../lib/integrated-validation-manifest';

const CANDIDATE_SHA = 'a'.repeat(40);
const TREE_HASH = 'b'.repeat(40);

function gitEvidence(overrides: Partial<CollectorGitEvidence> = {}): CollectorGitEvidence {
  return {
    headSha: CANDIDATE_SHA,
    headTreeHash: TREE_HASH,
    refIdentity: 'detached HEAD at candidate',
    worktreeDirty: false,
    shallowHistory: false,
    fetchProvenance: 'git fetch origin <sha> at 2026-12-17T00:00:00Z',
    ...overrides
  };
}

function authorityInput(designatedSha: string | null = CANDIDATE_SHA) {
  const raw = { designatedSha, authority: 'CTO', designationArtifact: 'lane-evidence/cto/pin-designation.json' };
  const bytes = Buffer.from(JSON.stringify(raw));
  return {
    path: 'lane-evidence/cto/pin-designation.json',
    sha256: sha256Hex(bytes),
    byteLength: bytes.byteLength,
    designatedSha,
    authority: 'CTO',
    raw
  };
}

function matrixInput() {
  const raw = {
    probes: INTEGRATED_PROBES.map((probe) => ({
      id: probe.id,
      class: probe.class,
      artifactKey: probe.artifactKey,
      required: true,
      positiveControl: 'synthetic positive control text',
      negativeControl: 'synthetic negative control text'
    }))
  };
  const bytes = Buffer.from(JSON.stringify(raw));
  return {
    path: 'matrix.json',
    sha256: sha256Hex(bytes),
    byteLength: bytes.byteLength,
    probeCount: raw.probes.length,
    raw
  };
}

function authorityPin() {
  return authorityInput().sha256;
}

function matrixPin() {
  return matrixInput().sha256;
}

describe('collector exact-commit binding verification', () => {
  it('positive control: lawful exact binding passes', () => {
    const result = verifyCollectorBinding({
      expectedCandidateSha: CANDIDATE_SHA,
      gitEvidence: gitEvidence(),
      authority: authorityInput(),
      matrix: matrixInput(),
      expectedAuthoritySha256: authorityPin(),
      expectedMatrixSha256: matrixPin()
    });
    expect(result.ok).toBe(true);
    expect(result.failures).toEqual([]);
  });

  it('negative: checkout at wrong SHA refuses emission', () => {
    const result = verifyCollectorBinding({
      expectedCandidateSha: CANDIDATE_SHA,
      gitEvidence: gitEvidence({ headSha: 'f'.repeat(40) }),
      authority: authorityInput(),
      matrix: matrixInput(),
      expectedAuthoritySha256: authorityPin(),
      expectedMatrixSha256: matrixPin()
    });
    expect(result.ok).toBe(false);
    expect(result.failures.some((failure) => failure.includes('not the designated candidate'))).toBe(true);
  });

  it('negative: dirty worktree refuses emission', () => {
    const result = verifyCollectorBinding({
      expectedCandidateSha: CANDIDATE_SHA,
      gitEvidence: gitEvidence({ worktreeDirty: true }),
      authority: authorityInput(),
      matrix: matrixInput(),
      expectedAuthoritySha256: authorityPin(),
      expectedMatrixSha256: matrixPin()
    });
    expect(result.ok).toBe(false);
  });

  it('negative: authority artifact designating a different SHA refuses emission', () => {
    const result = verifyCollectorBinding({
      expectedCandidateSha: CANDIDATE_SHA,
      gitEvidence: gitEvidence(),
      authority: authorityInput('e'.repeat(40)),
      matrix: matrixInput(),
      expectedAuthoritySha256: authorityPin(),
      expectedMatrixSha256: matrixPin()
    });
    expect(result.ok).toBe(false);
    expect(result.failures.some((failure) => failure.includes('authority designation'))).toBe(true);
  });

  it('IVC-R3: shallow checkout refuses emission — ancestry material to certification', () => {
    const result = verifyCollectorBinding({
      expectedCandidateSha: CANDIDATE_SHA,
      gitEvidence: gitEvidence({ shallowHistory: true }),
      authority: authorityInput(),
      matrix: matrixInput(),
      expectedAuthoritySha256: authorityPin(),
      expectedMatrixSha256: matrixPin()
    });
    expect(result.ok).toBe(false);
    expect(result.failures.some((failure) => failure.includes('shallow'))).toBe(true);
  });

  it('negative: matrix probe-count mismatch refuses emission', () => {
    const matrix = matrixInput();
    matrix.probeCount = 31;
    const result = verifyCollectorBinding({
      expectedCandidateSha: CANDIDATE_SHA,
      gitEvidence: gitEvidence(),
      authority: authorityInput(),
      matrix,
      expectedAuthoritySha256: authorityPin(),
      expectedMatrixSha256: matrix.sha256
    });
    expect(result.ok).toBe(false);
  });
});

describe('registry/matrix drift reconciliation', () => {
  it('positive control: exact matrix reconciles with zero findings', () => {
    expect(reconcileRegistryMatrix(matrixInput().raw)).toEqual([]);
  });

  it('negative: matrix probe missing from registry detected', () => {
    const raw = matrixInput().raw;
    raw.probes.push({ id: 'invented-matrix-probe', class: 'migration', artifactKey: 'x', required: true, positiveControl: 'x', negativeControl: 'x' });
    const findings = reconcileRegistryMatrix(raw);
    expect(findings.some((finding) => finding.includes('invented-matrix-probe'))).toBe(true);
  });

  it('negative: class drift detected', () => {
    const raw = matrixInput().raw as { probes: { id: string; class: string }[] };
    const first = raw.probes[0];
    if (!first) throw new Error('fixture empty');
    first.class = 'wrong-class';
    const findings = reconcileRegistryMatrix(raw);
    expect(findings.some((finding) => finding.includes('class drift'))).toBe(true);
  });

  it('negative: registry probe missing from matrix detected', () => {
    const raw = matrixInput().raw;
    raw.probes = raw.probes.filter((probe) => probe.id !== 'exact-commit-provenance');
    const findings = reconcileRegistryMatrix(raw);
    expect(findings.some((finding) => finding.includes('exact-commit-provenance'))).toBe(true);
  });
});

describe('probe inventory execution — inconclusive honesty', () => {
  const context = {
    candidateSha: CANDIDATE_SHA,
    candidateTreeHash: TREE_HASH,
    executionSurface: 'host' as const,
    startedAt: new Date().toISOString()
  };

  it('probes without executors emit explicit inconclusive — never fabricated pass', async () => {
    const { results } = await executeProbeInventory({ context, executors: {} });
    expect(results.length).toBe(INTEGRATED_PROBES.length);
    for (const result of results) {
      expect(result.status).toBe('inconclusive');
    }
  });

  it('executor crash degrades to inconclusive, never product failure', async () => {
    const { results } = await executeProbeInventory({
      context,
      executors: {
        'exact-commit-provenance': () => {
          throw new Error('simulated infrastructure crash');
        }
      },
      probeSubset: ['exact-commit-provenance']
    });
    const first = results[0];
    if (!first) throw new Error('fixture empty');
    expect(first.status).toBe('inconclusive');
    expect(first.detail).toContain('executor-error');
  });

  it('inconclusive results carry hash-bound witness artifacts', async () => {
    const { results, artifactFiles } = await executeProbeInventory({ context, executors: {}, probeSubset: ['exact-commit-provenance'] });
    const firstResult = results[0];
    if (!firstResult) throw new Error('fixture empty');
    expect(firstResult.artifactRefs.length).toBeGreaterThan(0);
    expect(artifactFiles.length).toBeGreaterThan(0);
    const ref = firstResult.artifactRefs[0];
    if (!ref) throw new Error('fixture empty');
    const file = artifactFiles.find((artifact) => artifact.path === ref.path)!;
    expect(sha256Hex(file.bytes)).toBe(ref.sha256);
  });
});

describe('collector/evaluator roundtrip — non-evidence fails closed end-to-end', () => {
  it('positive control: assembled pack with all-inconclusive probes evaluates FAIL (honest non-evidence), never pass', async () => {
    const context = {
      candidateSha: CANDIDATE_SHA,
      candidateTreeHash: TREE_HASH,
      executionSurface: 'host' as const,
      startedAt: new Date().toISOString()
    };
    const { results } = await executeProbeInventory({ context, executors: {} });
    const pack = assemblePack({
      candidateSha: CANDIDATE_SHA,
      candidateTreeHash: TREE_HASH,
      probeResults: results,
      gitEvidence: gitEvidence(),
      authority: authorityInput(),
      matrix: matrixInput(),
      executionSurface: 'host',
      commandInventory: ['tsx scripts/integrated-validation-collect.ts'],
      startedAt: new Date().toISOString(),
      machineryDefectDispositions: [
        {
          defectId: 'RT-G24V-01',
          resolution: 'canon applicability injection wired',
          authority: 'CTO',
          dispositionArtifactRef: { path: 'artifacts/disposition.json', sha256: 'c'.repeat(64), byteLength: 10 }
        }
      ],
      environmentFingerprint: 'synthetic-test-env'
    });
    // every artifact readable with correct hashes for this roundtrip
    const artifactMap = new Map<string, { sha256: string; byteLength: number }>();
    for (const result of results) {
      for (const ref of result.artifactRefs) {
        artifactMap.set(ref.path, { sha256: ref.sha256, byteLength: ref.byteLength });
      }
    }
    artifactMap.set('artifacts/disposition.json', { sha256: 'c'.repeat(64), byteLength: 10 });
    const packProv = pack.provenance as Record<string, unknown>;
    const authProv = packProv.authorityDesignation as { path: string; sha256: string; byteLength: number };
    const matProv = packProv.matrixInput as { path: string; sha256: string; byteLength: number };
    artifactMap.set(authProv.path, { sha256: authProv.sha256, byteLength: authProv.byteLength });
    artifactMap.set(matProv.path, { sha256: matProv.sha256, byteLength: matProv.byteLength });
    const evaluation = evaluateIntegratedValidationPack({
      packRaw: pack,
      artifactHashProbe: (path) => {
        const entry = artifactMap.get(path);
        return entry ? { path, sha256: entry.sha256, byteLength: entry.byteLength } : null;
      },
      expectedCandidateSha: CANDIDATE_SHA,
      expectedCandidateTreeHash: TREE_HASH,
      validatedAt: new Date().toISOString()
    });
    // doctrinal core: unexecuted probes must never certify — verdict is fail
    // because every probe is inconclusive non-evidence.
    expect(evaluation.verdict).toBe('fail');
    expect(
      evaluation.findings.some((finding) => finding.checkId === 'IV-COMPLETENESS' && finding.severity === 'fail')
    ).toBe(true);
  });
});

describe('collector trust pins and semantic matrix reconciliation (pluto reprobe residuals)', () => {
  it('forged/self-attested authority bytes mismatching the trust pin refuse emission', () => {
    const result = verifyCollectorBinding({
      expectedCandidateSha: CANDIDATE_SHA,
      gitEvidence: gitEvidence(),
      authority: authorityInput(),
      matrix: matrixInput(),
      expectedAuthoritySha256: 'f'.repeat(64),
      expectedMatrixSha256: matrixPin()
    });
    expect(result.ok).toBe(false);
    expect(result.failures.some((failure) => failure.includes('trust hash'))).toBe(true);
  });

  it('substituted matrix mismatching the trust pin refuses emission', () => {
    const result = verifyCollectorBinding({
      expectedCandidateSha: CANDIDATE_SHA,
      gitEvidence: gitEvidence(),
      authority: authorityInput(),
      matrix: matrixInput(),
      expectedAuthoritySha256: authorityPin(),
      expectedMatrixSha256: 'f'.repeat(64)
    });
    expect(result.ok).toBe(false);
    expect(result.failures.some((failure) => failure.includes('matrix input hash'))).toBe(true);
  });

  it('weakened matrix (artifactKey omitted) fails closed in reconciliation', () => {
    const raw = matrixInput().raw as { probes: Record<string, unknown>[] };
    delete raw.probes[0]!.artifactKey;
    const findings = reconcileRegistryMatrix(raw);
    expect(findings.some((finding) => finding.includes('artifactKey omitted'))).toBe(true);
  });

  it('weakened matrix (vacuous control text) fails closed in reconciliation', () => {
    const raw = matrixInput().raw as { probes: Record<string, unknown>[] };
    raw.probes[0]!.positiveControl = '   ';
    const findings = reconcileRegistryMatrix(raw);
    expect(findings.some((finding) => finding.includes('positiveControl missing/vacuous'))).toBe(true);
  });
});

describe('IVC-R5..R8 positive controls', () => {
  const context = {
    candidateSha: CANDIDATE_SHA,
    candidateTreeHash: TREE_HASH,
    executionSurface: 'host' as const,
    startedAt: new Date().toISOString()
  };

  it('IVC-R5: executor emitting traversal artifact path degrades to inconclusive and bytes never enter the bundle', async () => {
    const evilBytes = Buffer.from('evil-payload');
    const { results, artifactFiles } = await executeProbeInventory({
      context,
      executors: {
        'exact-commit-provenance': () => ({
          status: 'pass' as const,
          positiveControl: {
            status: 'pass' as const,
            witnessArtifactRef: { path: 'artifacts/exact-commit-provenance/w.json', sha256: 'a'.repeat(64), byteLength: 1 },
            detail: 'x'
          },
          artifacts: [{ path: '../outside-evidence.json', bytes: evilBytes }],
          detail: 'malicious executor simulation'
        })
      },
      probeSubset: ['exact-commit-provenance']
    });
    const first = results[0];
    if (!first) throw new Error('fixture empty');
    expect(first.status).toBe('inconclusive');
    expect(first.detail).toContain('executor-integrity-violation');
    expect(artifactFiles.some((artifact) => artifact.path === '../outside-evidence.json')).toBe(false);
    expect(artifactFiles.some((artifact) => artifact.bytes.equals(evilBytes))).toBe(false);
  });

  it('IVC-R5b: executor artifact colliding with reserved input paths degrades to inconclusive', async () => {
    const { results } = await executeProbeInventory({
      context,
      executors: {
        'exact-commit-provenance': () => ({
          status: 'pass' as const,
          positiveControl: {
            status: 'pass' as const,
            witnessArtifactRef: { path: 'artifacts/exact-commit-provenance/w.json', sha256: 'a'.repeat(64), byteLength: 1 },
            detail: 'x'
          },
          artifacts: [{ path: 'artifacts/_inputs/authority-designation.json', bytes: Buffer.from('overwrite attempt') }],
          detail: 'reserved collision simulation'
        })
      },
      probeSubset: ['exact-commit-provenance']
    });
    const first = results[0];
    if (!first) throw new Error('fixture empty');
    expect(first.status).toBe('inconclusive');
    expect(first.detail).toContain('executor-integrity-violation');
  });
});

describe('IVC-R9 duplicate artifact identity positive controls', () => {
  const context = {
    candidateSha: CANDIDATE_SHA,
    candidateTreeHash: TREE_HASH,
    executionSurface: 'host' as const,
    startedAt: new Date().toISOString()
  };
  const passControl = {
    status: 'pass' as const,
    witnessArtifactRef: { path: 'artifacts/x/w.json', sha256: 'a'.repeat(64), byteLength: 1 },
    detail: 'x'
  };

  it('IVC-R9: two executors emitting the same artifact path both degrade to inconclusive; neither payload reaches the bundle', async () => {
    const firstBytes = Buffer.from('first');
    const secondBytes = Buffer.from('second');
    const { results, artifactFiles } = await executeProbeInventory({
      context,
      executors: {
        'exact-commit-provenance': () => ({
          status: 'pass' as const,
          positiveControl: passControl,
          artifacts: [{ path: 'artifacts/shared/colliding.json', bytes: firstBytes }],
          detail: 'first emitter'
        }),
        'product-evidence-surface-separation': () => ({
          status: 'pass' as const,
          positiveControl: passControl,
          artifacts: [{ path: 'artifacts/shared/colliding.json', bytes: secondBytes }],
          detail: 'second emitter'
        })
      },
      probeSubset: ['exact-commit-provenance', 'product-evidence-surface-separation']
    });
    const provenance = results.find((result) => result.probeId === 'exact-commit-provenance');
    const separation = results.find((result) => result.probeId === 'product-evidence-surface-separation');
    if (!provenance || !separation) throw new Error('fixture empty');
    expect(provenance.status).toBe('inconclusive');
    expect(separation.status).toBe('inconclusive');
    expect(provenance.detail).toContain('duplicate artifact identity');
    expect(separation.detail).toContain('duplicate artifact identity');
    // Neither colliding payload survives anywhere in the bundle — pluto's
    // exact attack shape (first/second overwrite) is impossible.
    expect(artifactFiles.some((artifact) => artifact.path === 'artifacts/shared/colliding.json')).toBe(false);
    expect(artifactFiles.some((artifact) => artifact.bytes.equals(firstBytes))).toBe(false);
    expect(artifactFiles.some((artifact) => artifact.bytes.equals(secondBytes))).toBe(false);
  });

  it('IVC-R9b: a single executor emitting the same path twice degrades to inconclusive', async () => {
    const { results } = await executeProbeInventory({
      context,
      executors: {
        'exact-commit-provenance': () => ({
          status: 'pass' as const,
          positiveControl: passControl,
          artifacts: [
            { path: 'artifacts/x/dup.json', bytes: Buffer.from('a') },
            { path: 'artifacts/x/dup.json', bytes: Buffer.from('b') }
          ],
          detail: 'self-collision'
        })
      },
      probeSubset: ['exact-commit-provenance']
    });
    const first = results[0];
    if (!first) throw new Error('fixture empty');
    expect(first.status).toBe('inconclusive');
    expect(first.detail).toContain('duplicate artifact identity');
  });

  it('IVC-R9c positive: non-colliding multi-probe batch is unaffected — control non-vacuous', async () => {
    const { results } = await executeProbeInventory({
      context,
      executors: {
        'exact-commit-provenance': () => ({
          status: 'pass' as const,
          positiveControl: passControl,
          artifacts: [{ path: 'artifacts/exact-commit-provenance/unique.json', bytes: Buffer.from('one') }],
          detail: 'ok'
        }),
        'product-evidence-surface-separation': () => ({
          status: 'pass' as const,
          positiveControl: passControl,
          artifacts: [{ path: 'artifacts/product-evidence-surface-separation/unique.json', bytes: Buffer.from('two') }],
          detail: 'ok'
        })
      },
      probeSubset: ['exact-commit-provenance', 'product-evidence-surface-separation']
    });
    expect(results.every((result) => result.status === 'pass')).toBe(true);
  });
});
