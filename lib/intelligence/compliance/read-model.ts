// Compliance-intelligence read model (round-9 assignment 3).
//
// Intelligence-first overlay: OBSERVE and CLASSIFY only - no write paths, no
// mutation, no autonomous action. Composes the safety read model (PR179), ELD
// staleness positions, and document-expiry observations into HOS-violation
// risk classification, document-lapse early warning, and audit-readiness
// scoring.
//
// Composition doctrine bindings:
// - NEVER recomputes what upstream surfaces already classify: the safety
//   classification arrives as input; this module reads its kind, not its
//   inputs. The execute/verify split applied at composition level.
// - Composition-order doctrine enforced: a downstream clean-looking verdict
//   can never rescue an unattributable upstream position. Any unknown or
//   unattestable upstream position caps the composite - aggregation never
//   averages attribution away (weakest-link, same doctrine as the safety
//   surface itself, applied one level up).
// - Document evidence absent classifies unknown, never current: an
//   undocumented expiry is not a valid document.
// - Audit-readiness score is null whenever any composed surface is
//   unattributable - never a fabricated number over absent evidence.
// - Exact integer arithmetic; canonical ordering ADJ-7 ascending-by-stable-
//   identity; outputs input-permutation-invariant.

import type { SafetyClassification } from '../safety/read-model';

export type DocumentObservation = {
  documentIdentity: string;
  documentKind: string;
  /** epoch ms of expiry; null when expiry unattested */
  expiryMs: number | null;
};

export type DocumentLapseClass = 'lapsed' | 'lapse_imminent' | 'current' | 'expiry_unattested';

export type DocumentLapseFinding = {
  documentIdentity: string;
  documentKind: string;
  lapseClass: DocumentLapseClass;
  msUntilExpiry: number | null;
};

/** Classifies document expiry positions. Unattested expiry is never current - absence of expiry evidence is an attribution gap, loud. */
export function classifyDocumentLapse(
  documents: readonly DocumentObservation[],
  nowMs: number,
  warningWindowMs: number
): DocumentLapseFinding[] {
  if (!Number.isSafeInteger(nowMs)) throw new Error('now must be integer epoch milliseconds');
  if (!Number.isSafeInteger(warningWindowMs) || warningWindowMs < 0) throw new Error('warning window must be nonnegative integer milliseconds');
  const findings: DocumentLapseFinding[] = [];
  for (const doc of documents) {
    let lapseClass: DocumentLapseClass;
    let msUntilExpiry: number | null = null;
    if (doc.expiryMs === null) {
      lapseClass = 'expiry_unattested';
    } else {
      msUntilExpiry = doc.expiryMs - nowMs;
      if (msUntilExpiry < 0) lapseClass = 'lapsed';
      else if (msUntilExpiry <= warningWindowMs) lapseClass = 'lapse_imminent';
      else lapseClass = 'current';
    }
    findings.push({ documentIdentity: doc.documentIdentity, documentKind: doc.documentKind, lapseClass, msUntilExpiry });
  }
  // Canonical ordering ADJ-7: ascending-by-stable-document-identity.
  findings.sort((a, b) => (a.documentIdentity < b.documentIdentity ? -1 : a.documentIdentity > b.documentIdentity ? 1 : 0));
  return findings;
}

export type HosRiskClass = 'unknown' | 'elevated' | 'guarded' | 'unattributable_upstream';

/** HOS-violation risk classification derived FROM the safety classification kind - never recomputed from feed internals. */
export function classifyHosRisk(safety: SafetyClassification): HosRiskClass {
  switch (safety.kind) {
    case 'unknown':
      return 'unattributable_upstream';
    case 'unattestable-stale':
      return 'unknown';
    case 'signal-adverse':
      return 'elevated';
    case 'signal-clean':
      return 'guarded';
  }
}

export type AuditReadiness = {
  /** integer 0-10000 basis points; null whenever any composed surface is unattributable */
  scoreBasisPoints: number | null;
  deductions: { axis: string; points: number }[];
};

export type CompliancePosition = {
  verdict: 'computed' | 'no_evidence';
  hosRisk: HosRiskClass;
  compositeCapped: boolean;
  cappingReasons: string[];
  documentFindings: DocumentLapseFinding[];
  lapsedCount: number;
  imminentCount: number;
  unattestedCount: number;
  auditReadiness: AuditReadiness;
  orderingDeclaration: string;
  epistemicDeclaration: string;
};

/**
 * Composes the compliance position. Weakest-link cascade: any unattributable
 * upstream position caps the composite regardless of how clean every other
 * surface looks. Audit-readiness deductions are deterministic and enumerated
 * in the artifact - the score derivation is auditable from the output alone.
 */
export function composeCompliancePosition(input: {
  safety: SafetyClassification;
  documents: readonly DocumentObservation[];
  nowMs: number;
  warningWindowMs: number;
}): CompliancePosition {
  const documentFindings = classifyDocumentLapse(input.documents, input.nowMs, input.warningWindowMs);
  const hosRisk = classifyHosRisk(input.safety);
  const lapsedCount = documentFindings.filter((f) => f.lapseClass === 'lapsed').length;
  const imminentCount = documentFindings.filter((f) => f.lapseClass === 'lapse_imminent').length;
  const unattestedCount = documentFindings.filter((f) => f.lapseClass === 'expiry_unattested').length;

  const cappingReasons: string[] = [];
  if (hosRisk === 'unattributable_upstream') cappingReasons.push('safety position unattributable - upstream evidence position unknown');
  if (hosRisk === 'unknown') cappingReasons.push('safety position stale - aged evidence cannot attest current compliance');
  if (unattestedCount > 0) cappingReasons.push(`${unattestedCount} document(s) with unattested expiry - undocumented expiry is not a valid document`);
  const compositeCapped = cappingReasons.length > 0;

  // Audit-readiness: deterministic integer deductions from a 10000bp ceiling.
  // Null whenever any surface is unattributable - never a fabricated number
  // over absent evidence.
  let auditReadiness: AuditReadiness;
  if (compositeCapped) {
    auditReadiness = { scoreBasisPoints: null, deductions: [] };
  } else {
    const deductions: { axis: string; points: number }[] = [];
    if (hosRisk === 'elevated') deductions.push({ axis: 'hos_risk_elevated', points: 4000 });
    if (hosRisk === 'unknown') deductions.push({ axis: 'hos_risk_unknown', points: 6000 });
    if (lapsedCount > 0) deductions.push({ axis: 'documents_lapsed', points: Math.min(6000, lapsedCount * 3000) });
    if (imminentCount > 0) deductions.push({ axis: 'documents_lapse_imminent', points: Math.min(2000, imminentCount * 1000) });
    const totalDeduction = deductions.reduce((sum, deduction) => sum + deduction.points, 0);
    auditReadiness = { scoreBasisPoints: Math.max(0, 10000 - totalDeduction), deductions };
  }

  const noEvidence = input.documents.length === 0 && input.safety.kind === 'unknown' && input.safety.unattributableFeeds.length === 0;
  return {
    verdict: noEvidence ? 'no_evidence' : 'computed',
    hosRisk,
    compositeCapped,
    cappingReasons,
    documentFindings,
    lapsedCount,
    imminentCount,
    unattestedCount,
    auditReadiness,
    orderingDeclaration: 'Canonical ordering ADJ-7: document findings ascending-by-stable-document-identity; counts exact integer, input-permutation-invariant.',
    epistemicDeclaration: 'audit-readiness null is not a failing score - it is the absence of attributability. A null score must never be read as zero or as passing; it is unknown, and unknown never reads as compliant.'
  };
}
