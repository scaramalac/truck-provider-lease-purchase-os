// Integrated exact-commit validation — collector core.
//
// Executes the canonical probe inventory at the exact externally designated
// candidate and assembles the pack artifact consumed by
// lib/integrated-validation-gate.ts. Doctrine:
//
// - exactCandidateOnly: the collector refuses to emit a pack unless the
//   checkout is exactly the externally designated candidate SHA, the worktree
//   is clean, and the authority designation artifact designates the same SHA.
// - hostTimeoutRule: executors that cannot run on this surface (DB-backed,
//   cloud-only) MUST emit status 'inconclusive' with an explicit reason —
//   never pass, never fail. Unexecuted evidence is non-evidence and the
//   evaluator fails closed on it.
// - markdownIsNotEvidence: every probe result carries hash-bound artifact
//   files; prose without artifacts is nothing.
// - no skip-if-missing fail-open: matrix input and authority designation are
//   required inputs, hashed into the pack evidence.
//
// Synthetic development/certification machinery only; nothing here authorizes
// production use.

import { createHash } from 'node:crypto';
import {
  INTEGRATED_PROBES,
  INTEGRATED_VALIDATION_CERTIFIES,
  INTEGRATED_VALIDATION_DOES_NOT_CERTIFY,
  type IntegratedProbeDefinition
} from './integrated-validation-manifest';
import { isBundleContainedArtifactPath } from './integrated-validation-gate';

export const COLLECTOR_VERSION = 'integrated-validation-collector/0.2.0' as const;

export interface CollectorGitEvidence {
  headSha: string;
  headTreeHash: string;
  refIdentity: string;
  worktreeDirty: boolean;
  shallowHistory: boolean;
  fetchProvenance: string;
  mergeParentAncestryAttestation?: string;
}

export interface CollectorAuthorityInput {
  path: string;
  sha256: string;
  byteLength: number;
  designatedSha: string | null;
  authority: string | null;
  raw: unknown;
}

export interface CollectorMatrixInput {
  path: string;
  sha256: string;
  byteLength: number;
  probeCount: number | null;
  raw: unknown;
}

export interface ProbeArtifactFile {
  path: string;
  bytes: Buffer;
}

export interface ProbeExecutorContext {
  candidateSha: string;
  candidateTreeHash: string;
  executionSurface: 'host' | 'cloud';
  startedAt: string;
}

export interface ProbeExecutorResult {
  status: 'pass' | 'fail' | 'inconclusive';
  inconclusiveReason?: string;
  positiveControl: { status: 'pass' | 'fail'; witnessArtifactRef: { path: string; sha256: string; byteLength: number }; detail: string };
  negativeControl?: { status: 'pass' | 'fail'; detail: string };
  nonVacuity?: Record<string, unknown>;
  artifacts: ProbeArtifactFile[];
  detail: string;
}

export type ProbeExecutor = (context: ProbeExecutorContext) => Promise<ProbeExecutorResult> | ProbeExecutorResult;

// Executor registry — probes without executors are NOT skipped; they emit
// explicit inconclusive (executor-not-implemented) so certification fails
// closed until coverage exists. Coverage inflation by omission is impossible.
export const PROBE_EXECUTORS: Partial<Record<string, ProbeExecutor>> = {};

export function sha256Hex(bytes: Buffer | string): string {
  return createHash('sha256').update(bytes).digest('hex');
}

export interface CollectorBindingResult {
  ok: boolean;
  failures: string[];
}

// Exact-commit binding verification — fail-closed. Any disagreement between
// the external designation, the authority artifact, and the actual checkout
// refuses pack emission entirely (exit before probe execution).
export function verifyCollectorBinding(input: {
  expectedCandidateSha: string;
  gitEvidence: CollectorGitEvidence;
  authority: CollectorAuthorityInput;
  matrix: CollectorMatrixInput;
  expectedAuthoritySha256: string;
  expectedMatrixSha256: string;
}): CollectorBindingResult {
  const failures: string[] = [];
  if (!/^[0-9a-f]{40}$/.test(input.expectedCandidateSha)) {
    failures.push('expected candidate SHA is not a 40-hex commit SHA');
  }
  // Authority/matrix LEGITIMACY: hash-binding alone proves byte integrity, not
  // provenance. The externally supplied expected hashes are the trust pin —
  // the certification runner takes them from CTO-canonized pin-designation
  // evidence. A self-attested or substituted authority/matrix cannot match.
  if (!/^[0-9a-f]{64}$/.test(input.expectedAuthoritySha256)) {
    failures.push('expected authority sha256 missing or invalid — authority legitimacy pin absent');
  } else if (input.authority.sha256 !== input.expectedAuthoritySha256) {
    failures.push('authority artifact hash does not match the externally pinned trust hash — legitimacy unproven');
  }
  if (!/^[0-9a-f]{64}$/.test(input.expectedMatrixSha256)) {
    failures.push('expected matrix sha256 missing or invalid — matrix legitimacy pin absent');
  } else if (input.matrix.sha256 !== input.expectedMatrixSha256) {
    failures.push('matrix input hash does not match the externally pinned trust hash — semantic matrix drift control');
  }
  if (input.gitEvidence.headSha !== input.expectedCandidateSha) {
    failures.push(`checkout HEAD ${input.gitEvidence.headSha} is not the designated candidate ${input.expectedCandidateSha}`);
  }
  if (!/^[0-9a-f]{40}$/.test(input.gitEvidence.headTreeHash)) {
    failures.push('git tree hash missing or invalid — independent tree-hash computation evidence absent');
  }
  if (input.gitEvidence.worktreeDirty) {
    failures.push('worktree is dirty — exact-commit evidence impossible');
  }
  // IVC-R3: shallow history is non-evidence for certification — ancestry is
  // always material for a merge-train integrated candidate. Fail closed.
  if (input.gitEvidence.shallowHistory) {
    failures.push('checkout is shallow — ancestry evidence material to certification is absent; shallow history is non-evidence');
  }
  if (input.authority.designatedSha !== input.expectedCandidateSha) {
    failures.push(
      `authority designation artifact does not designate the expected candidate (found: ${input.authority.designatedSha ?? 'none'})`
    );
  }
  if (!input.authority.authority) {
    failures.push('authority designation artifact lacks authority identity');
  }
  if (input.matrix.probeCount !== INTEGRATED_PROBES.length) {
    failures.push(
      `matrix input probe count ${input.matrix.probeCount ?? 'unknown'} does not match registry canon ${INTEGRATED_PROBES.length}`
    );
  }
  return { ok: failures.length === 0, failures };
}

// Registry/matrix drift reconciliation, inline and fail-closed — the collector
// cannot emit a certification input against a registry that has drifted from
// the hash-bound matrix input.
export function reconcileRegistryMatrix(matrixRaw: unknown): string[] {
  const findings: string[] = [];
  if (typeof matrixRaw !== 'object' || matrixRaw === null || !Array.isArray((matrixRaw as { probes?: unknown }).probes)) {
    return ['matrix input is not an object with a probes array'];
  }
  const probes = (matrixRaw as { probes: { id?: unknown; class?: unknown; artifactKey?: unknown; required?: unknown }[] }).probes;
  const matrixById = new Map(probes.map((probe) => [probe.id, probe]));
  const registryIds = new Set(INTEGRATED_PROBES.map((probe) => probe.id));
  for (const probe of probes) {
    const registered = INTEGRATED_PROBES.find((candidate) => candidate.id === probe.id);
    if (!registered) {
      findings.push(`matrix probe missing from registry: ${String(probe.id)}`);
      continue;
    }
    if (registered.class !== probe.class) findings.push(`class drift for ${String(probe.id)}`);
    // artifactKey omission is drift, not absence-of-evidence: a matrix entry
    // missing canonical fields is a weakened matrix and fails closed.
    if (probe.artifactKey === undefined) {
      findings.push(`artifactKey omitted in matrix for ${String(probe.id)} — weakened matrix input`);
    } else if (registered.artifactKey !== probe.artifactKey) {
      findings.push(`artifactKey drift for ${String(probe.id)}`);
    }
    const matrixProbe = probe as { positiveControl?: unknown; negativeControl?: unknown };
    if (typeof matrixProbe.positiveControl !== 'string' || matrixProbe.positiveControl.trim().length === 0) {
      findings.push(`positiveControl missing/vacuous in matrix for ${String(probe.id)} — weakened matrix input`);
    }
    if (typeof matrixProbe.negativeControl !== 'string' || matrixProbe.negativeControl.trim().length === 0) {
      findings.push(`negativeControl missing/vacuous in matrix for ${String(probe.id)} — weakened matrix input`);
    }
    if (probe.required !== true) findings.push(`matrix probe not required: ${String(probe.id)}`);
  }
  for (const id of registryIds) {
    if (!matrixById.has(id)) findings.push(`registry probe missing from matrix: ${id}`);
  }
  return findings;
}

function inconclusiveResult(probe: IntegratedProbeDefinition, reason: string, context: ProbeExecutorContext): ProbeExecutorResult {
  const witnessBytes = Buffer.from(
    JSON.stringify(
      {
        schema: 'integrated-validation-inconclusive-witness/v1',
        probeId: probe.id,
        reason,
        candidateSha: context.candidateSha,
        executionSurface: context.executionSurface,
        recordedAt: context.startedAt
      },
      null,
      2
    )
  );
  const witnessPath = `artifacts/${probe.id}/inconclusive-witness.json`;
  return {
    status: 'inconclusive',
    inconclusiveReason: reason,
    positiveControl: {
      status: 'fail',
      witnessArtifactRef: { path: witnessPath, sha256: sha256Hex(witnessBytes), byteLength: witnessBytes.byteLength },
      detail: `probe not executed: ${reason}`
    },
    artifacts: [{ path: witnessPath, bytes: witnessBytes }],
    detail: `inconclusive — ${reason}`
  };
}

export interface AssembledProbeResult {
  schema: 'integrated-validation-probe/v1';
  probeId: string;
  candidateSha: string;
  candidateTreeHash: string;
  status: 'pass' | 'fail' | 'inconclusive';
  positiveControl: unknown;
  negativeControl?: unknown;
  nonVacuity?: unknown;
  artifactRefs: { path: string; sha256: string; byteLength: number; contentType: string }[];
  startedAt: string;
  finishedAt: string;
  detail: string;
}

export async function executeProbeInventory(input: {
  context: ProbeExecutorContext;
  executors?: Partial<Record<string, ProbeExecutor>>;
  probeSubset?: string[];
}): Promise<{ results: AssembledProbeResult[]; artifactFiles: ProbeArtifactFile[] }> {
  const executors = input.executors ?? PROBE_EXECUTORS;
  const results: AssembledProbeResult[] = [];
  const artifactFiles: ProbeArtifactFile[] = [];
  // IVC-R9: artifact ownership is tracked across the entire batch so duplicate
  // artifact identity is detected before any byte can be written — silent
  // overwrite would destroy artifact identity downstream.
  const artifactOwners = new Map<string, string[]>();
  const probeArtifacts = new Map<string, ProbeArtifactFile[]>();

  for (const probe of INTEGRATED_PROBES) {
    if (input.probeSubset && !input.probeSubset.includes(probe.id)) continue;
    const startedAt = new Date().toISOString();
    const executor = executors[probe.id];
    let executed: ProbeExecutorResult;
    if (!executor) {
      executed = inconclusiveResult(probe, 'executor-not-implemented', input.context);
    } else {
      try {
        executed = await executor(input.context);
      } catch (error) {
        // Executor crash is inconclusive execution, never a product failure —
        // hostTimeoutRule: infrastructure failure is non-evidence.
        executed = inconclusiveResult(
          probe,
          `executor-error: ${error instanceof Error ? error.message.slice(0, 200) : 'unknown'}`,
          input.context
        );
      }
    }
    const finishedAt = new Date().toISOString();
    // IVC-R5: containment is enforced BEFORE any byte can be written. An
    // executor emitting escaping/colliding artifact paths is a machinery
    // integrity violation — the probe degrades to inconclusive and the
    // offending bytes are dropped entirely, never reaching the bundle.
    const RESERVED_PREFIXES = ['artifacts/_inputs/', 'artifacts/_reserved/'];
    const offending = executed.artifacts.find(
      (artifact) =>
        !isBundleContainedArtifactPath(artifact.path) ||
        RESERVED_PREFIXES.some((prefix) => artifact.path.startsWith(prefix)) ||
        artifact.path === 'integrated-validation-pack.json'
    );
    if (offending) {
      executed = inconclusiveResult(
        probe,
        `executor-integrity-violation: artifact path escapes bundle containment or collides with reserved path: ${offending.path}`,
        input.context
      );
    }
    artifactFiles.push(...executed.artifacts);
    probeArtifacts.set(probe.id, executed.artifacts);
    for (const artifact of executed.artifacts) {
      const owners = artifactOwners.get(artifact.path) ?? [];
      owners.push(probe.id);
      artifactOwners.set(artifact.path, owners);
    }
    results.push({
      schema: 'integrated-validation-probe/v1',
      probeId: probe.id,
      candidateSha: input.context.candidateSha,
      candidateTreeHash: input.context.candidateTreeHash,
      status: executed.status,
      positiveControl: executed.positiveControl,
      ...(executed.negativeControl ? { negativeControl: executed.negativeControl } : {}),
      ...(executed.nonVacuity ? { nonVacuity: executed.nonVacuity } : {}),
      artifactRefs: executed.artifacts.map((artifact) => ({
        path: artifact.path,
        sha256: sha256Hex(artifact.bytes),
        byteLength: artifact.bytes.byteLength,
        contentType: 'application/json'
      })),
      startedAt,
      finishedAt,
      detail: executed.detail
    });
  }

  // IVC-R9: batch-wide artifact-path uniqueness is enforced before any write.
  // A path emitted by more than one probe (or twice by the same probe) is a
  // machinery integrity violation: every affected probe degrades to
  // inconclusive and ALL of its emitted artifacts are dropped, so no colliding
  // payload ever reaches the bundle or silently overwrites a sibling.
  const collidedPaths = new Set<string>();
  for (const [artifactPath, owners] of artifactOwners) {
    if (owners.length > 1) collidedPaths.add(artifactPath);
  }
  if (collidedPaths.size > 0) {
    const affectedProbeIds = new Set<string>();
    for (const artifactPath of collidedPaths) {
      for (const owner of artifactOwners.get(artifactPath) ?? []) affectedProbeIds.add(owner);
    }
    const collisionDetail = [...collidedPaths].sort().join(', ');
    for (let index = 0; index < results.length; index += 1) {
      const result = results[index];
      if (!result || !affectedProbeIds.has(result.probeId)) continue;
      const probe = INTEGRATED_PROBES.find((candidate) => candidate.id === result.probeId);
      if (!probe) continue;
      const degraded = inconclusiveResult(
        probe,
        `executor-integrity-violation: duplicate artifact identity across batch — path(s) emitted by multiple probes: ${collisionDetail}`,
        input.context
      );
      results[index] = {
        schema: 'integrated-validation-probe/v1',
        probeId: result.probeId,
        candidateSha: input.context.candidateSha,
        candidateTreeHash: input.context.candidateTreeHash,
        status: degraded.status,
        positiveControl: degraded.positiveControl,
        artifactRefs: degraded.artifacts.map((artifact) => ({
          path: artifact.path,
          sha256: sha256Hex(artifact.bytes),
          byteLength: artifact.bytes.byteLength,
          contentType: 'application/json'
        })),
        startedAt: result.startedAt,
        finishedAt: result.finishedAt,
        detail: degraded.detail
      };
      // Drop the probe's original artifacts entirely; substitute the degraded
      // witness so the bundle carries exactly what the pack references.
      const originalArtifacts = probeArtifacts.get(result.probeId) ?? [];
      for (const artifact of originalArtifacts) {
        const fileIndex = artifactFiles.findIndex((file) => file.path === artifact.path && file.bytes.equals(artifact.bytes));
        if (fileIndex >= 0) artifactFiles.splice(fileIndex, 1);
      }
      artifactFiles.push(...degraded.artifacts);
    }
  }
  return { results, artifactFiles };
}

export function assemblePack(input: {
  candidateSha: string;
  candidateTreeHash: string;
  probeResults: AssembledProbeResult[];
  gitEvidence: CollectorGitEvidence;
  authority: CollectorAuthorityInput;
  matrix: CollectorMatrixInput;
  executionSurface: 'host' | 'cloud';
  commandInventory: string[];
  startedAt: string;
  machineryDefectDispositions: unknown[];
  environmentFingerprint: string;
}): Record<string, unknown> {
  return {
    schema: 'integrated-validation-pack/v1',
    candidateSha: input.candidateSha,
    candidateTreeHash: input.candidateTreeHash,
    generatedAt: new Date().toISOString(),
    provenance: {
      generatorVersion: COLLECTOR_VERSION,
      collectorVersion: COLLECTOR_VERSION,
      executionEnvironment: input.environmentFingerprint,
      startedAt: input.startedAt,
      finishedAt: new Date().toISOString(),
      commandInventory: input.commandInventory,
      executionSurface: input.executionSurface,
      externalCandidateInput: {
        candidateSha: input.candidateSha,
        candidateTreeHash: input.candidateTreeHash
      },
      checkoutState: {
        refIdentity: input.gitEvidence.refIdentity,
        worktreeDirty: input.gitEvidence.worktreeDirty,
        shallowHistory: input.gitEvidence.shallowHistory,
        fetchProvenance: input.gitEvidence.fetchProvenance,
        ...(input.gitEvidence.mergeParentAncestryAttestation
          ? { mergeParentAncestryAttestation: input.gitEvidence.mergeParentAncestryAttestation }
          : {})
      },
      authorityDesignation: {
        path: input.authority.path,
        sha256: input.authority.sha256,
        byteLength: input.authority.byteLength,
        authority: input.authority.authority,
        designatedSha: input.authority.designatedSha
      },
      matrixInput: {
        path: input.matrix.path,
        sha256: input.matrix.sha256,
        byteLength: input.matrix.byteLength,
        probeCount: input.matrix.probeCount
      }
    },
    nonGoals: {
      certifies: INTEGRATED_VALIDATION_CERTIFIES,
      doesNotCertify: [...INTEGRATED_VALIDATION_DOES_NOT_CERTIFY]
    },
    machineryDefectDispositions: input.machineryDefectDispositions,
    probeResults: input.probeResults,
    waivers: []
  };
}
