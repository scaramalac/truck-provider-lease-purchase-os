// Integrated exact-commit validation — host-surface probe executors.
//
// Machine-verifiable probes that execute without a database. Executors follow
// the non-vacuous self-probe pattern: detection logic is a pure function over
// tree/input state; the positive control runs it over real candidate evidence,
// the negative control runs the SAME function over synthetically corrupted
// input and must observe the refusal — proving the detector fires when the
// protected shape is removed rather than passing vacuously.
//
// Surface doctrine (CTO 88d16ce): these executors are host-safe static/file
// evidence only. DB-backed cross-domain invariants remain cloud-surface
// executors and emit inconclusive here.
//
// Synthetic certification machinery only; no production authorization.

import type { ProbeExecutor, ProbeExecutorContext, ProbeExecutorResult } from './integrated-validation-collector';
import { sha256Hex } from './integrated-validation-collector';

// Injectable git evidence access — the CLI wires the real checkout, tests wire
// deterministic fakes. Executors never shell out implicitly.
export interface ExecutorGitRunner {
  lsTreePaths(): string[];
  revParseHead(): string;
  revParseTreeHash(): string;
  statusPorcelainEmpty(): boolean;
}

function artifactJson(path: string, payload: unknown): { path: string; bytes: Buffer } {
  const bytes = Buffer.from(JSON.stringify(payload, null, 2));
  return { path, bytes };
}

function witnessRef(path: string, bytes: Buffer): { path: string; sha256: string; byteLength: number } {
  return { path, sha256: sha256Hex(bytes), byteLength: bytes.byteLength };
}

// ---------------------------------------------------------------------------
// exact-commit-provenance
// ---------------------------------------------------------------------------

export function createExactCommitProvenanceExecutor(git: ExecutorGitRunner): ProbeExecutor {
  return (context: ProbeExecutorContext): ProbeExecutorResult => {
    const headSha = git.revParseHead();
    const treeHash = git.revParseTreeHash();
    const worktreeClean = git.statusPorcelainEmpty();
    const consistent = headSha === context.candidateSha && treeHash === context.candidateTreeHash && worktreeClean;
    const evidence = artifactJson(`artifacts/exact-commit-provenance/provenance-evidence.json`, {
      schema: 'exact-commit-provenance-evidence/v1',
      independentlyDerivedHeadSha: headSha,
      independentlyDerivedTreeHash: treeHash,
      contextCandidateSha: context.candidateSha,
      contextCandidateTreeHash: context.candidateTreeHash,
      headMatchesCandidate: headSha === context.candidateSha,
      treeMatchesCandidate: treeHash === context.candidateTreeHash,
      worktreeClean,
      consistent
    });
    return {
      status: consistent ? 'pass' : 'fail',
      positiveControl: {
        status: consistent ? 'pass' : 'fail',
        witnessArtifactRef: witnessRef(evidence.path, evidence.bytes),
        detail: consistent
          ? 'independent re-derivation of HEAD/tree/cleanliness exactly matches the externally designated candidate'
          : 'independent re-derivation disagrees with the externally designated candidate — semantic drift or binding forgery'
      },
      artifacts: [evidence],
      detail: consistent ? 'exact-commit provenance verified by independent re-derivation' : 'exact-commit provenance mismatch'
    };
  };
}

// ---------------------------------------------------------------------------
// product-evidence-surface-separation
// ---------------------------------------------------------------------------

export interface SurfaceSeparationDetection {
  laneEvidencePaths: string[];
  totalPaths: number;
}

// Pure detector — the same function serves positive and negative control.
export function detectLaneEvidenceSurface(paths: string[]): SurfaceSeparationDetection {
  return {
    laneEvidencePaths: paths.filter((candidate) => candidate === 'lane-evidence' || candidate.startsWith('lane-evidence/')),
    totalPaths: paths.length
  };
}

export function createProductEvidenceSurfaceSeparationExecutor(git: ExecutorGitRunner): ProbeExecutor {
  return (context: ProbeExecutorContext): ProbeExecutorResult => {
    const realPaths = git.lsTreePaths();
    const detection = detectLaneEvidenceSurface(realPaths);
    const separated = detection.laneEvidencePaths.length === 0;

    // Negative-control non-vacuity self-probe: the same detector must fire on
    // a corrupted listing. (Registry does not require a full negative-control
    // pack for this probe; the detector-fires witness is still recorded.)
    const corruptedDetection = detectLaneEvidenceSurface([...realPaths, 'lane-evidence/synthetic-injected/evidence.md']);
    const detectorFires = corruptedDetection.laneEvidencePaths.length > 0;

    const evidence = artifactJson(`artifacts/product-evidence-surface-separation/surface-evidence.json`, {
      schema: 'product-evidence-surface-separation-evidence/v1',
      candidateSha: context.candidateSha,
      totalTreePaths: detection.totalPaths,
      laneEvidencePathCount: detection.laneEvidencePaths.length,
      laneEvidenceSample: detection.laneEvidencePaths.slice(0, 10),
      separated,
      detectorNegativeControlFires: detectorFires,
      acceptanceArtifactInput: 'not-implemented — nonzero count is reported as fail until CTO/owner acceptance input exists'
    });
    // Honest semantics: nonzero lane-evidence content without a machine-recorded
    // CTO/owner acceptance artifact is a FAILING product state for this probe —
    // exactly what the matrix positive control demands. On integration-surface
    // development checkouts this probe fails honestly; at the converged product
    // candidate it must pass.
    const status = separated ? 'pass' : 'fail';
    return {
      status,
      positiveControl: {
        status: detectorFires ? 'pass' : 'fail',
        witnessArtifactRef: witnessRef(evidence.path, evidence.bytes),
        detail: detectorFires
          ? 'detector fires on synthetically injected lane-evidence path — non-vacuous'
          : 'detector failed to fire on synthetic injection — vacuity defect'
      },
      artifacts: [evidence],
      detail: separated
        ? 'candidate tree carries zero lane-evidence paths — surface separation satisfied'
        : `candidate tree carries ${detection.laneEvidencePaths.length} lane-evidence paths with no machine-recorded acceptance — separation unsatisfied`
    };
  };
}

// ---------------------------------------------------------------------------
// uat-harness-machine-input-presence
// ---------------------------------------------------------------------------

export const CANONICAL_UAT_HARNESS_INPUTS: readonly string[] = Object.freeze([
  'lane-evidence/atlas/uat-execution/harness/exec-chain-fresh.mjs',
  'lane-evidence/atlas/uat-execution/harness/exec-g12-v2.mjs',
  'lane-evidence/atlas/uat-execution/harness/exec-eg-all-v2.mjs',
  'lane-evidence/atlas/uat-execution/harness/exec-g00-g03.mjs',
  'lane-evidence/atlas/uat-execution/harness/exec-eg-contractor-probes.mjs',
  'lane-evidence/atlas/uat-execution/harness/exec-g11.mjs',
  'lane-evidence/atlas/uat-execution/harness/exec-g14-v2.mjs',
  'lane-evidence/atlas/uat-execution/harness/emit-evidence.mjs',
  'lane-evidence/atlas/uat-execution/harness/emit-eg-evidence.py',
  'lane-evidence/atlas/uat-execution/harness/harness2.mjs'
] as const);

export interface HarnessPresenceDetection {
  missingInputs: string[];
  presentInputs: string[];
}

// Pure detector — the same function serves positive and negative control.
export function detectHarnessInputs(paths: string[]): HarnessPresenceDetection {
  const pathSet = new Set(paths);
  const missingInputs = CANONICAL_UAT_HARNESS_INPUTS.filter((input) => !pathSet.has(input));
  const presentInputs = CANONICAL_UAT_HARNESS_INPUTS.filter((input) => pathSet.has(input));
  return { missingInputs, presentInputs };
}

export function createUatHarnessMachineInputPresenceExecutor(git: ExecutorGitRunner): ProbeExecutor {
  return (context: ProbeExecutorContext): ProbeExecutorResult => {
    const realPaths = git.lsTreePaths();
    const detection = detectHarnessInputs(realPaths);
    const allPresent = detection.missingInputs.length === 0;

    // Negative control: same detector over corrupted listing missing one
    // canonical input — must observe the refusal reason code.
    const firstCanonicalInput = CANONICAL_UAT_HARNESS_INPUTS[0];
    if (!firstCanonicalInput) throw new Error('canonical harness input registry empty');
    const corruptedPaths = realPaths.filter((candidate) => candidate !== firstCanonicalInput);
    const corruptedDetection = detectHarnessInputs(corruptedPaths);
    const negativeObserved = corruptedDetection.missingInputs.includes(firstCanonicalInput);

    const positiveEvidence = artifactJson(`artifacts/uat-harness-machine-input-presence/presence-evidence.json`, {
      schema: 'uat-harness-machine-input-presence-evidence/v1',
      candidateSha: context.candidateSha,
      canonicalInputCount: CANONICAL_UAT_HARNESS_INPUTS.length,
      presentCount: detection.presentInputs.length,
      missingInputs: detection.missingInputs,
      allPresent
    });
    const negativeEvidence = artifactJson(`artifacts/uat-harness-machine-input-presence/negative-control-witness.json`, {
      schema: 'uat-harness-negative-control-witness/v1',
      corruptedInputDescription: `canonical listing with ${firstCanonicalInput} removed`,
      observedReasonCode: negativeObserved ? 'canonical_input_missing' : 'detector_failed_vacuity_defect',
      refusalObserved: negativeObserved
    });

    const status = allPresent && negativeObserved ? 'pass' : 'fail';
    return {
      status,
      positiveControl: {
        status: allPresent ? 'pass' : 'fail',
        witnessArtifactRef: witnessRef(positiveEvidence.path, positiveEvidence.bytes),
        detail: allPresent
          ? `all ${CANONICAL_UAT_HARNESS_INPUTS.length} canonical harness inputs present in candidate tree`
          : `canonical harness inputs missing: ${detection.missingInputs.join(', ')}`
      },
      negativeControl: {
        status: negativeObserved ? 'pass' : 'fail',
        detail: negativeObserved
          ? 'detector observed canonical_input_missing on corrupted listing — refusal non-vacuous'
          : 'detector failed to observe missing canonical input — vacuity defect'
      },
      nonVacuity: {
        controlPairingId: 'uat-harness-machine-input-presence-pair-1',
        preStateEvidence: {
          treePathCount: realPaths.length,
          presentCanonicalCount: detection.presentInputs.length,
          stateHash: sha256Hex(Buffer.from(realPaths.join('\n')))
        },
        positiveControlWitness: positiveEvidence.path,
        observedReasonCode: negativeObserved ? 'canonical_input_missing' : 'detector_failed_vacuity_defect',
        reasonCodeAllowlisted: negativeObserved,
        postStateEvidence: {
          treePathCount: realPaths.length,
          presentCanonicalCount: detection.presentInputs.length,
          stateHash: sha256Hex(Buffer.from(realPaths.join('\n')))
        },
        isolationSemantics: 'in-memory synthetic corrupted listing — no destructive fixture, no filesystem mutation',
        artifactRefs: [positiveEvidence.path, negativeEvidence.path]
      },
      artifacts: [positiveEvidence, negativeEvidence],
      detail: allPresent ? 'canonical harness inputs present and detector non-vacuous' : 'canonical harness inputs missing'
    };
  };
}

// Host-surface executor factory — the CLI wires the real git runner.
export function createHostSurfaceExecutors(git: ExecutorGitRunner): Record<string, ProbeExecutor> {
  return {
    'exact-commit-provenance': createExactCommitProvenanceExecutor(git),
    'product-evidence-surface-separation': createProductEvidenceSurfaceSeparationExecutor(git),
    'uat-harness-machine-input-presence': createUatHarnessMachineInputPresenceExecutor(git)
  };
}
