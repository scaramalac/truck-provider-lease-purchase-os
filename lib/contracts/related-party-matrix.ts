// H0-R2/H0-R3 — transaction-scoped TP-LP-048 canonical related-party matrix artifact.
//
// The artifact is an immutable, hash-bound canonical JSON document carrying row-level
// ownership/control/support/guarantee/family-proxy-nominee/decision-independence facts
// with evidence source/date/reference and per-row counsel review status. Unknown facts
// are execution-blocking states, never completion values. Equipment Group in-house
// financing can never render as independent; third-party independence language requires
// completed matrix evidence plus required counsel approval.
//
// Hashing uses the strict CG-CANON-JSON-1 profile: the stored content hash is sha256
// over the canonical serialization of the matrix semantic content (excluding the hash
// field itself per self-exclusion).

import { createHash } from 'node:crypto';
import { canonicalizeJson, canonicalJsonSha256, CanonicalJsonError } from '@/lib/contracts/canonical-json';

export const MATRIX_ARTIFACT_VERSION = 'tp-lp-048-matrix-v1';

export class MatrixArtifactError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'MatrixArtifactError';
  }
}

export type MatrixCounselReviewStatus = 'unreviewed' | 'under_review' | 'approved_with_controls' | 'rejected';

export type MatrixRow = {
  legalName: string;
  role: string;
  ownershipPercentType: Array<{ entityLegalName: string; ownershipPercentBasisPoints: number; ownershipType: string }>;
  officerDirectorManagerOverlap: boolean | null;
  financingSupport: boolean | null;
  guaranteesGivenOrReceived: boolean | null;
  familyProxyNomineeRelationship: boolean | null;
  decisionIndependenceFacts: string | null;
  evidenceSource: string | null;
  evidenceDate: string | null;
  evidenceReference: string | null;
  counselReviewStatus: MatrixCounselReviewStatus;
};

export type MatrixArtifactContent = {
  artifactType: 'tp_lp_048_related_party_matrix';
  artifactVersion: typeof MATRIX_ARTIFACT_VERSION;
  contractInstanceId: string;
  rows: MatrixRow[];
};

const EXECUTION_BLOCKING_ROLES_REQUIRED = true;

function requireNonEmpty(value: unknown, field: string): string {
  if (typeof value !== 'string' || value.trim() === '') throw new MatrixArtifactError(`matrix row field ${field} must be a non-empty string`);
  return value;
}

export function validateMatrixRow(row: MatrixRow, index: number): void {
  const where = `matrix row ${index} (${row.legalName ?? 'unnamed'})`;
  requireNonEmpty(row.legalName, `${where}: legalName`);
  requireNonEmpty(row.role, `${where}: role`);
  if (!Array.isArray(row.ownershipPercentType)) throw new MatrixArtifactError(`${where}: ownershipPercentType must be an array (possibly empty)`);
  for (const ownership of row.ownershipPercentType) {
    requireNonEmpty(ownership.entityLegalName, `${where}: ownership entityLegalName`);
    if (!Number.isSafeInteger(ownership.ownershipPercentBasisPoints) || ownership.ownershipPercentBasisPoints < 0 || ownership.ownershipPercentBasisPoints > 10000) throw new MatrixArtifactError(`${where}: ownershipPercentBasisPoints must be within 0..10000 (basis points)`);
    requireNonEmpty(ownership.ownershipType, `${where}: ownershipType`);
  }
  // H0-R3: unknown (null) mandatory facts are execution-blocking states. They are
  // representable — the matrix must state verified facts only and never fabricate — but
  // they keep execution blocked. Presence validation happens here; the blocking
  // evaluation is executionBlockingReasons below.
  if (row.counselReviewStatus !== 'unreviewed' && row.counselReviewStatus !== 'under_review' && row.counselReviewStatus !== 'approved_with_controls' && row.counselReviewStatus !== 'rejected') {
    throw new MatrixArtifactError(`${where}: counselReviewStatus invalid`);
  }
}

export function executionBlockingReasons(content: MatrixArtifactContent): string[] {
  const reasons: string[] = [];
  if (content.rows.length === 0) reasons.push('matrix has no rows — ownership/control facts are entirely unknown');
  content.rows.forEach((row, index) => {
    const where = `row ${index} (${row.legalName})`;
    if (row.officerDirectorManagerOverlap === null) reasons.push(`${where}: officer/director/manager overlap unknown`);
    if (row.financingSupport === null) reasons.push(`${where}: financing support unknown`);
    if (row.guaranteesGivenOrReceived === null) reasons.push(`${where}: guarantees unknown`);
    if (row.familyProxyNomineeRelationship === null) reasons.push(`${where}: family/proxy/nominee facts unknown`);
    if (row.decisionIndependenceFacts === null || row.decisionIndependenceFacts.trim() === '') reasons.push(`${where}: decision-independence facts missing`);
    if (!row.evidenceSource || row.evidenceSource.trim() === '') reasons.push(`${where}: evidence source missing`);
    if (!row.evidenceDate) reasons.push(`${where}: evidence date missing`);
    if (!row.evidenceReference || row.evidenceReference.trim() === '') reasons.push(`${where}: evidence reference missing`);
    if (row.counselReviewStatus !== 'approved_with_controls') reasons.push(`${where}: counsel review status ${row.counselReviewStatus} — execution requires approved_with_controls`);
  });
  return reasons;
}

export function buildMatrixArtifactContent(input: { contractInstanceId: string; rows: MatrixRow[] }): MatrixArtifactContent {
  input.rows.forEach((row, index) => validateMatrixRow(row, index));
  return {
    artifactType: 'tp_lp_048_related_party_matrix',
    artifactVersion: MATRIX_ARTIFACT_VERSION,
    contractInstanceId: input.contractInstanceId,
    rows: input.rows.map((row) => ({
      legalName: row.legalName,
      role: row.role,
      ownershipPercentType: row.ownershipPercentType.map((o) => ({ entityLegalName: o.entityLegalName, ownershipPercentBasisPoints: o.ownershipPercentBasisPoints, ownershipType: o.ownershipType })),
      officerDirectorManagerOverlap: row.officerDirectorManagerOverlap,
      financingSupport: row.financingSupport,
      guaranteesGivenOrReceived: row.guaranteesGivenOrReceived,
      familyProxyNomineeRelationship: row.familyProxyNomineeRelationship,
      decisionIndependenceFacts: row.decisionIndependenceFacts,
      evidenceSource: row.evidenceSource,
      evidenceDate: row.evidenceDate,
      evidenceReference: row.evidenceReference,
      counselReviewStatus: row.counselReviewStatus
    }))
  };
}

export function serializeMatrixArtifact(content: MatrixArtifactContent): string {
  try {
    return canonicalizeJson(content);
  } catch (error) {
    if (error instanceof CanonicalJsonError) throw new MatrixArtifactError(`matrix artifact is not canonically serializable: ${error.message}`);
    throw error;
  }
}

export function matrixArtifactSha256(content: MatrixArtifactContent): string {
  return canonicalJsonSha256(content);
}

export function verifyMatrixArtifactHash(canonicalJson: string, expectedSha256: string): boolean {
  // The stored serialization is itself canonical; hashing must reproduce exactly.
  return createHash('sha256').update(canonicalJson, 'utf8').digest('hex') === expectedSha256;
}

// H0-R3 independence logic: Equipment Group in-house financing never renders independent.
// Third-party independence language requires a complete matrix (no blocking reasons).
export function independenceRenderingPermitted(content: MatrixArtifactContent, structure: 'contractor_owned' | 'independent_third_party_financing' | 'equipment_group_in_house'): boolean {
  if (structure === 'equipment_group_in_house') return false;
  if (structure === 'contractor_owned') return false;
  return executionBlockingReasons(content).length === 0;
}

export const MATRIX_EXECUTION_BLOCKING_ROLES_REQUIRED = EXECUTION_BLOCKING_ROLES_REQUIRED;
