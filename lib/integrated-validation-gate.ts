// Integrated exact-commit validation — pack evaluator.
//
// Independently evaluates an integrated-validation pack artifact against the
// canonical probe registry (lib/integrated-validation-manifest.ts). Fail-closed
// on absent, invalid, incomplete, vacuous, stale, wrong-SHA, or
// artifact-hash-mismatched evidence. The evaluator recomputes the verdict
// itself; any verdict field inside the pack is informational only.
//
// Threat model (noe, 2026-12-17): semantic rebase drift is first-class —
// green intermediate merge-train validation is never sufficient, and this
// evaluator exists to prove the exact integrated candidate end-to-end.
//
// Check families:
//   IV-SCHEMA      structural validity of pack/probe/waiver records
//   IV-IDENTITY    exact candidate SHA + git tree hash binding consistency
//   IV-COMPLETENESS probe inventory reconciliation (passed+failed+waived == required)
//   IV-CONTROLS    positive/negative control presence, status, and pairing
//   IV-NONVACUITY  non-vacuity evidence pack for negative controls
//   IV-ARTIFACTS   artifact reference validity + independent hash recomputation
//   IV-WAIVERS     machine-checkable waiver scope/expiry/owner/applicability
//   IV-NONGOALS    non-goals statement exactness (green scope containment)
//   IV-PROVENANCE  execution provenance fields
//   IV-KNOWNDEFECTS known certification-machinery defect dispositions

import {
  INTEGRATED_PROBES,
  INTEGRATED_PROBE_IDS,
  INTEGRATED_VALIDATION_PACK_SCHEMA,
  INTEGRATED_VALIDATION_CERTIFIES,
  INTEGRATED_VALIDATION_DOES_NOT_CERTIFY,
  NEGATIVE_NONVACUITY_REQUIRED_FIELDS,
  KNOWN_MACHINERY_DEFECTS
} from './integrated-validation-manifest';

export type IntegratedGateSeverity = 'fail' | 'warn';

export interface IntegratedGateFinding {
  checkId: string;
  severity: IntegratedGateSeverity;
  message: string;
  context?: Record<string, unknown>;
}

export interface IntegratedArtifactHashProbeResult {
  path: string;
  sha256: string | null;
  byteLength: number | null;
}

// Injected by the caller so the evaluator stays pure and testable. MUST be a
// real recomputation over artifact bytes in production use — returning echoed
// values would defeat the control (same defect class as RT-G24V-01).
export type IntegratedArtifactHashProbe = (
  artifactRefPath: string
) => IntegratedArtifactHashProbeResult | null;

export interface IntegratedGateEvaluation {
  verdict: 'pass' | 'conditional' | 'fail';
  findings: IntegratedGateFinding[];
  probeSummary: {
    requiredCount: number;
    presentCount: number;
    passedCount: number;
    failedCount: number;
    lawfullyWaivedCount: number;
    missingProbeIds: string[];
    unknownProbeIds: string[];
  };
  evaluatedAt: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isHex(value: unknown, length: number): boolean {
  return typeof value === 'string' && new RegExp(`^[0-9a-f]{${length}}$`).test(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isRfc3339(value: unknown): value is string {
  return typeof value === 'string' && !Number.isNaN(Date.parse(value));
}

interface EvalState {
  findings: IntegratedGateFinding[];
}

function addFinding(
  state: EvalState,
  checkId: string,
  severity: IntegratedGateSeverity,
  message: string,
  context?: Record<string, unknown>
): void {
  state.findings.push({ checkId, severity, message, ...(context ? { context } : {}) });
}

// Canonical bundle containment rule: `artifacts/` prefix, forward slashes,
// no traversal, no absolute/drive/UNC forms, no empty or dot segments.
export function isBundleContainedArtifactPath(candidate: string): boolean {
  if (typeof candidate !== 'string' || candidate.length === 0) return false;
  if (candidate.includes('\\')) return false;
  if (candidate.startsWith('/') || /^[A-Za-z]:/.test(candidate) || candidate.startsWith('//')) return false;
  const segments = candidate.split('/');
  if (segments.some((segment) => segment === '' || segment === '.' || segment === '..')) return false;
  return segments[0] === 'artifacts' && segments.length >= 2;
}

interface ProbeControlShape {
  status: unknown;
  witnessArtifactRef?: unknown;
  detail?: unknown;
}

function validateControlShape(
  state: EvalState,
  probeId: string,
  controlKind: 'positiveControl' | 'negativeControl',
  control: unknown
): control is ProbeControlShape {
  if (!isRecord(control)) {
    addFinding(state, 'IV-SCHEMA', 'fail', `probe ${probeId} ${controlKind} is not an object`, { probeId, controlKind });
    return false;
  }
  if (control.status !== 'pass' && control.status !== 'fail') {
    addFinding(state, 'IV-CONTROLS', 'fail', `probe ${probeId} ${controlKind} has invalid status`, {
      probeId,
      controlKind,
      status: control.status
    });
    return false;
  }
  return true;
}

export function evaluateIntegratedValidationPack(input: {
  packRaw: unknown;
  artifactHashProbe: IntegratedArtifactHashProbe;
  expectedCandidateSha: string;
  expectedCandidateTreeHash: string;
  validatedAt?: string;
}): IntegratedGateEvaluation {
  const state: EvalState = { findings: [] };
  const validatedAt = input.validatedAt ?? new Date().toISOString();

  const summary = {
    requiredCount: INTEGRATED_PROBES.length,
    presentCount: 0,
    passedCount: 0,
    failedCount: 0,
    lawfullyWaivedCount: 0,
    missingProbeIds: [] as string[],
    unknownProbeIds: [] as string[]
  };

  // --- IV-SCHEMA: pack envelope ---
  if (!isRecord(input.packRaw)) {
    addFinding(state, 'IV-SCHEMA', 'fail', 'pack artifact is not an object');
    return finish(state, summary, validatedAt);
  }
  const pack = input.packRaw;

  if (pack.schema !== INTEGRATED_VALIDATION_PACK_SCHEMA) {
    addFinding(state, 'IV-SCHEMA', 'fail', 'pack schema mismatch', { schema: pack.schema });
  }

  // --- IV-IDENTITY: candidate binding ---
  const candidateSha = pack.candidateSha;
  if (!isHex(candidateSha, 40)) {
    addFinding(state, 'IV-IDENTITY', 'fail', 'pack candidateSha missing or not a 40-hex commit SHA', { candidateSha });
  }
  const candidateTreeHash = pack.candidateTreeHash;
  if (!isHex(candidateTreeHash, 40)) {
    addFinding(state, 'IV-IDENTITY', 'fail', 'pack candidateTreeHash missing or not the exact git tree hash (40-hex)', {
      candidateTreeHash
    });
  }
  if (!isHex(input.expectedCandidateSha, 40)) {
    addFinding(state, 'IV-IDENTITY', 'fail', 'external expected candidate SHA missing or not a 40-hex commit SHA');
  } else if (isHex(candidateSha, 40) && candidateSha !== input.expectedCandidateSha) {
    addFinding(state, 'IV-IDENTITY', 'fail', 'pack candidateSha differs from externally supplied expected candidate SHA', {
      packCandidateSha: candidateSha,
      expectedCandidateSha: input.expectedCandidateSha
    });
  }
  if (!isHex(input.expectedCandidateTreeHash, 40)) {
    addFinding(state, 'IV-IDENTITY', 'fail', 'external expected candidate tree hash missing or not a 40-hex git tree hash');
  } else if (isHex(candidateTreeHash, 40) && candidateTreeHash !== input.expectedCandidateTreeHash) {
    addFinding(state, 'IV-IDENTITY', 'fail', 'pack candidateTreeHash differs from externally supplied expected candidate tree hash', {
      packCandidateTreeHash: candidateTreeHash,
      expectedCandidateTreeHash: input.expectedCandidateTreeHash
    });
  }

  // --- IV-PROVENANCE: execution provenance fields ---
  const provenance = isRecord(pack.provenance) ? pack.provenance : null;
  if (!provenance) {
    addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance block missing');
  } else {
    for (const field of ['generatorVersion', 'collectorVersion', 'executionEnvironment', 'startedAt', 'finishedAt'] as const) {
      if (!isNonEmptyString(provenance[field])) {
        addFinding(state, 'IV-PROVENANCE', 'fail', `pack provenance.${field} missing or empty`, { field });
      }
    }
    if (!Array.isArray(provenance.commandInventory) || provenance.commandInventory.length === 0) {
      addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.commandInventory missing or empty');
    }
    // IVC-R2: authority designation and matrix input provenance are REQUIRED
    // and evaluator-enforced — a forged pack omitting them fails closed.
    const authorityProv = isRecord(provenance.authorityDesignation) ? provenance.authorityDesignation : null;
    if (!authorityProv) {
      addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.authorityDesignation missing — authority input not evaluator-enforced');
    } else {
      if (!isNonEmptyString(authorityProv.path) || !isHex(authorityProv.sha256, 64) || typeof authorityProv.byteLength !== 'number') {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.authorityDesignation malformed (requires path + 64-hex sha256 + byteLength)');
      }
      if (!isNonEmptyString(authorityProv.authority)) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.authorityDesignation lacks authority identity');
      }
      if (!isNonEmptyString(authorityProv.designatedSha) || authorityProv.designatedSha !== candidateSha) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.authorityDesignation does not designate the pack candidate SHA', {
          designatedSha: authorityProv.designatedSha
        });
      }
      // Independent recomputation of the authority artifact bytes — the hash
      // must verify against real input bytes, not pack-recorded prose.
      if (isNonEmptyString(authorityProv.path) && isHex(authorityProv.sha256, 64)) {
        const recomputed = input.artifactHashProbe(authorityProv.path as string);
        if (!recomputed) {
          addFinding(state, 'IV-PROVENANCE', 'fail', 'authority designation artifact unreadable for independent recomputation', {
            path: authorityProv.path
          });
        } else if (recomputed.sha256 !== authorityProv.sha256) {
          addFinding(state, 'IV-PROVENANCE', 'fail', 'authority designation artifact hash mismatch — recorded input is not the real input bytes');
        }
      }
    }
    const matrixProv = isRecord(provenance.matrixInput) ? provenance.matrixInput : null;
    if (!matrixProv) {
      addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.matrixInput missing — matrix input not evaluator-enforced');
    } else {
      if (!isNonEmptyString(matrixProv.path) || !isHex(matrixProv.sha256, 64) || typeof matrixProv.byteLength !== 'number') {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.matrixInput malformed (requires path + 64-hex sha256 + byteLength)');
      }
      if (matrixProv.probeCount !== INTEGRATED_PROBES.length) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.matrixInput probe count does not match registry canon', {
          probeCount: matrixProv.probeCount,
          canon: INTEGRATED_PROBES.length
        });
      }
      if (isNonEmptyString(matrixProv.path) && isHex(matrixProv.sha256, 64)) {
        const recomputed = input.artifactHashProbe(matrixProv.path as string);
        if (!recomputed) {
          addFinding(state, 'IV-PROVENANCE', 'fail', 'matrix input artifact unreadable for independent recomputation', {
            path: matrixProv.path
          });
        } else if (recomputed.sha256 !== matrixProv.sha256) {
          addFinding(state, 'IV-PROVENANCE', 'fail', 'matrix input artifact hash mismatch — recorded input is not the real input bytes');
        }
      }
    }

    const externalCandidateInput = isRecord(provenance.externalCandidateInput) ? provenance.externalCandidateInput : null;
    if (!externalCandidateInput) {
      addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.externalCandidateInput missing — collector did not record trusted candidate input');
    } else {
      if (externalCandidateInput.candidateSha !== input.expectedCandidateSha) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance external candidate SHA does not match evaluator input', {
          recorded: externalCandidateInput.candidateSha,
          expected: input.expectedCandidateSha
        });
      }
      if (externalCandidateInput.candidateTreeHash !== input.expectedCandidateTreeHash) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance external candidate tree hash does not match evaluator input', {
          recorded: externalCandidateInput.candidateTreeHash,
          expected: input.expectedCandidateTreeHash
        });
      }
    }
    const checkoutState = isRecord(provenance.checkoutState) ? provenance.checkoutState : null;
    if (!checkoutState) {
      addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.checkoutState missing');
    } else {
      if (!isNonEmptyString(checkoutState.refIdentity)) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.checkoutState.refIdentity missing or empty');
      }
      if (typeof checkoutState.worktreeDirty !== 'boolean') {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.checkoutState.worktreeDirty missing or not boolean');
      } else if (checkoutState.worktreeDirty === true) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.checkoutState reports dirty worktree');
      }
      if (typeof checkoutState.shallowHistory !== 'boolean') {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.checkoutState.shallowHistory missing or not boolean');
      }
      if (!isNonEmptyString(checkoutState.fetchProvenance)) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.checkoutState.fetchProvenance missing or empty');
      }
      if ('mergeParentAncestryAttestation' in checkoutState && !isNonEmptyString(checkoutState.mergeParentAncestryAttestation)) {
        addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance.checkoutState.mergeParentAncestryAttestation present but empty/non-string');
      }
    }
    if (
      isNonEmptyString(provenance.startedAt) &&
      isNonEmptyString(provenance.finishedAt) &&
      isRfc3339(provenance.startedAt) &&
      isRfc3339(provenance.finishedAt) &&
      Date.parse(provenance.finishedAt) < Date.parse(provenance.startedAt)
    ) {
      addFinding(state, 'IV-PROVENANCE', 'fail', 'pack provenance finishedAt precedes startedAt');
    }
  }

  // --- IV-NONGOALS: exact non-goal containment statement ---
  const nonGoals = isRecord(pack.nonGoals) ? pack.nonGoals : null;
  if (!nonGoals) {
    addFinding(state, 'IV-NONGOALS', 'fail', 'pack nonGoals block missing — green scope cannot be contained');
  } else {
    if (nonGoals.certifies !== INTEGRATED_VALIDATION_CERTIFIES) {
      addFinding(state, 'IV-NONGOALS', 'fail', 'pack nonGoals.certifies deviates from the canonical machine wording', {
        certifies: nonGoals.certifies
      });
    }
    const doesNot = nonGoals.doesNotCertify;
    if (!Array.isArray(doesNot)) {
      addFinding(state, 'IV-NONGOALS', 'fail', 'pack nonGoals.doesNotCertify missing');
    } else {
      const canonical = [...INTEGRATED_VALIDATION_DOES_NOT_CERTIFY].sort();
      const actual = doesNot.filter((entry): entry is string => typeof entry === 'string').sort();
      if (JSON.stringify(actual) !== JSON.stringify(canonical)) {
        addFinding(state, 'IV-NONGOALS', 'fail', 'pack nonGoals.doesNotCertify deviates from the canonical machine list', {
          doesNotCertify: doesNot
        });
      }
    }
  }

  // --- IV-KNOWNDEFECTS: machinery-defect dispositions ---
  const defectDispositions = Array.isArray(pack.machineryDefectDispositions) ? pack.machineryDefectDispositions : [];
  for (const defect of KNOWN_MACHINERY_DEFECTS) {
    const disposition = defectDispositions.find(
      (entry) => isRecord(entry) && entry.defectId === defect.id
    );
    if (!disposition) {
      addFinding(state, 'IV-KNOWNDEFECTS', 'fail', `known certification-machinery defect ${defect.id} lacks an explicit machine-readable disposition`, {
        defectId: defect.id,
        detail: defect.detail
      });
    } else if (isRecord(disposition)) {
      if (!isNonEmptyString(disposition.resolution) || !isNonEmptyString(disposition.authority)) {
        addFinding(state, 'IV-KNOWNDEFECTS', 'fail', `machinery defect ${defect.id} disposition incomplete (requires resolution and authority)`, {
          defectId: defect.id
        });
      }
      if (!isRecord(disposition.dispositionArtifactRef) || !isNonEmptyString(disposition.dispositionArtifactRef.path) || !isHex(disposition.dispositionArtifactRef.sha256, 64)) {
        addFinding(state, 'IV-KNOWNDEFECTS', 'fail', `machinery defect ${defect.id} disposition artifact reference malformed (requires path + 64-hex sha256)`, {
          defectId: defect.id
        });
      } else {
        const dispositionRef = disposition.dispositionArtifactRef;
        const recomputed = input.artifactHashProbe(dispositionRef.path as string);
        if (!recomputed) {
          addFinding(state, 'IV-KNOWNDEFECTS', 'fail', `machinery defect ${defect.id} disposition artifact unreadable: ${dispositionRef.path}`, { defectId: defect.id });
        } else if (recomputed.sha256 !== dispositionRef.sha256) {
          addFinding(state, 'IV-KNOWNDEFECTS', 'fail', `machinery defect ${defect.id} disposition artifact hash mismatch`, { defectId: defect.id });
        }
      }
    }
  }

  // --- IV-SCHEMA/IV-CONTROLS/IV-NONVACUITY: probe results ---
  const probeResults = Array.isArray(pack.probeResults) ? pack.probeResults : [];
  if (!Array.isArray(pack.probeResults)) {
    addFinding(state, 'IV-SCHEMA', 'fail', 'pack probeResults missing or not an array');
  }

  const seenProbeIds = new Set<string>();
  const probeStatusById = new Map<string, 'pass' | 'fail' | 'invalid'>();

  for (const rawResult of probeResults) {
    if (!isRecord(rawResult)) {
      addFinding(state, 'IV-SCHEMA', 'fail', 'probe result entry is not an object');
      continue;
    }
    const probeId = rawResult.probeId;
    if (!isNonEmptyString(probeId)) {
      addFinding(state, 'IV-SCHEMA', 'fail', 'probe result missing probeId');
      continue;
    }

    if (!INTEGRATED_PROBE_IDS.includes(probeId)) {
      summary.unknownProbeIds.push(probeId);
      addFinding(state, 'IV-COMPLETENESS', 'fail', `unknown probe ID in pack: ${probeId}`, { probeId });
      continue;
    }
    if (seenProbeIds.has(probeId)) {
      addFinding(state, 'IV-COMPLETENESS', 'fail', `duplicate probe result for ${probeId}`, { probeId });
      continue;
    }
    seenProbeIds.add(probeId);
    summary.presentCount += 1;

    const definition = INTEGRATED_PROBES.find((probe) => probe.id === probeId)!;

    if (rawResult.schema !== 'integrated-validation-probe/v1') {
      addFinding(state, 'IV-SCHEMA', 'fail', `probe ${probeId} schema mismatch`, { probeId, schema: rawResult.schema });
    }

    // Exact-commit binding per probe: each probe carries its own SHA/tree hash
    // and they must all agree with the pack — partial-candidate evidence is
    // exactly the semantic-drift forgery this gate exists to reject.
    if (!isHex(rawResult.candidateSha, 40)) {
      addFinding(state, 'IV-IDENTITY', 'fail', `probe ${probeId} candidateSha missing or invalid`, { probeId });
    } else if (isHex(candidateSha, 40) && rawResult.candidateSha !== candidateSha) {
      addFinding(state, 'IV-IDENTITY', 'fail', `probe ${probeId} executed at wrong candidate SHA`, {
        probeId,
        probeSha: rawResult.candidateSha,
        packSha: candidateSha
      });
    }
    if (!isHex(rawResult.candidateTreeHash, 40)) {
      addFinding(state, 'IV-IDENTITY', 'fail', `probe ${probeId} candidateTreeHash missing or invalid`, { probeId });
    } else if (isHex(candidateTreeHash, 40) && rawResult.candidateTreeHash !== candidateTreeHash) {
      addFinding(state, 'IV-IDENTITY', 'fail', `probe ${probeId} tree hash disagrees with pack tree hash`, { probeId });
    }

    // hostTimeoutRule (executionPlacementDoctrine): timeouts/saturation are
    // inconclusive/unexecuted — never recordable as pass or fail. Inconclusive
    // evidence is non-evidence and fails closed in completeness reconciliation.
    if (rawResult.status !== 'pass' && rawResult.status !== 'fail' && rawResult.status !== 'inconclusive') {
      addFinding(state, 'IV-SCHEMA', 'fail', `probe ${probeId} has invalid status`, { probeId, status: rawResult.status });
      probeStatusById.set(probeId, 'invalid');
    } else if (rawResult.status === 'inconclusive') {
      addFinding(state, 'IV-COMPLETENESS', 'fail', `probe ${probeId} execution inconclusive — unexecuted/timeout evidence is non-evidence`, {
        probeId
      });
      probeStatusById.set(probeId, 'invalid');
    } else {
      probeStatusById.set(probeId, rawResult.status);
    }

    // Positive control: required for every probe. A positive control that fails
    // invalidates the probe's negative evidence (nothing was reachable).
    if (!validateControlShape(state, probeId, 'positiveControl', rawResult.positiveControl)) {
      probeStatusById.set(probeId, 'invalid');
    } else {
      const positive = rawResult.positiveControl as ProbeControlShape;
      if (positive.status === 'fail') {
        addFinding(state, 'IV-CONTROLS', 'fail', `probe ${probeId} positive control failed — reachability unproven and probe outcome is non-evidence`, {
          probeId,
          probeStatus: rawResult.status
        });
      }
      if (!isRecord(positive.witnessArtifactRef) || !isNonEmptyString(positive.witnessArtifactRef.path) || !isHex(positive.witnessArtifactRef.sha256, 64)) {
        addFinding(state, 'IV-CONTROLS', 'fail', `probe ${probeId} positive control witness artifact reference is malformed (requires path + 64-hex sha256)`, { probeId });
      } else {
        const recomputed = input.artifactHashProbe(positive.witnessArtifactRef.path as string);
        if (!recomputed) {
          addFinding(state, 'IV-CONTROLS', 'fail', `probe ${probeId} positive control witness artifact unreadable for independent hash recomputation`, {
            probeId,
            path: positive.witnessArtifactRef.path
          });
        } else if (recomputed.sha256 !== positive.witnessArtifactRef.sha256) {
          addFinding(state, 'IV-CONTROLS', 'fail', `probe ${probeId} positive control witness artifact hash mismatch`, {
            probeId,
            path: positive.witnessArtifactRef.path
          });
        }
      }
    }

    // Negative control + non-vacuity evidence.
    if (definition.requiresNegativeControl) {
      if (!validateControlShape(state, probeId, 'negativeControl', rawResult.negativeControl)) {
        probeStatusById.set(probeId, 'invalid');
      } else {
        const negative = rawResult.negativeControl as ProbeControlShape;
        const nonVacuity = isRecord(rawResult.nonVacuity) ? rawResult.nonVacuity : null;
        if (!nonVacuity) {
          addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} negative control lacks the non-vacuity evidence pack`, { probeId });
          probeStatusById.set(probeId, 'invalid');
        } else {
          for (const field of NEGATIVE_NONVACUITY_REQUIRED_FIELDS) {
            if (!(field in nonVacuity) || nonVacuity[field] === null || nonVacuity[field] === undefined) {
              addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} non-vacuity evidence missing field: ${field}`, {
                probeId,
                field
              });
              probeStatusById.set(probeId, 'invalid');
            }
          }
          // Positive-control witness must be a distinct control-pairing witness —
          // a negative result failing because route/table/actor/fixture was
          // absent is non-evidence (vacuity rule).
          if (
            isRecord(nonVacuity) &&
            'positiveControlWitness' in nonVacuity &&
            !isNonEmptyString(nonVacuity.positiveControlWitness) &&
            !isRecord(nonVacuity.positiveControlWitness)
          ) {
            addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} positive-control witness malformed`, { probeId });
          }
          if (nonVacuity.reasonCodeAllowlisted !== true) {
            addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} observed failure reason code is not on the allowlist — refusal may be incidental`, {
              probeId,
              observedReasonCode: nonVacuity.observedReasonCode
            });
          }
          if (!isNonEmptyString(nonVacuity.isolationSemantics)) {
            addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} lacks transaction isolation/rollback semantics for destructive negative fixtures`, {
              probeId
            });
          }
          const nvArtifactRefs = nonVacuity.artifactRefs;
          if (!Array.isArray(nvArtifactRefs) || nvArtifactRefs.length === 0) {
            addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} non-vacuity evidence lacks hash-bound artifact references`, { probeId });
          } else {
            for (const ref of nvArtifactRefs) {
              if (!isRecord(ref) || !isNonEmptyString(ref.path) || !isHex(ref.sha256, 64)) {
                addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} non-vacuity artifact reference malformed (requires path + 64-hex sha256)`, { probeId });
                continue;
              }
              const recomputed = input.artifactHashProbe(ref.path as string);
              if (!recomputed) {
                addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} non-vacuity artifact unreadable for independent hash recomputation: ${ref.path}`, { probeId, path: ref.path });
              } else if (recomputed.sha256 !== ref.sha256) {
                addFinding(state, 'IV-NONVACUITY', 'fail', `probe ${probeId} non-vacuity artifact hash mismatch`, { probeId, path: ref.path });
              }
            }
          }
        }
        if (negative.status === 'fail' && rawResult.status === 'pass') {
          addFinding(state, 'IV-CONTROLS', 'fail', `probe ${probeId} reports pass while its negative control failed`, { probeId });
        }
      }
    }

    // Artifact references.
    const artifactRefs = rawResult.artifactRefs;
    if (!Array.isArray(artifactRefs) || artifactRefs.length === 0) {
      addFinding(state, 'IV-ARTIFACTS', 'fail', `probe ${probeId} carries no hash-bound artifact references`, { probeId });
    } else {
      for (const ref of artifactRefs) {
        if (!isRecord(ref) || !isNonEmptyString(ref.path) || !isHex(ref.sha256, 64)) {
          addFinding(state, 'IV-ARTIFACTS', 'fail', `probe ${probeId} artifact reference malformed (requires path + 64-hex sha256)`, {
            probeId
          });
          continue;
        }
        // IVC-R1: bundle containment — artifact paths must be canonical
        // bundle-relative `artifacts/...` paths. Absolute paths, parent
        // traversal, drive-letter/UNC forms, and backslash tricks are rejected
        // so evidence cannot bind bytes outside the artifact bundle.
        if (!isBundleContainedArtifactPath(ref.path as string)) {
          addFinding(state, 'IV-ARTIFACTS', 'fail', `probe ${probeId} artifact reference escapes bundle containment: ${ref.path}`, {
            probeId,
            path: ref.path
          });
          continue;
        }
        const recomputed = input.artifactHashProbe(ref.path as string);
        if (!recomputed) {
          addFinding(state, 'IV-ARTIFACTS', 'fail', `artifact unreadable for independent hash recomputation: ${ref.path}`, {
            probeId,
            path: ref.path
          });
          continue;
        }
        if (recomputed.sha256 !== ref.sha256) {
          addFinding(state, 'IV-ARTIFACTS', 'fail', `artifact hash mismatch — recorded evidence does not match artifact bytes`, {
            probeId,
            path: ref.path,
            recorded: ref.sha256,
            recomputed: recomputed.sha256
          });
        }
        if (typeof ref.byteLength === 'number' && recomputed.byteLength !== null && recomputed.byteLength !== ref.byteLength) {
          addFinding(state, 'IV-ARTIFACTS', 'fail', `artifact byte-length mismatch: ${ref.path}`, { probeId, path: ref.path });
        }
      }
    }

    if (probeStatusById.get(probeId) === 'pass') {
      summary.passedCount += 1;
    } else if (probeStatusById.get(probeId) === 'fail') {
      summary.failedCount += 1;
    }
  }

  // --- IV-COMPLETENESS: inventory reconciliation ---
  for (const probe of INTEGRATED_PROBES) {
    if (!seenProbeIds.has(probe.id)) {
      summary.missingProbeIds.push(probe.id);
      addFinding(state, 'IV-COMPLETENESS', 'fail', `required probe missing from pack: ${probe.id}`, { probeId: probe.id });
    }
  }

  // --- IV-WAIVERS ---
  const waivers = Array.isArray(pack.waivers) ? pack.waivers : [];
  if ('waivers' in pack && !Array.isArray(pack.waivers)) {
    addFinding(state, 'IV-WAIVERS', 'fail', 'pack waivers field is not an array');
  }
  const waivedProbeIds = new Set<string>();
  const seenWaiverIds = new Set<string>();
  const validationTime = Date.parse(validatedAt);

  for (const rawWaiver of waivers) {
    if (!isRecord(rawWaiver)) {
      addFinding(state, 'IV-WAIVERS', 'fail', 'waiver entry is not an object');
      continue;
    }
    const waiverId = rawWaiver.waiverId;
    if (!isNonEmptyString(waiverId)) {
      addFinding(state, 'IV-WAIVERS', 'fail', 'waiver missing waiverId');
      continue;
    }
    if (seenWaiverIds.has(waiverId)) {
      addFinding(state, 'IV-WAIVERS', 'fail', `duplicate waiverId: ${waiverId}`, { waiverId });
      continue;
    }
    seenWaiverIds.add(waiverId);

    const probeIds = Array.isArray(rawWaiver.probeIds)
      ? rawWaiver.probeIds.filter((entry): entry is string => typeof entry === 'string')
      : [];
    if (probeIds.length === 0) {
      addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} lists no exact probe IDs`, { waiverId });
      continue;
    }
    for (const probeId of probeIds) {
      if (!INTEGRATED_PROBE_IDS.includes(probeId)) {
        addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} references unknown probe: ${probeId}`, { waiverId, probeId });
      }
    }
    for (const field of ['scope', 'expiry', 'owner', 'applicability'] as const) {
      if (!isNonEmptyString(rawWaiver[field])) {
        addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} missing machine-checkable field: ${field}`, { waiverId, field });
      }
    }
    if (!isNonEmptyString(rawWaiver.expiry) || !isRfc3339(rawWaiver.expiry)) {
      addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} expiry missing or not RFC3339`, {
        waiverId,
        expiry: rawWaiver.expiry
      });
    } else if (Date.parse(rawWaiver.expiry) <= validationTime) {
      addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} expired at validation time`, {
        waiverId,
        expiry: rawWaiver.expiry,
        validatedAt
      });
    }
    if (rawWaiver.productionInferenceForbidden !== true) {
      addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} lacks productionInferenceForbidden: true`, { waiverId });
    }
    if (!isRecord(rawWaiver.decisionArtifactRef)) {
      addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} lacks a hash-bound decision artifact reference`, { waiverId });
    } else {
      const decisionRef = rawWaiver.decisionArtifactRef;
      if (!isNonEmptyString(decisionRef.path) || !isHex(decisionRef.sha256, 64)) {
        addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} decision artifact reference malformed (requires path + 64-hex sha256)`, { waiverId });
      } else {
        const recomputed = input.artifactHashProbe(decisionRef.path as string);
        if (!recomputed) {
          addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} decision artifact unreadable: ${decisionRef.path}`, { waiverId });
        } else if (recomputed.sha256 !== decisionRef.sha256) {
          addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} decision artifact hash mismatch`, { waiverId });
        }
      }
    }
    // A waiver is lawful only for probes that actually failed — waiving a
    // passing probe inflates the reconciliation and indicates accounting drift.
    for (const probeId of probeIds) {
      const status = probeStatusById.get(probeId);
      if (status === 'fail') {
        waivedProbeIds.add(probeId);
      } else if (status === 'pass') {
        addFinding(state, 'IV-WAIVERS', 'fail', `waiver ${waiverId} covers probe ${probeId} that passed — waiver accounting drift`, {
          waiverId,
          probeId
        });
      }
    }
  }

  summary.lawfullyWaivedCount = [...waivedProbeIds].filter((probeId) => {
    return !state.findings.some(
      (finding) =>
        finding.severity === 'fail' &&
        finding.checkId === 'IV-WAIVERS' &&
        isRecord(finding.context) &&
        finding.context.probeId === probeId
    );
  }).length;

  // Reconciliation cross-check: machine-counted pass+fail+waived must equal
  // the required inventory exactly (any unreconciled row fails certification).
  if (summary.presentCount !== INTEGRATED_PROBES.length) {
    addFinding(state, 'IV-COMPLETENESS', 'fail', 'probe inventory reconciliation incomplete — passed plus failed plus explicitly waived must equal required count exactly', {
      requiredCount: summary.requiredCount,
      presentCount: summary.presentCount,
      missingProbeIds: summary.missingProbeIds,
      unknownProbeIds: summary.unknownProbeIds
    });
  }

  return finish(state, summary, validatedAt);
}

function finish(
  state: EvalState,
  summary: {
    requiredCount: number;
    presentCount: number;
    passedCount: number;
    failedCount: number;
    lawfullyWaivedCount: number;
    missingProbeIds: string[];
    unknownProbeIds: string[];
  },
  validatedAt: string
): IntegratedGateEvaluation {
  const hasFailFinding = state.findings.some((finding) => finding.severity === 'fail');
  // A probe that failed and is not lawfully waived is a certification failure
  // even if no check family independently fired.
  const unwaivedFailureCount = summary.failedCount - summary.lawfullyWaivedCount;
  let verdict: IntegratedGateEvaluation['verdict'];
  if (hasFailFinding || unwaivedFailureCount > 0) {
    verdict = 'fail';
  } else if (summary.lawfullyWaivedCount > 0) {
    verdict = 'conditional';
  } else {
    verdict = 'pass';
  }
  return {
    verdict,
    findings: state.findings,
    probeSummary: summary,
    evaluatedAt: validatedAt
  };
}
