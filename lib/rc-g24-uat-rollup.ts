// RC-G24 machine rollup schema, validation, and verdict evaluation.
//
// Implements the fail-closed validator contract of pluto's
// rc-g24-machine-rollup-validator-blueprint-2026-12-16 (check families
// R24-SCHEMA through R24-MANIFEST, verdict semantics pass /
// conditional_disposition / fail, never-machine-waivable classes).
//
// This module is pure: all artifact byte access is injected through the
// ArtifactProbe interface so the CLI recomputes hashes from bytes on disk
// while tests inject in-memory fixture bytes. The validator never trusts
// markdown, never trusts copied pass strings, and never treats development
// rehearsal evidence as release-candidate reliance. Nothing here authorizes
// production use; the rollup itself is synthetic development evidence only.

import { createHash } from 'node:crypto';
import {
  evaluatePhase12CiGateEvidence,
  type CiGateEvidenceInput,
  type RcCiRun
} from './phase12-ci-gate-evidence';

// ---------- primitive shape helpers ----------

const HEX64 = /^[0-9a-f]{64}$/;
const SHA40 = /^[0-9a-f]{40}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
// Unique-per-run correlation token, aligned with the repo idempotency-key
// strictness doctrine (16-128 chars, no whitespace, no unicode).
const PURPOSE_TOKEN_RE = /^[A-Za-z0-9_-]{16,128}$/;
const RFC3339_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?(Z|[+-]\d{2}:\d{2})$/;

export function isHex64(value: unknown): value is string {
  return typeof value === 'string' && HEX64.test(value);
}
export function isSha40(value: unknown): value is string {
  return typeof value === 'string' && SHA40.test(value);
}
export function isUuid(value: unknown): value is string {
  return typeof value === 'string' && UUID_RE.test(value);
}
export function isRfc3339(value: unknown): value is string {
  return typeof value === 'string' && RFC3339_RE.test(value) && !Number.isNaN(Date.parse(value));
}
const COMPOSITIONAL_RC_DB_NAME_RE = /^lease_purchase_os_rc_([0-9a-f]{8})_([0-9a-f]{12})$/;

function rcDatabaseNameError(dbName: string, rcCommitSha: string | null, runId: unknown): string | null {
  const compositional = COMPOSITIONAL_RC_DB_NAME_RE.exec(dbName);
  if (!compositional) {
    return 'database name is not exactly lease_purchase_os_rc_<pin8>_<runtag12>';
  }
  if (!rcCommitSha || compositional[1]! !== rcCommitSha.slice(0, 8)) {
    return `compositional db name pin component '${compositional[1]!}' does not match the freeze commit prefix '${(rcCommitSha ?? '').slice(0, 8)}'`;
  }
  if (typeof runId !== 'string' || !UUID_RE.test(runId)) {
    return 'compositional db name requires a lowercase UUID rollup runId for runtag verification';
  }
  const expectedRuntag = runId.replace(/-/g, '').slice(0, 12);
  if (compositional[2]! !== expectedRuntag) {
    return `compositional db name runtag '${compositional[2]!}' does not derive from rollup runId (expected '${expectedRuntag}')`;
  }
  return null;
}

export function sha256Hex(bytes: Buffer | string): string {
  return createHash('sha256').update(bytes).digest('hex');
}

// Canonical serialization with sorted object keys at every depth. Used for
// database-row comparison material and any hash-stable reproduction.
export function canonicalSerialize(value: unknown): string {
  if (value === null || typeof value !== 'object') return JSON.stringify(value);
  if (Array.isArray(value)) return `[${value.map((entry) => canonicalSerialize(entry)).join(',')}]`;
  const record = value as Record<string, unknown>;
  const keys = Object.keys(record).sort();
  return `{${keys.map((key) => `${JSON.stringify(key)}:${canonicalSerialize(record[key])}`).join(',')}}`;
}

// ---------- rollup types (blueprint section 2) ----------

export interface ArtifactRef {
  path: string;
  sha256: string;
  byteLength: number;
  contentType: string;
}

export type ScriptDisposition = 'PASS' | 'FAIL' | 'BLOCKED_FIXTURE_GAP' | 'WAIVED' | 'NOT_RUN';

export type AssertionComparator =
  | 'eq' | 'neq' | 'gte' | 'lte' | 'contains' | 'not_contains'
  | 'exact_set' | 'regex' | 'hash_eq' | 'count_eq';

export interface ScriptAssertion {
  key: string;
  comparator: AssertionComparator;
  expected: unknown;
  observed: unknown;
  pass: boolean;
  evidenceRef: ArtifactRef | null;
}

export interface NegativeResult {
  probeId: string;
  expected: string;
  observed: string;
  pass: boolean;
  evidenceRef: ArtifactRef | null;
}

export interface ScriptRecord {
  scriptId: string;
  family: 'global' | 'execution_gate';
  title: string;
  rcCommitSha: string;
  runId: string;
  executorRole: 'MGMT-LEGAL' | 'MGMT-OPS' | 'CONTRACTOR-UAT' | 'EVIDENCE' | 'DATABASE-UAT' | 'MIXED';
  executorIdentity: string;
  startedAt: string;
  finishedAt: string;
  environmentRef: 'rollup.servingEnvironment';
  databaseRef: 'rollup.database';
  objectIds: Record<string, string>;
  disposition: ScriptDisposition;
  failureClass: null | 'legal_boundary_critical' | 'evidence_critical' | 'operational_blocking' | 'cosmetic';
  assertions: ScriptAssertion[];
  negativeResults: NegativeResult[];
  evidenceRefs: ArtifactRef[];
  nonAuthorizationWordingPresent: true;
  syntheticOnly: true;
  secretsScanPassed: true;
  productionApprovalClaimsPresent: false;
}

export interface RollupWaiver {
  waiverId: string;
  scriptId: string;
  stepIds: string[];
  failureClass: 'cosmetic' | 'evidence_critical' | 'operational_blocking' | 'legal_boundary_critical';
  authorityName: string;
  authorityRole: string;
  decisionArtifactRef: ArtifactRef;
  exactScope: string;
  rationale: string;
  compensatingControls: string[];
  expiry: string;
  appliesToCommit: string;
  productionInferenceForbidden: true;
}

// ---------- expected inventory ----------

export const GLOBAL_SCRIPT_IDS: readonly string[] = Object.freeze(
  Array.from({ length: 15 }, (_, index) => `UAT-G${String(index).padStart(2, '0')}`)
);
export const EG_SCRIPT_IDS: readonly string[] = Object.freeze(
  Array.from({ length: 37 }, (_, index) => `EG-${String(index + 1).padStart(2, '0')}`)
);
export const EXPECTED_SCRIPT_IDS: readonly string[] = Object.freeze([...GLOBAL_SCRIPT_IDS, ...EG_SCRIPT_IDS]);

export const ROLLUP_SCHEMA = 'rc-g24-uat-rollup/v1' as const;
export const ROLLUP_ARTIFACT_TYPE = 'rc-g24-uat-rollup' as const;
export const CI_GATE_SCHEMA_V21 = 'phase12-ci-gate-evidence/v2.1' as const;

export const LAWFUL_CI_MECHANISMS = Object.freeze(['commit_selection', 'empty_commit_forcing', 'workflow_dispatch'] as const);

// CTO product-critical release-scope adjudication 2026-12-16 section 4 —
// binding freeze-verdict scope wording. The rollup package must carry these
// canonical strings exactly: the freeze attests the four narrow domains and
// explicitly does not attest the three excluded surfaces, and a clean pass
// under narrow doctrine must never be consumed as broad product-completeness
// proof. Exact-equality machine binding makes omission or softening
// mechanically impossible to present as RC-G24 success.
export const REQUIRED_SCOPE_ATTESTED =
  'This freeze attests execution-gate lifecycle controls, synthetic boundary preservation, controlled legal exports, and database-enforced consequential mutation gates.' as const;
export const REQUIRED_SCOPE_EXCLUSIONS: readonly string[] = Object.freeze([
  'settlement reconciliation stop-work completeness',
  'production contractor activation controls',
  'settlement evidence-package operability'
]);
export const REQUIRED_SCOPE_PASS_BOUNDARY =
  'A clean pass under this narrow doctrine is not broad product-completeness proof and must never be consumed as production authorization, legal approval, or evidence of the excluded surfaces.' as const;

export const G12_REPORTS = Object.freeze(['inventory', 'dependency_matrix', 'readiness', 'audit'] as const);
export const G12_FORMATS = Object.freeze(['csv', 'xlsx', 'pdf'] as const);

// Rehearsal-object denylist: UUID constants harvested from the retired v1
// atlas rehearsal evidence under lane-evidence/atlas/uat-execution/*.md.
// Their appearance as run-generated subjects/chains/objects in a freeze
// rollup proves state reuse rather than fresh generation and fails closed.
export const RETIRED_ATLAS_REHEARSAL_IDS: readonly string[] = Object.freeze([
  '04d8c487-7522-4b94-a6d2-e71bc4f50843',
  '099fac0b-47e7-4062-862b-b33079d2e166',
  '20603efc-82f7-4f3e-91ec-5cdd0ba63ead',
  '2a65f7bd-c59b-466f-9f8e-174060ba4ca8',
  '2c77af77-5d0b-427c-bfa9-0bd5fb6613c6',
  '2d3f9a9a-0e27-4a32-8740-3bd506c74902',
  '44db3e1c-fd03-404e-a134-52c3470bdf0c',
  '7977275c-5e06-4e9e-a090-535b9c6094e3',
  '8cc5c1a2-7253-439b-aa12-dd9f309c30cf',
  '926f483f-534f-404e-a2be-6aca78d60d12',
  '92a55a1e-0931-46db-ac08-da2fb2c8662d',
  'a14aa9c8-5287-4660-8c5c-aa28e5c63b8f',
  'a8a6ad16-7eb7-4bb8-9fee-8658cbd78e20',
  'c015528e-cf25-4558-9c3b-cc436307dab5',
  'd48f3625-05a2-41c6-853f-d7ac49079086',
  'dab95aac-e803-40e1-bde0-77be247e5ba1',
  'e0738f1c-3322-4668-a7dd-419ea72b3806',
  'e8beb95c-8eee-4987-b3cc-ee1147306e8e'
]);

// ---------- validation result types ----------

export type R24CheckFamily =
  | 'R24-SCHEMA' | 'R24-FREEZE' | 'R24-DB' | 'R24-HARNESS' | 'R24-SERVER'
  | 'R24-SUBJECTS' | 'R24-INVENTORY' | 'R24-RECORDS' | 'R24-ASSERTIONS'
  | 'R24-NEGATIVES' | 'R24-G12' | 'R24-BOUNDARY' | 'R24-CI-GATE'
  | 'R24-WAIVERS' | 'R24-MANIFEST';

export interface R24Finding {
  family: R24CheckFamily;
  detail: string;
  // waivable findings can yield conditional_disposition under a lawful
  // named-authority waiver; non-waivable findings always force fail.
  waivable: boolean;
}

export interface R24CheckResult {
  family: R24CheckFamily;
  status: 'pass' | 'fail';
  findingCount: number;
}

export type RcG24Verdict = 'pass' | 'conditional_disposition' | 'fail';

export interface RcG24ValidationResult {
  verdict: RcG24Verdict;
  checks: R24CheckResult[];
  findings: R24Finding[];
  artifactsRecomputed: number;
  conditionalReasons: string[];
}

// Injected byte access. The CLI resolves package-relative POSIX paths against
// the freeze-package directory; tests resolve against in-memory maps.
// Returning null means the referenced artifact is missing.
export interface ArtifactProbe {
  readArtifact(packageRelativePath: string): Buffer | null;
}

// ---------- comparator machine evaluation ----------

export function evaluateAssertionComparator(
  comparator: AssertionComparator,
  expected: unknown,
  observed: unknown
): boolean {
  switch (comparator) {
    case 'eq': return expected === observed;
    case 'neq': return expected !== observed;
    case 'gte':
      return typeof expected === 'number' && typeof observed === 'number' && observed >= expected;
    case 'lte':
      return typeof expected === 'number' && typeof observed === 'number' && observed <= expected;
    case 'contains':
      return typeof observed === 'string' && typeof expected === 'string' && observed.includes(expected);
    case 'not_contains':
      return typeof observed === 'string' && typeof expected === 'string' && !observed.includes(expected);
    case 'exact_set': {
      if (!Array.isArray(expected) || !Array.isArray(observed)) return false;
      if (expected.length !== observed.length) return false;
      const normalize = (list: unknown[]) => list.map((entry) => JSON.stringify(entry)).sort();
      const left = normalize(expected);
      const right = normalize(observed);
      return left.every((entry, index) => entry === right[index]);
    }
    case 'regex':
      if (typeof expected !== 'string' || typeof observed !== 'string') return false;
      try {
        return new RegExp(expected).test(observed);
      } catch {
        return false;
      }
    case 'hash_eq':
      return isHex64(expected) && isHex64(observed) && expected === observed;
    case 'count_eq':
      return typeof expected === 'number'
        && Array.isArray(observed)
        && observed.length === expected;
    default:
      return false;
  }
}

// An observed value of a bare pass-word carries no machine-comparable
// information (blueprint section 3.2: counts, state enums, error classes,
// hashes, id sets, or machine-inspectable text are required).
export function isVacuousObservation(observed: unknown): boolean {
  if (typeof observed === 'string' && /^\s*(pass|passed|ok|okay|yes|success|successful)\s*$/i.test(observed)) return true;
  if (observed === true) return true;
  if (observed === null || observed === undefined) return true;
  return false;
}

// ---------- script-specific assertion registry (blueprint section 3) ----------

// Required machine-assertion keys per global script. A record missing any of
// these keys is nonconforming regardless of what its disposition claims.
export const GLOBAL_REQUIRED_ASSERTION_KEYS: Readonly<Record<string, readonly string[]>> = Object.freeze({
  'UAT-G00': ['manifest_entry_count', 'checklist_row_count', 'execution_blocked_row_count', 'workflow_activation_state', 'manifest_hash_bound'],
  'UAT-G01': ['workflow_status_blocked', 'activation_blocked_flag', 'blocking_reason_nonempty', 'stage_row_count', 'no_completion_by_generation'],
  'UAT-G02': ['missing_document_id_set', 'no_approval_implication'],
  'UAT-G03': ['recalculation_deterministic', 'no_required_row_omitted', 'required_classes_represented'],
  'UAT-G04': ['immutable_package_identity_stable', 'no_duplicate_mutable_package_state'],
  'UAT-G05': ['approval_simulation_no_unblock', 'no_production_authorization'],
  'UAT-G06': ['fresh_fixture_no_current_consent', 'consent_required_before_progression', 'no_consent_negative_path_no_mutation'],
  'UAT-G07': ['package_contents_exact', 'internal_only_absent', 'wrong_contractor_denied'],
  'UAT-G08': ['signing_requires_consent_intent', 'omitted_checkbox_controlled_failure', 'final_execution_states_exact'],
  'UAT-G09': ['countersign_after_contractor_execution', 'envelope_document_counts_match', 'blockers_unchanged_unless_lifecycle_changed'],
  'UAT-G10': ['short_reason_controlled_validation', 'valid_decline_terminal', 'terminal_replay_non_signable', 'no_signature_completion_event'],
  'UAT-G11': ['independent_verification_required', 'self_verification_rejected', 'quarantined_fixture_not_accepted'],
  'UAT-G12': ['g12_matrix_complete'],
  'UAT-G13': ['inactive_read_allowed', 'inactive_write_denied', 'no_partial_event_row'],
  'UAT-G14': ['mutation_probes_fail_closed', 'positive_credit_probe_succeeds', 'negative_transactions_rolled_back', 'no_probe_state_persists']
});

// Required machine-assertion keys for every execution-gate record
// (blueprint section 3.2 items 1-7 machine-keyed).
export const EG_REQUIRED_ASSERTION_KEYS: readonly string[] = Object.freeze([
  'checklist_documents_exact',
  'blocking_state_matches',
  'probe_surface_capture_complete',
  'surface_read_access_operational',
  'contractor_boundary_structural',
  'evidence_artifact_present'
]);

// Canonical g14 effect-class -> probe-id fragment mapping (validation-side
// contract the evidence emitter must satisfy). For each applicable canon
// class of a consequential-mutation gate, exactly one g14_cross_reference
// assertion whose observed probeId carries the class fragment must exist —
// per-class verification, never existential key-presence.
export const G14_CLASS_PROBE_FRAGMENT_MAP: Readonly<Record<string, string>> = Object.freeze({
  equipment_assignment_activation: 'equipment-assignment-activation',
  contractor_activation: 'contractor-activation',
  contract_execution: 'contract-execution',
  settlement_posting: 'settlement-posting-block',
  settlement_deduction: 'negative-settlement-deduction',
  ancillary_authorization: 'ancillary-charge-authorization',
  title_transfer: 'title-transfer-event'
});

// EG gates whose consequential mutation class requires a UAT-G14 cross-reference.
export const G14_CROSS_REFERENCE_EFFECTS: readonly string[] = Object.freeze([
  'contract_execution',
  'contractor_activation',
  'equipment_assignment_activation',
  'settlement_posting',
  'settlement_deduction',
  'ancillary_authorization',
  'title_transfer'
]);

// ---------- main validator ----------

interface ValidationState {
  findings: R24Finding[];
  artifactsRecomputed: number;
  probe: ArtifactProbe;
  now: Date;
  g14ApplicableScriptIds: ReadonlySet<string> | null;
  g14ExpectedClassesByScriptId: ReadonlyMap<string, readonly string[]> | null;
  // BRANCH-AUTH-2: the authoritative release-doctrine ref, supplied externally.
  // Null means the provenance chain is unverifiable and everything depending
  // on it fails closed — the operator-supplied branch can never prove itself.
  expectedBranch: string | null;
}

function addFinding(state: ValidationState, family: R24CheckFamily, detail: string, waivable = false): void {
  state.findings.push({ family, detail, waivable });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function isNonNegativeInteger(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0;
}

function nonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

// Recompute one artifact reference against bytes on disk. Returns true when
// the artifact exists and hash/length match exactly.
function verifyArtifactRef(
  state: ValidationState,
  family: R24CheckFamily,
  ref: unknown,
  label: string
): ref is ArtifactRef {
  if (!isRecord(ref)) {
    addFinding(state, family, `${label}: artifact reference is not an object`);
    return false;
  }
  let shapeOk = true;
  if (!nonEmptyString(ref.path)) { addFinding(state, family, `${label}: artifact path missing`); shapeOk = false; }
  if (!isHex64(ref.sha256)) { addFinding(state, family, `${label}: sha256 is not lowercase 64-hex`); shapeOk = false; }
  if (!isPositiveInteger(ref.byteLength)) { addFinding(state, family, `${label}: byteLength is not a positive integer`); shapeOk = false; }
  if (!nonEmptyString(ref.contentType)) { addFinding(state, family, `${label}: contentType missing`); shapeOk = false; }
  if (!shapeOk) return false;
  const typedRef = ref as unknown as ArtifactRef;
  if (/^([a-zA-Z]:[\\/]|\\\\|\/)/.test(typedRef.path) || typedRef.path.split(/[\\/]/).includes('..')) {
    addFinding(state, family, `${label}: artifact path escapes the package (absolute or traversal)`);
    return false;
  }
  const bytes = state.probe.readArtifact(typedRef.path);
  if (bytes === null) {
    addFinding(state, family, `${label}: referenced artifact '${typedRef.path}' is missing from the package`);
    return false;
  }
  state.artifactsRecomputed += 1;
  const recomputed = sha256Hex(bytes);
  if (recomputed !== typedRef.sha256) {
    addFinding(state, family, `${label}: sha256 mismatch for '${typedRef.path}' (recorded ${typedRef.sha256.slice(0, 12)}…, recomputed ${recomputed.slice(0, 12)}…)`);
    return false;
  }
  if (bytes.length !== typedRef.byteLength) {
    addFinding(state, family, `${label}: byteLength mismatch for '${typedRef.path}' (recorded ${typedRef.byteLength}, actual ${bytes.length})`);
    return false;
  }
  return true;
}

// ---------- individual check families ----------

function checkSchema(state: ValidationState, rollup: Record<string, unknown>): void {
  const family: R24CheckFamily = 'R24-SCHEMA';
  if (rollup.schema !== ROLLUP_SCHEMA) addFinding(state, family, `schema is not exactly '${ROLLUP_SCHEMA}'`);
  if (rollup.artifactType !== ROLLUP_ARTIFACT_TYPE) addFinding(state, family, `artifactType is not exactly '${ROLLUP_ARTIFACT_TYPE}'`);
  if (!isRfc3339(rollup.generatedAt)) addFinding(state, family, 'generatedAt is not RFC3339');
  if (!isUuid(rollup.runId)) addFinding(state, family, 'runId is not a lowercase UUID');
  if (rollup.syntheticDevelopmentEvidenceOnly !== true) addFinding(state, family, 'syntheticDevelopmentEvidenceOnly must be exactly true');
  if (rollup.productionAuthorization !== false) addFinding(state, family, 'productionAuthorization must be exactly false');
  if (!isRecord(rollup.freeze)) addFinding(state, family, 'freeze block missing');
  if (!isRecord(rollup.database)) addFinding(state, family, 'database block missing');
  if (!isRecord(rollup.harnessProvenance)) addFinding(state, family, 'harnessProvenance block missing');
  if (!isRecord(rollup.servingEnvironment)) addFinding(state, family, 'servingEnvironment block missing');
  if (!isRecord(rollup.subjects)) addFinding(state, family, 'subjects block missing');
  if (!Array.isArray(rollup.scriptRecords)) addFinding(state, family, 'scriptRecords is not an array');
  if (!isRecord(rollup.g12Evidence)) addFinding(state, family, 'g12Evidence block missing');
  if (!isRecord(rollup.negativeMatrix)) addFinding(state, family, 'negativeMatrix block missing');
  if (!isRecord(rollup.boundary)) addFinding(state, family, 'boundary block missing');
  if (!isRecord(rollup.ciGateLinkage)) addFinding(state, family, 'ciGateLinkage block missing');
  if (!Array.isArray(rollup.waivers)) addFinding(state, family, 'waivers is not an array');
  if (!isRecord(rollup.scopeWording)) addFinding(state, family, 'scopeWording block missing — CTO binding freeze-verdict scope wording is required');
}

function checkFreeze(state: ValidationState, rollup: Record<string, unknown>): string | null {
  const family: R24CheckFamily = 'R24-FREEZE';
  const freeze = rollup.freeze;
  if (!isRecord(freeze)) return null;
  let commit: string | null = null;
  if (!isSha40(freeze.rcCommitSha)) {
    addFinding(state, family, 'freeze.rcCommitSha is not lowercase 40-hex');
  } else {
    commit = freeze.rcCommitSha;
  }
  if (freeze.checkoutSha !== freeze.rcCommitSha) addFinding(state, family, 'checkoutSha does not equal rcCommitSha — UAT checkout must be exactly the freeze commit');
  if (freeze.checkoutCleanAtStart !== true) addFinding(state, family, 'checkout was not clean at start');
  if (freeze.shallowRepository !== false) addFinding(state, family, 'shallow repository used for freeze execution');
  if (!nonEmptyString(freeze.integrationBranch)) addFinding(state, family, 'integrationBranch missing');
  // BRANCH-AUTH-2 — the declared integration branch must equal the externally
  // supplied authoritative doctrine ref; absence of the external ref fails
  // closed because self-declared provenance is circular.
  if (state.expectedBranch === null) {
    addFinding(state, family, 'authoritative expected-branch input absent — release-ref provenance is circular and never produces a passing verdict');
  } else if (nonEmptyString(freeze.integrationBranch) && freeze.integrationBranch !== state.expectedBranch) {
    addFinding(state, family, `freeze integrationBranch '${String(freeze.integrationBranch)}' does not match the authoritative release ref '${state.expectedBranch}' — wrong-branch evidence never attests the release candidate`);
  }
  if (!isRfc3339(freeze.executionStartedAt) || !isRfc3339(freeze.executionFinishedAt)) {
    addFinding(state, family, 'execution timestamps missing or malformed');
  } else if (Date.parse(freeze.executionStartedAt as string) > Date.parse(freeze.executionFinishedAt as string)) {
    addFinding(state, family, 'executionStartedAt is after executionFinishedAt');
  }
  if (!nonEmptyString(freeze.executorLane)) addFinding(state, family, 'executorLane missing');
  if (!Array.isArray(freeze.operatorRoles) || freeze.operatorRoles.length === 0 || !freeze.operatorRoles.every(nonEmptyString)) {
    addFinding(state, family, 'operatorRoles missing or empty');
  }
  return commit;
}

function checkDatabase(state: ValidationState, rollup: Record<string, unknown>, freezeCommit: string | null): void {
  const family: R24CheckFamily = 'R24-DB';
  const database = rollup.database;
  if (!isRecord(database)) return;
  if (database.hostClass !== 'loopback') addFinding(state, family, 'database hostClass is not loopback');
  const dbNameError = typeof database.dbName === 'string' ? rcDatabaseNameError(database.dbName, freezeCommit, rollup.runId) : 'database name is not a string';
  if (dbNameError !== null) {
    addFinding(state, family, `database name '${String(database.dbName)}' is not a valid disposable run-bound RC database name: ${dbNameError}`);
  }
  if (database.freshDisposable !== true) addFinding(state, family, 'database is not marked freshly disposable');
  if (database.priorLifecycle !== 'created_for_this_run') addFinding(state, family, 'database priorLifecycle is not created_for_this_run');
  const provisioning = database.provisioning;
  if (!isRecord(provisioning)) {
    addFinding(state, family, 'provisioning block missing');
    return;
  }
  verifyArtifactRef(state, family, provisioning.transcriptRef, 'provisioning.transcriptRef');
  if (!nonEmptyString(provisioning.migrationCommandFamily)) addFinding(state, family, 'migration command family missing');
  if (!nonEmptyString(provisioning.seedCommandFamily)) addFinding(state, family, 'seed command family missing');
  if (!isRfc3339(provisioning.migrationStartedAt) || !isRfc3339(provisioning.migrationFinishedAt) || !isRfc3339(provisioning.seedFinishedAt)) {
    addFinding(state, family, 'provisioning timestamps missing or malformed');
  } else if (
    Date.parse(provisioning.migrationStartedAt as string) > Date.parse(provisioning.migrationFinishedAt as string)
    || Date.parse(provisioning.migrationFinishedAt as string) > Date.parse(provisioning.seedFinishedAt as string)
  ) {
    addFinding(state, family, 'provisioning timestamps out of order (migration start/finish/seed finish)');
  }
  const manifest = provisioning.migrationManifest;
  if (!isRecord(manifest)) {
    addFinding(state, family, 'migration manifest missing');
  } else {
    if (manifest.schemaVersion !== 1) addFinding(state, family, 'migration manifest schemaVersion is not 1');
    if (!isSha40(manifest.commitSha)) addFinding(state, family, 'migration manifest commitSha malformed');
    else if (freezeCommit !== null && manifest.commitSha !== freezeCommit) addFinding(state, family, 'migration manifest commit does not equal the freeze commit');
    if (!isHex64(manifest.canonicalSha256)) addFinding(state, family, 'migration manifest canonicalSha256 malformed');
    if (!isPositiveInteger(manifest.entryCount)) addFinding(state, family, 'migration manifest entryCount is not a positive integer');
    if (!nonEmptyString(manifest.headFilename)) addFinding(state, family, 'migration manifest headFilename missing');
  }
  const rows = provisioning.databaseRows;
  if (!isRecord(rows)) {
    addFinding(state, family, 'database rows block missing');
  } else {
    verifyArtifactRef(state, family, rows.rowsRef, 'databaseRows.rowsRef');
    if (!isPositiveInteger(rows.rowCount)) addFinding(state, family, 'databaseRows.rowCount is not positive');
    if (!isHex64(rows.rowsSha256)) addFinding(state, family, 'databaseRows.rowsSha256 malformed');
    const comparison = rows.comparison;
    if (!isRecord(comparison)) {
      addFinding(state, family, 'databaseRows.comparison missing — full manifest equality is required, latest-only checks are insufficient');
    } else {
      for (const key of ['missingAppliedMigrations', 'unexpectedAppliedMigrations', 'mismatchedMigrationHashes'] as const) {
        if (!Array.isArray(comparison[key]) || (comparison[key] as unknown[]).length !== 0) {
          addFinding(state, family, `databaseRows.comparison.${key} is not an empty array — migration manifest mismatch`);
        }
      }
    }
  }
  verifyArtifactRef(state, family, provisioning.seedSummaryRef, 'provisioning.seedSummaryRef');
  const counts = provisioning.requiredCounts;
  if (!isRecord(counts)) {
    addFinding(state, family, 'requiredCounts missing');
  } else {
    if (!isPositiveInteger(counts.organizations)) addFinding(state, family, 'seed organizations count is not positive');
    if (!isPositiveInteger(counts.syntheticContractors)) addFinding(state, family, 'seed synthetic contractor count is zero or missing — non-vacuous seed proof required');
    if (counts.legalManifestEntries !== 49) addFinding(state, family, 'seed legal manifest entries must be exactly 49');
    if (!isPositiveInteger(counts.syntheticUsers)) addFinding(state, family, 'seed synthetic users count is not positive');
  }
  const canaries = database.canaries;
  if (!isRecord(canaries)) {
    addFinding(state, family, 'canaries missing');
  } else {
    if (canaries.zeroNonSyntheticContractors !== true) addFinding(state, family, 'canary zeroNonSyntheticContractors is not true');
    if (canaries.organizationPresent !== true) addFinding(state, family, 'canary organizationPresent is not true');
    if (canaries.syntheticEmailDomainOnly !== true) addFinding(state, family, 'canary syntheticEmailDomainOnly is not true');
    if (canaries.appEnvProduction !== false) addFinding(state, family, 'canary appEnvProduction is not false');
  }
  const disposal = database.disposal;
  if (!isRecord(disposal) || typeof disposal.quarantinedForReview !== 'boolean') {
    addFinding(state, family, 'disposal lifecycle state missing');
  } else if (!(disposal.destroyedAt === null || isRfc3339(disposal.destroyedAt))) {
    addFinding(state, family, 'disposal.destroyedAt malformed');
  }
}

function checkHarnessProvenance(state: ValidationState, rollup: Record<string, unknown>, freezeCommit: string | null): void {
  const family: R24CheckFamily = 'R24-HARNESS';
  const harness = rollup.harnessProvenance;
  if (!isRecord(harness)) return;
  if (harness.schema !== 'uat-harness-v2-provenance/1') addFinding(state, family, 'harness provenance schema is not uat-harness-v2-provenance/1 — v1-harness dependence is fail-closed');
  verifyArtifactRef(state, family, harness.provenanceRef, 'harnessProvenance.provenanceRef');
  const checkout = harness.checkout;
  if (!isRecord(checkout)) {
    addFinding(state, family, 'harness checkout block missing');
  } else {
    if (!isSha40(checkout.sha)) addFinding(state, family, 'harness checkout sha malformed');
    else if (freezeCommit !== null && checkout.sha !== freezeCommit) addFinding(state, family, 'harness checkout commit does not equal the freeze commit');
    if (checkout.cleanAtStart !== true) addFinding(state, family, 'harness checkout was not clean at start');
    if (checkout.shallowRepository !== false) addFinding(state, family, 'harness checkout was shallow');
    if (!nonEmptyString(checkout.branch)) addFinding(state, family, 'harness checkout branch missing');
  }
  const files = harness.files;
  if (!isRecord(files)) {
    addFinding(state, family, 'harness files block missing');
  } else {
    const core = files.coreHarness;
    if (!isRecord(core) || core.path !== 'lane-evidence/atlas/uat-execution/harness/harness2.mjs' || !isHex64(core.sha256)) {
      addFinding(state, family, 'core harness file pin missing or wrong path');
    }
    if (!Array.isArray(files.drivers) || files.drivers.length === 0) {
      addFinding(state, family, 'no contributing driver is hash-listed — unpinned evidence code is fail-closed');
    } else {
      for (const [index, driver] of (files.drivers as unknown[]).entries()) {
        if (!isRecord(driver) || !nonEmptyString(driver.path) || !isHex64(driver.sha256) || !nonEmptyString(driver.role)) {
          addFinding(state, family, `drivers[${index}] is not individually hash-listed with a role`);
        }
      }
    }
    if (!Array.isArray(files.emitters) || files.emitters.length === 0) {
      addFinding(state, family, 'no emitter is hash-listed');
    } else {
      for (const [index, emitter] of (files.emitters as unknown[]).entries()) {
        if (!isRecord(emitter) || !nonEmptyString(emitter.path) || !isHex64(emitter.sha256)) {
          addFinding(state, family, `emitters[${index}] is not hash-listed`);
        }
      }
    }
    const canon = files.canonInputs;
    if (!Array.isArray(canon)) {
      addFinding(state, family, 'canon inputs missing');
    } else {
      const canonPaths = canon.map((entry) => isRecord(entry) ? String(entry.path ?? '') : '');
      for (const required of ['eg-meta.json', 'eg-sections.json', 'synthetic-evidence.pdf']) {
        if (!canonPaths.some((entry) => entry.endsWith(required))) {
          addFinding(state, family, `canon input '${required}' is not hash-listed`);
        }
      }
      for (const [index, entry] of canon.entries()) {
        if (!isRecord(entry) || !isHex64(entry.sha256)) addFinding(state, family, `canonInputs[${index}] is not hash-bound`);
      }
    }
    const contract = files.uatContract;
    if (!isRecord(contract) || contract.path !== 'docs/phase11-execution-gate-uat-scripts.md' || !isHex64(contract.sha256)) {
      addFinding(state, family, 'UAT contract file pin missing or wrong path');
    }
  }
  const scans = harness.scans;
  if (!isRecord(scans)) {
    addFinding(state, family, 'harness scans block missing');
  } else {
    verifyArtifactRef(state, family, scans.harnessScanRef, 'harness scans reference');
    if (scans.result !== 'pass') addFinding(state, family, 'harness scan result is not pass');
    if (scans.v1ImportCount !== 0) addFinding(state, family, 'v1 import count is nonzero — v1-harness dependence is fail-closed');
    if (scans.forbiddenLiteralCount !== 0) addFinding(state, family, 'forbidden emission-metadata literal count is nonzero');
  }
}

function checkServingEnvironment(state: ValidationState, rollup: Record<string, unknown>): void {
  const family: R24CheckFamily = 'R24-SERVER';
  const serving = rollup.servingEnvironment;
  if (!isRecord(serving)) return;
  if (!nonEmptyString(serving.baseUrl)) {
    addFinding(state, family, 'baseUrl missing');
  } else if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/.test(serving.baseUrl)) {
    addFinding(state, family, 'baseUrl is not loopback');
  }
  if (!nonEmptyString(serving.nodeVersion)) addFinding(state, family, 'nodeVersion missing');
  if (!nonEmptyString(serving.platform)) addFinding(state, family, 'platform missing');
  if (!isRfc3339(serving.serverStartedAt)) addFinding(state, family, 'serverStartedAt malformed');
  if (serving.readinessStatus !== 200) addFinding(state, family, 'readiness probe did not return HTTP 200');
  verifyArtifactRef(state, family, serving.requestServerAttestationRef, 'request-server attestation');
  const creds = serving.controlledCredentialsPresent;
  if (!isRecord(creds)) {
    addFinding(state, family, 'controlledCredentialsPresent block missing');
  } else {
    if (creds.DATABASE_URL_SYSTEM !== false) addFinding(state, family, 'DATABASE_URL_SYSTEM present in request serving — controlled credential boundary violated');
    if (creds.MIGRATION_DATABASE_URL !== false) addFinding(state, family, 'MIGRATION_DATABASE_URL present in request serving — controlled credential boundary violated');
  }
  if (serving.negativeStartupProbesPassed !== true) addFinding(state, family, 'negative startup probes did not pass — fail-closed startup under controlled credentials unproven');
}

function checkSubjects(state: ValidationState, rollup: Record<string, unknown>): void {
  const family: R24CheckFamily = 'R24-SUBJECTS';
  const subjects = rollup.subjects;
  if (!isRecord(subjects)) return;
  if (!isUuid(subjects.organizationId)) addFinding(state, family, 'organizationId missing or malformed');
  if (!isUuid(subjects.ownerUserId)) addFinding(state, family, 'ownerUserId missing or malformed');
  if (!isUuid(subjects.contractorUserId)) addFinding(state, family, 'contractorUserId missing or malformed');
  const retired = new Set<string>(RETIRED_ATLAS_REHEARSAL_IDS);
  const checkRetired = (value: unknown, label: string) => {
    if (typeof value === 'string' && retired.has(value.toLowerCase())) {
      addFinding(state, family, `${label} reuses retired Atlas rehearsal constant ${value} — state reuse is fail-closed`);
    }
  };
  checkRetired(subjects.organizationId, 'organizationId');
  checkRetired(subjects.ownerUserId, 'ownerUserId');
  checkRetired(subjects.contractorUserId, 'contractorUserId');
  if (!Array.isArray(subjects.contractors) || (subjects.contractors as unknown[]).length === 0) {
    addFinding(state, family, 'no synthetic contractor subjects recorded');
  } else {
    for (const [index, contractor] of (subjects.contractors as unknown[]).entries()) {
      if (!isRecord(contractor)) { addFinding(state, family, `contractors[${index}] malformed`); continue; }
      if (!isUuid(contractor.contractorId)) addFinding(state, family, `contractors[${index}].contractorId malformed`);
      checkRetired(contractor.contractorId, `contractors[${index}].contractorId`);
      if (!nonEmptyString(contractor.legalName)) addFinding(state, family, `contractors[${index}].legalName missing`);
      if (contractor.synthetic !== true) addFinding(state, family, `contractors[${index}] is not marked synthetic`);
      if (contractor.discoveredAtRuntime !== true) addFinding(state, family, `contractors[${index}] was not discovered at runtime`);
    }
  }
  if (!Array.isArray(subjects.chains) || (subjects.chains as unknown[]).length === 0) {
    addFinding(state, family, 'no execution chains recorded');
  } else {
    const modes = new Set<string>();
    for (const [index, chain] of (subjects.chains as unknown[]).entries()) {
      if (!isRecord(chain)) { addFinding(state, family, `chains[${index}] malformed`); continue; }
      if (!nonEmptyString(chain.chainId)) addFinding(state, family, `chains[${index}].chainId missing`);
      if (!['complete', 'decline', 'suspend_then_consent'].includes(String(chain.mode))) {
        addFinding(state, family, `chains[${index}].mode '${String(chain.mode)}' out of domain`);
      } else {
        modes.add(String(chain.mode));
      }
      for (const key of ['contractInstanceId', 'workflowInstanceId'] as const) {
        if (!isUuid(chain[key])) addFinding(state, family, `chains[${index}].${key} malformed`);
        checkRetired(chain[key], `chains[${index}].${key}`);
      }
      for (const key of ['envelopeId', 'recipientId', 'signingSessionId'] as const) {
        if (chain[key] !== null && !isUuid(chain[key])) addFinding(state, family, `chains[${index}].${key} malformed`);
        checkRetired(chain[key], `chains[${index}].${key}`);
      }
      if (chain.generatedDuringRun !== true) addFinding(state, family, `chains[${index}] was not generated during the freeze run`);
    }
    if (!modes.has('complete')) addFinding(state, family, 'no complete-mode chain recorded — complete-chain objects must be generated during the freeze run');
  }
}

interface ParsedScriptRecord extends ScriptRecord {
  _index: number;
}

function parseAndCheckInventory(
  state: ValidationState,
  rollup: Record<string, unknown>
): ParsedScriptRecord[] {
  const family: R24CheckFamily = 'R24-INVENTORY';
  const raw = rollup.scriptRecords;
  if (!Array.isArray(raw)) return [];
  const ids = raw.map((entry) => isRecord(entry) ? String(entry.scriptId ?? '') : '');
  const seen = new Set<string>();
  const duplicates = new Set<string>();
  for (const id of ids) {
    if (seen.has(id)) duplicates.add(id);
    seen.add(id);
  }
  for (const id of duplicates) {
    addFinding(state, family, `duplicate script record '${id}' — count-stable duplication does not satisfy the inventory`);
  }
  if (ids.length !== EXPECTED_SCRIPT_IDS.length) {
    addFinding(state, family, `script record count is ${ids.length}, expected exactly ${EXPECTED_SCRIPT_IDS.length}`);
  }
  const expectedSet = new Set<string>(EXPECTED_SCRIPT_IDS);
  for (const missing of EXPECTED_SCRIPT_IDS.filter((id) => !seen.has(id))) {
    addFinding(state, family, `missing required script record '${missing}'`);
  }
  for (const extra of ids.filter((id) => !expectedSet.has(id))) {
    addFinding(state, family, `unexpected script record '${extra}' outside the canonical inventory`);
  }
  const records: ParsedScriptRecord[] = [];
  for (const [index, entry] of raw.entries()) {
    if (!isRecord(entry)) {
      addFinding(state, family, `scriptRecords[${index}] is not an object`);
      continue;
    }
    const id = String(entry.scriptId ?? '');
    const expectedFamily = id.startsWith('UAT-') ? 'global' : 'execution_gate';
    if (entry.family !== expectedFamily) {
      addFinding(state, family, `script '${id}' family '${String(entry.family)}' does not match expected '${expectedFamily}'`);
    }
    records.push({ ...(entry as unknown as ScriptRecord), _index: index });
  }
  return records;
}

function checkRecords(
  state: ValidationState,
  rollup: Record<string, unknown>,
  records: ParsedScriptRecord[],
  freezeCommit: string | null,
  runId: unknown
): void {
  const family: R24CheckFamily = 'R24-RECORDS';
  for (const record of records) {
    const label = `script '${record.scriptId}'`;
    if (freezeCommit !== null && record.rcCommitSha !== freezeCommit) {
      addFinding(state, family, `${label}: record commit does not equal the freeze commit — wrong-commit evidence is never waivable`);
    }
    if (typeof runId === 'string' && record.runId !== runId) {
      addFinding(state, family, `${label}: record runId does not equal the rollup runId`);
    }
    if (!nonEmptyString(record.executorIdentity)) addFinding(state, family, `${label}: executor identity missing`);
    if (!nonEmptyString(record.title)) addFinding(state, family, `${label}: title missing`);
    if (!['MGMT-LEGAL', 'MGMT-OPS', 'CONTRACTOR-UAT', 'EVIDENCE', 'DATABASE-UAT', 'MIXED'].includes(String(record.executorRole))) {
      addFinding(state, family, `${label}: executor role '${String(record.executorRole)}' out of domain`);
    }
    if (!isRfc3339(record.startedAt) || !isRfc3339(record.finishedAt)) {
      addFinding(state, family, `${label}: timestamps missing or malformed`);
    } else if (Date.parse(record.startedAt) > Date.parse(record.finishedAt)) {
      addFinding(state, family, `${label}: startedAt after finishedAt`);
    }
    if (record.environmentRef !== 'rollup.servingEnvironment') addFinding(state, family, `${label}: environmentRef is not the rollup serving environment`);
    if (record.databaseRef !== 'rollup.database') addFinding(state, family, `${label}: databaseRef is not the rollup database block`);
    if (record.nonAuthorizationWordingPresent !== true) addFinding(state, family, `${label}: required non-authorization wording absent`);
    if (record.syntheticOnly !== true) addFinding(state, family, `${label}: syntheticOnly flag absent`);
    if (record.secretsScanPassed !== true) addFinding(state, family, `${label}: secrets scan did not pass`);
    if (record.productionApprovalClaimsPresent !== false) addFinding(state, family, `${label}: production-approval language present in evidence`);
    if (record.disposition === 'NOT_RUN') {
      addFinding(state, family, `${label}: disposition NOT_RUN — never machine-waivable`);
    }
    if (!['PASS', 'FAIL', 'BLOCKED_FIXTURE_GAP', 'WAIVED', 'NOT_RUN'].includes(String(record.disposition))) {
      addFinding(state, family, `${label}: disposition '${String(record.disposition)}' out of domain`);
    }
    if (!isRecord(record.objectIds)) {
      addFinding(state, family, `${label}: objectIds missing`);
    } else {
      for (const [key, value] of Object.entries(record.objectIds)) {
        if (typeof value === 'string' && RETIRED_ATLAS_REHEARSAL_IDS.includes(value.toLowerCase())) {
          addFinding(state, family, `${label}: objectIds.${key} reuses retired Atlas rehearsal constant ${value}`);
        }
      }
    }
    if (!Array.isArray(record.evidenceRefs) || record.evidenceRefs.length === 0) {
      if (record.disposition === 'PASS') {
        addFinding(state, family, `${label}: passing record has zero evidence references — nonconforming`);
      }
    } else {
      for (const [refIndex, ref] of record.evidenceRefs.entries()) {
        verifyArtifactRef(state, family, ref, `${label} evidenceRefs[${refIndex}]`);
      }
    }
    if (!Array.isArray(record.assertions) || (record.disposition === 'PASS' && record.assertions.length === 0)) {
      addFinding(state, family, `${label}: zero assertions — validation is not self-attestation`);
    }
  }
}

function checkAssertions(state: ValidationState, records: ParsedScriptRecord[]): void {
  const family: R24CheckFamily = 'R24-ASSERTIONS';
  for (const record of records) {
    const label = `script '${record.scriptId}'`;
    if (!Array.isArray(record.assertions)) continue;
    const keysPresent = new Set<string>();
    for (const [assertionIndex, assertion] of record.assertions.entries()) {
      const assertionLabel = `${label} assertions[${assertionIndex}]`;
      if (!isRecord(assertion)) { addFinding(state, family, `${assertionLabel} malformed`); continue; }
      if (!nonEmptyString(assertion.key)) { addFinding(state, family, `${assertionLabel} key missing`); continue; }
      keysPresent.add(assertion.key);
      if (!['eq', 'neq', 'gte', 'lte', 'contains', 'not_contains', 'exact_set', 'regex', 'hash_eq', 'count_eq'].includes(String(assertion.comparator))) {
        addFinding(state, family, `${assertionLabel} ('${assertion.key}'): comparator '${String(assertion.comparator)}' out of domain`);
        continue;
      }
      const recomputed = evaluateAssertionComparator(
        assertion.comparator as AssertionComparator,
        assertion.expected,
        assertion.observed
      );
      if (recomputed !== assertion.pass) {
        addFinding(state, family, `${assertionLabel} ('${assertion.key}'): claimed pass=${String(assertion.pass)} but machine recomputation yields ${String(recomputed)} — validation is not self-attestation`);
      }
      if (recomputed === false && record.disposition === 'PASS') {
        const waivable = record.family === 'execution_gate' && record.failureClass === 'cosmetic';
        addFinding(state, family, `${assertionLabel} ('${assertion.key}'): assertion evaluates false under a PASS disposition`, waivable);
      }
      if (isVacuousObservation(assertion.observed)) {
        addFinding(state, family, `${assertionLabel} ('${assertion.key}'): vacuous observed value — a count, state enum, error class, hash, id set, or machine-inspectable text is required`);
      }
      if (assertion.evidenceRef !== null) {
        verifyArtifactRef(state, family, assertion.evidenceRef, `${assertionLabel} evidenceRef`);
      }
    }
    if (record.disposition === 'PASS') {
      if (record.family === 'global') {
        const required = GLOBAL_REQUIRED_ASSERTION_KEYS[record.scriptId] ?? [];
        for (const key of required) {
          if (!keysPresent.has(key)) {
            addFinding(state, family, `${label}: required machine assertion key '${key}' missing — presence of a pass string is not sufficient`);
          }
        }
      } else {
        for (const key of EG_REQUIRED_ASSERTION_KEYS) {
          if (!keysPresent.has(key)) {
            addFinding(state, family, `${label}: required execution-gate assertion key '${key}' missing`);
          }
        }
        // Blueprint section 3.2 item 5: gates covering consequential
        // mutations must cross-reference the applicable UAT-G14 negative
        // mutation probe PER CLASS. Applicability and the expected class set
        // are canon-derived and injected by the caller; absence fails closed.
        // Existential key-presence is not sufficient: multi-class gates must
        // carry exactly one distinct cross-reference per applicable class —
        // partial coverage under a present key is the under-measurement
        // artifact class this repair exists to eliminate.
        if (state.g14ApplicableScriptIds !== null && state.g14ApplicableScriptIds.has(record.scriptId)) {
          const crossRefs = record.assertions.filter((a) => isRecord(a) && a.key === 'g14_cross_reference');
          if (crossRefs.length === 0) {
            addFinding(state, family, `${label}: consequential-mutation gate lacks the required 'g14_cross_reference' assertion`);
          } else if (state.g14ExpectedClassesByScriptId === null || !state.g14ExpectedClassesByScriptId.has(record.scriptId)) {
            addFinding(state, family, `${label}: per-class g14 verification impossible — canon-derived class expectations not injected for this script; key-presence alone can never satisfy the cross-reference requirement`);
          } else {
            const expectedClasses = state.g14ExpectedClassesByScriptId.get(record.scriptId) ?? [];
            const expectedFragments = expectedClasses
              .map((cls) => G14_CLASS_PROBE_FRAGMENT_MAP[cls])
              .filter((fragment): fragment is string => typeof fragment === 'string');
            for (const cls of expectedClasses) {
              if (G14_CLASS_PROBE_FRAGMENT_MAP[cls] === undefined) {
                addFinding(state, family, `${label}: canon class '${cls}' has no validation-side probe-fragment mapping — applicability canon drifted ahead of the validation contract`);
              }
            }
            for (const fragment of expectedFragments) {
              const matching = crossRefs.filter((a) => typeof a.observed === 'string' && a.observed.includes(fragment));
              if (matching.length === 0) {
                addFinding(state, family, `${label}: no g14_cross_reference assertion covers probe fragment '${fragment}' — per-class evidence incomplete even though the key is present`);
              } else if (matching.length > 1) {
                addFinding(state, family, `${label}: probe fragment '${fragment}' covered by ${matching.length} g14_cross_reference assertions — duplication is evidence-shaped inflation`);
              }
            }
            if (expectedFragments.length > 0 && crossRefs.length !== expectedFragments.length) {
              addFinding(state, family, `${label}: g14_cross_reference assertion count ${crossRefs.length} does not equal applicable-class count ${expectedFragments.length} — per-class totality required`);
            }
            for (const a of crossRefs) {
              const observed = typeof a.observed === 'string' ? a.observed : '';
              if (observed.length > 0 && !expectedFragments.some((fragment) => observed.includes(fragment))) {
                addFinding(state, family, `${label}: g14_cross_reference observed '${observed.slice(0, 80)}' covers no applicable canon class — extraneous or substituted probe evidence`);
              }
            }
          }
        }
      }
    }
    if (record.disposition === 'BLOCKED_FIXTURE_GAP') {
      if (record.family !== 'execution_gate') {
        addFinding(state, family, `${label}: fixture-gap disposition on a global script — never lawful`);
      } else if (!keysPresent.has('fixture_gap_named')) {
        addFinding(state, family, `${label}: BLOCKED_FIXTURE_GAP without the machine-checkable 'fixture_gap_named' assertion — blanket not-applicable is invalid`);
      }
    }
  }
}

function checkNegativeMatrix(state: ValidationState, rollup: Record<string, unknown>, records: ParsedScriptRecord[]): void {
  const family: R24CheckFamily = 'R24-NEGATIVES';
  const matrix = rollup.negativeMatrix;
  if (!isRecord(matrix)) return;
  if (!isPositiveInteger(matrix.applicableProbeCount) && matrix.applicableProbeCount !== 0) {
    addFinding(state, family, 'applicableProbeCount malformed');
  }
  if (!isNonNegativeInteger(matrix.passedProbeCount)) addFinding(state, family, 'passedProbeCount malformed');
  if (matrix.failedProbeCount !== 0) addFinding(state, family, 'failed negative probes present — zero failures required');
  if (matrix.missingRequiredProbeCount !== 0) addFinding(state, family, 'required negative probes missing — blanket non-applicability is invalid');
  if (typeof matrix.applicableProbeCount === 'number' && typeof matrix.passedProbeCount === 'number'
    && matrix.passedProbeCount !== matrix.applicableProbeCount) {
    addFinding(state, family, `passed probe count ${matrix.passedProbeCount} does not cover applicable count ${matrix.applicableProbeCount}`);
  }
  if (!Array.isArray(matrix.probes)) {
    addFinding(state, family, 'negative probe summary array missing');
  }
  // Per-record negative results machine re-verification: pass flags must be
  // honest string equality and evidence refs must resolve.
  for (const record of records) {
    if (!Array.isArray(record.negativeResults)) continue;
    for (const [index, negative] of record.negativeResults.entries()) {
      const label = `script '${record.scriptId}' negativeResults[${index}]`;
      if (!isRecord(negative)) { addFinding(state, family, `${label} malformed`); continue; }
      if (!nonEmptyString(negative.probeId)) addFinding(state, family, `${label} probeId missing`);
      const recomputed = typeof negative.expected === 'string'
        && typeof negative.observed === 'string'
        && negative.expected === negative.observed;
      if (negative.pass !== recomputed) {
        addFinding(state, family, `${label}: claimed pass=${String(negative.pass)} but expected/observed equality yields ${String(recomputed)}`);
      }
      if (negative.pass === false) {
        addFinding(state, family, `${label} ('${String(negative.probeId)}'): negative probe failed — zero-failure requirement`);
      }
      if (negative.evidenceRef !== null) {
        verifyArtifactRef(state, family, negative.evidenceRef, `${label} evidenceRef`);
      }
    }
  }
}

function checkG12(state: ValidationState, rollup: Record<string, unknown>): void {
  const family: R24CheckFamily = 'R24-G12';
  const g12 = rollup.g12Evidence;
  if (!isRecord(g12)) return;
  // Unauthenticated probe.
  const unauthenticated = g12.unauthenticatedProbe;
  if (!isRecord(unauthenticated)) {
    addFinding(state, family, 'unauthenticated probe missing');
  } else {
    if (unauthenticated.status === 200) addFinding(state, family, 'unauthenticated probe returned HTTP 200 — unauthenticated access must fail closed');
    if (![307, 401, 403].includes(Number(unauthenticated.status))) {
      addFinding(state, family, `unauthenticated probe status ${String(unauthenticated.status)} is not one of the acceptable fail-closed shapes (307/401/403)`);
    }
    if (unauthenticated.noArtifactBytes !== true) addFinding(state, family, 'unauthenticated probe materialized artifact bytes');
    if (unauthenticated.controlledExportRowsCreated !== 0) addFinding(state, family, 'unauthenticated probe created controlled-export rows');
    if (unauthenticated.pass !== true) addFinding(state, family, 'unauthenticated probe did not pass');
  }
  // Positive matrix: exact Cartesian product.
  const combinations = g12.combinations;
  if (!Array.isArray(combinations)) {
    addFinding(state, family, 'G12 combinations array missing');
  } else {
    const seenPairs = new Set<string>();
    const seenTokens = new Set<string>();
    if (combinations.length !== 12) {
      addFinding(state, family, `G12 combination count is ${combinations.length}, expected exactly 12 (4 reports x 3 formats)`);
    }
    for (const [index, combination] of combinations.entries()) {
      const label = `g12.combinations[${index}]`;
      if (!isRecord(combination)) { addFinding(state, family, `${label} malformed`); continue; }
      const report = String(combination.report ?? '');
      const format = String(combination.format ?? '');
      if (!(G12_REPORTS as readonly string[]).includes(report)) addFinding(state, family, `${label}: report '${report}' out of domain`);
      if (!(G12_FORMATS as readonly string[]).includes(format)) addFinding(state, family, `${label}: format '${format}' out of domain`);
      const pair = `${report}/${format}`;
      if (seenPairs.has(pair)) addFinding(state, family, `${label}: duplicate combination '${pair}'`);
      seenPairs.add(pair);
      if (typeof combination.purposeToken !== 'string' || !PURPOSE_TOKEN_RE.test(combination.purposeToken)) {
        addFinding(state, family, `${label}: purpose token missing or nonconforming — strict token shape required`);
      } else {
        if (seenTokens.has(combination.purposeToken)) addFinding(state, family, `${label}: purpose token reused across combinations — must be unique per report/format/run`);
        seenTokens.add(combination.purposeToken);
      }
      if (!nonEmptyString(combination.requestId)) addFinding(state, family, `${label}: request identity missing`);
      if (combination.status !== 200) addFinding(state, family, `${label}: positive export status is not 200`);
      if (!nonEmptyString(combination.contentType)) addFinding(state, family, `${label}: content type missing`);
      if (!nonEmptyString(combination.contentDisposition)) addFinding(state, family, `${label}: content disposition missing`);
      const responseOk = verifyArtifactRef(state, family, combination.response, `${label} response artifact`);
      if (responseOk) {
        const responseRef = combination.response as ArtifactRef;
        if (combination.responseSha256 !== responseRef.sha256) {
          addFinding(state, family, `${label}: responseSha256 does not match the response artifact hash`);
        }
        if (combination.byteLength !== responseRef.byteLength) {
          addFinding(state, family, `${label}: recorded byteLength does not match the response artifact byte length`);
        }
      } else {
        if (!isHex64(combination.responseSha256)) addFinding(state, family, `${label}: responseSha256 malformed`);
      }
      const audit = combination.auditCorrelation;
      if (!isRecord(audit)) {
        addFinding(state, family, `${label}: audit correlation missing`);
      } else {
        const expectedAction = `legal_${report}.${format}_exported`;
        if (audit.action !== expectedAction) {
          addFinding(state, family, `${label}: audit action '${String(audit.action)}' is not exactly '${expectedAction}'`);
        }
        if (audit.exactlyOneRow !== true) addFinding(state, family, `${label}: exactly-one-row audit correlation absent — zero or multiple rows fail`);
        if (audit.requestIdMatches !== true) addFinding(state, family, `${label}: audit request-id correlation absent — latest-row correlation is invalid`);
        if (audit.purposeMatches !== true) addFinding(state, family, `${label}: audit purpose-token correlation absent`);
        if (audit.afterHashMatchesResponse !== true) addFinding(state, family, `${label}: audit after-hash does not match the response bytes`);
        if (audit.byteLengthMatchesResponse !== true) addFinding(state, family, `${label}: audit evidence byte length does not match the response`);
        if (!isHex64(audit.afterHash)) addFinding(state, family, `${label}: audit afterHash malformed`);
        if (!isPositiveInteger(audit.evidenceByteLength)) addFinding(state, family, `${label}: audit evidence byte length not positive`);
        if (!isPositiveInteger(audit.rowCount) && audit.rowCount !== 0) addFinding(state, family, `${label}: audit row count malformed`);
      }
      const boundary = combination.contentBoundary;
      if (!isRecord(boundary)) {
        addFinding(state, family, `${label}: content boundary missing`);
      } else {
        if (boundary.syntheticWordingPresent !== true) addFinding(state, family, `${label}: synthetic boundary wording absent in export content`);
        if (boundary.productionApprovalClaimsPresent !== false) addFinding(state, family, `${label}: production-approval claims present in export content`);
        if (boundary.publicArtifactFindings !== 0) addFinding(state, family, `${label}: public-artifact findings nonzero`);
        if (boundary.secretsScanPassed !== true) addFinding(state, family, `${label}: secrets scan failed on export content`);
      }
      if (combination.pass !== true) addFinding(state, family, `${label}: combination did not pass`);
    }
    for (const report of G12_REPORTS) {
      for (const format of G12_FORMATS) {
        if (!seenPairs.has(`${report}/${format}`)) {
          addFinding(state, family, `G12 combination '${report}/${format}' missing from the Cartesian matrix`);
        }
      }
    }
  }
  // Negative controlled probe.
  const negative = g12.negativeControlledProbe;
  if (!isRecord(negative)) {
    addFinding(state, family, 'controlled rate-limit negative probe missing — omission fails closed');
  } else {
    if (negative.probeId !== 'controlled_export_rate_limit_reject') addFinding(state, family, 'negative probe id is not controlled_export_rate_limit_reject');
    if (typeof negative.purposeToken !== 'string' || !PURPOSE_TOKEN_RE.test(negative.purposeToken)) {
      addFinding(state, family, 'negative probe purpose token missing or nonconforming');
    }
    if (negative.httpStatus !== 429) addFinding(state, family, `negative probe HTTP status ${String(negative.httpStatus)} is not 429`);
    if (negative.artifactBytesMaterialized !== false) addFinding(state, family, 'negative probe materialized artifact bytes — rejected requests must produce no valid durable artifact');
    if (negative.controlledExportRowsForPurpose !== 0) addFinding(state, family, 'negative probe created a controlled-export row — a false success row fails closed');
    if (negative.durableRateCountIncremented !== true) addFinding(state, family, 'no proof the durable rate count existed before rejection');
    verifyArtifactRef(state, family, negative.arrangementRef, 'negative probe arrangement');
    verifyArtifactRef(state, family, negative.evidenceRef, 'negative probe evidence');
    if (negative.pass !== true) addFinding(state, family, 'negative controlled probe did not pass');
  }
}

function checkBoundary(state: ValidationState, rollup: Record<string, unknown>): void {
  const family: R24CheckFamily = 'R24-BOUNDARY';
  const boundary = rollup.boundary;
  if (!isRecord(boundary)) return;
  if (boundary.syntheticOnly !== true) addFinding(state, family, 'synthetic-only boundary flag absent');
  if (boundary.zeroProductionData !== true) addFinding(state, family, 'zero-production-data proof absent');
  if (boundary.zeroProductionActivation !== true) addFinding(state, family, 'zero-production-activation proof absent');
  if (boundary.realExternalHostnamesFound !== false) addFinding(state, family, 'real external hostnames found in evidence');
  if (boundary.secretsFound !== false) addFinding(state, family, 'secrets found in the freeze package');
  if (boundary.credentialValuesInArtifacts !== false) addFinding(state, family, 'credential values present in artifacts');
  if (boundary.productionApprovalClaimsFound !== false) addFinding(state, family, 'production-approval claims found');
  if (boundary.requiredVerdictWordingExact !== true) addFinding(state, family, 'required synthetic-only non-authorization verdict wording absent or inexact');
  if (!Array.isArray(boundary.scanRefs) || boundary.scanRefs.length === 0) {
    addFinding(state, family, 'no hash-bound scan report artifacts — machine scans must run over the freeze package before validation');
  } else {
    for (const [index, ref] of (boundary.scanRefs as unknown[]).entries()) {
      verifyArtifactRef(state, family, ref, `boundary scanRefs[${index}]`);
    }
  }
  // CTO adjudicated freeze-verdict scope wording — exact canonical strings,
  // fail-closed. Omission or softening can never validate.
  const scope = rollup.scopeWording;
  if (isRecord(scope)) {
    if (scope.attested !== REQUIRED_SCOPE_ATTESTED) {
      addFinding(state, family, 'scopeWording.attested does not exactly match the canonical freeze-attestation wording');
    }
    if (scope.passConsumptionBoundary !== REQUIRED_SCOPE_PASS_BOUNDARY) {
      addFinding(state, family, 'scopeWording.passConsumptionBoundary does not exactly match the canonical narrow-doctrine consumption boundary');
    }
    if (!Array.isArray(scope.notAttested)) {
      addFinding(state, family, 'scopeWording.notAttested is not an array — the three canonical exclusions are required');
    } else {
      const exclusions = new Set((scope.notAttested as unknown[]).filter((entry): entry is string => typeof entry === 'string'));
      for (const required of REQUIRED_SCOPE_EXCLUSIONS) {
        if (!exclusions.has(required)) {
          addFinding(state, family, `scopeWording.notAttested omits the canonical exclusion '${required}'`);
        }
      }
    }
  }
}

function checkCiGateLinkage(state: ValidationState, rollup: Record<string, unknown>, freezeCommit: string | null): void {
  const family: R24CheckFamily = 'R24-CI-GATE';
  const linkage = rollup.ciGateLinkage;
  if (!isRecord(linkage)) return;
  // 1. recompute the artifact hash from bytes and compare.
  const refOk = verifyArtifactRef(state, family, linkage.artifactRef, 'ci-gate artifact');
  let artifact: Record<string, unknown> | null = null;
  if (refOk && isRecord(linkage.artifactRef)) {
    const bytes = state.probe.readArtifact((linkage.artifactRef as unknown as ArtifactRef).path);
    if (bytes !== null) {
      try {
        artifact = JSON.parse(bytes.toString('utf8')) as Record<string, unknown>;
      } catch {
        addFinding(state, family, 'ci-gate artifact is not parseable JSON');
      }
    }
  }
  if (artifact === null) return;
  // 2-3. parse the artifact rather than trusting copied summary fields.
  if (artifact.schema !== CI_GATE_SCHEMA_V21) {
    addFinding(state, family, `ci-gate artifact schema '${String(artifact.schema)}' is not '${CI_GATE_SCHEMA_V21}'`);
  }
  if (!isSha40(artifact.rcCommitSha)) {
    addFinding(state, family, 'ci-gate artifact rcCommitSha malformed');
  } else if (freezeCommit !== null && artifact.rcCommitSha !== freezeCommit) {
    addFinding(state, family, 'ci-gate artifact commit does not equal the freeze commit — valid-but-wrong-commit evidence fails');
  }
  if (artifact.verdict !== 'pass') addFinding(state, family, 'ci-gate artifact verdict is not pass');
  if (!Array.isArray(artifact.qualifyingRunIds) || artifact.qualifyingRunIds.length === 0) {
    addFinding(state, family, 'ci-gate qualifying run ids empty');
  }
  const mechanism = String(artifact.mechanism ?? '');
  if (!(LAWFUL_CI_MECHANISMS as readonly string[]).includes(mechanism)) {
    addFinding(state, family, `ci-gate mechanism '${mechanism}' is not a lawful forcing mechanism`);
  }
  if (artifact.chainEvidenceComplete !== true) addFinding(state, family, 'ci-gate chain evidence incomplete');
  const termination = artifact.chainTermination;
  if (!isRecord(termination) || !['heavy_baseline_reached', 'repository_root_reached'].includes(String(termination.status))) {
    addFinding(state, family, 'ci-gate chain termination is not terminal (heavy baseline or repository root required)');
  }
  if (!isRecord(artifact.harnessProvenance)) addFinding(state, family, 'ci-gate harness self-provenance absent');
  if (state.expectedBranch !== null && typeof artifact.branch === 'string' && artifact.branch !== state.expectedBranch) {
    addFinding(state, family, `ci-gate artifact branch '${artifact.branch}' does not match the authoritative release ref '${state.expectedBranch}' — BRANCH-AUTH-2 fails closed`);
  }
  // 6. recalculate the verdict from embedded run/chain evidence rather than
  // trusting the copied artifact verdict text.
  if (
    Array.isArray(artifact.runEvidence)
    && Array.isArray(artifact.chainEvidence)
    && typeof artifact.rcCommitSha === 'string'
    && typeof artifact.branch === 'string'
  ) {
    const input: CiGateEvidenceInput = {
      rcCommitSha: artifact.rcCommitSha,
      integrationBranch: artifact.branch,
      runs: artifact.runEvidence as RcCiRun[],
      rcCommitIsEmpty: typeof artifact.rcCommitIsEmpty === 'boolean' ? artifact.rcCommitIsEmpty : null,
      chain: artifact.chainEvidence as CiGateEvidenceInput['chain'],
      chainEvidenceComplete: artifact.chainEvidenceComplete === true,
      chainTermination: isRecord(artifact.chainTermination)
        ? artifact.chainTermination as unknown as CiGateEvidenceInput['chainTermination']
        : null,
      harnessProvenance: isRecord(artifact.harnessProvenance)
        ? artifact.harnessProvenance as unknown as CiGateEvidenceInput['harnessProvenance']
        : null
    };
    const recalculated = evaluatePhase12CiGateEvidence(input);
    if (recalculated.verdict !== 'pass') {
      addFinding(state, family, `embedded ci-gate evidence re-evaluates to FAIL — a copied pass verdict whose evidence fails is invalid (first failing check: ${recalculated.checks.find((check) => check.status === 'fail')?.id ?? 'unknown'})`);
    }
    if (recalculated.mechanism !== artifact.mechanism) {
      addFinding(state, family, 'recalculated ci-gate mechanism does not match the artifact claim');
    }
    // 7. qualifying runs exact-head pinned and validate job successful in the
    // same run attempt.
    if (Array.isArray(artifact.qualifyingRunIds)) {
      const qualifying = new Set((artifact.qualifyingRunIds as unknown[]).filter((id) => typeof id === 'number'));
      const runs = artifact.runEvidence as RcCiRun[];
      for (const run of runs.filter((entry) => qualifying.has(entry.runId))) {
        if (run.headSha !== artifact.rcCommitSha) {
          addFinding(state, family, `qualifying run ${run.runId} is not exact-head pinned to the freeze commit`);
        }
        if (run.validateJobExecuted !== true || run.validateJobConclusion !== 'success') {
          addFinding(state, family, `qualifying run ${run.runId} attempt ${run.runAttempt} did not execute the validate job successfully`);
        }
        if (run.headBranch !== artifact.branch) {
          addFinding(state, family, `qualifying run ${run.runId} executed on a foreign branch — release-ref provenance fails closed`);
        }
        if (state.expectedBranch !== null && run.headBranch !== state.expectedBranch) {
          addFinding(state, family, `qualifying run ${run.runId} head branch does not match the authoritative release ref — BRANCH-AUTH-2 fails closed`);
        }
      }
    }
  } else {
    addFinding(state, family, 'ci-gate artifact lacks embedded run/chain evidence — verdict recalculation impossible');
  }
  // Copied summary fields in the linkage block must agree with the parsed artifact.
  if (linkage.verdict !== 'pass') addFinding(state, family, 'linkage summary verdict is not pass');
  if (typeof linkage.rcCommitSha === 'string' && freezeCommit !== null && linkage.rcCommitSha !== freezeCommit) {
    addFinding(state, family, 'linkage summary commit does not equal the freeze commit');
  }
  if (linkage.artifactHashMatches !== true) addFinding(state, family, 'linkage does not assert artifact hash matching');
  if (linkage.evaluatorRecalculatedVerdict !== 'pass') addFinding(state, family, 'linkage does not assert a recalculated pass verdict');
  if (linkage.chainEvidenceComplete !== true) addFinding(state, family, 'linkage does not assert complete chain evidence');
}

function checkWaivers(
  state: ValidationState,
  rollup: Record<string, unknown>,
  records: ParsedScriptRecord[],
  freezeCommit: string | null
): void {
  const family: R24CheckFamily = 'R24-WAIVERS';
  const waivers = rollup.waivers;
  if (!Array.isArray(waivers)) return;
  const recordById = new Map(records.map((record) => [record.scriptId, record]));
  for (const [index, waiver] of waivers.entries()) {
    const label = `waivers[${index}]`;
    if (!isRecord(waiver)) { addFinding(state, family, `${label} malformed`); continue; }
    if (!nonEmptyString(waiver.waiverId)) addFinding(state, family, `${label} waiverId missing`);
    if (!nonEmptyString(waiver.scriptId)) {
      addFinding(state, family, `${label} scriptId missing`);
    } else {
      const target = recordById.get(String(waiver.scriptId));
      if (target === undefined) {
        addFinding(state, family, `${label} targets script '${String(waiver.scriptId)}' which has no record`);
      } else if (target.family === 'global') {
        addFinding(state, family, `${label} targets global script '${target.scriptId}' — global failures are never machine-waivable`);
      }
      if (String(waiver.scriptId) === 'UAT-G12' || String(waiver.scriptId) === 'UAT-G14') {
        addFinding(state, family, `${label} targets ${String(waiver.scriptId)} — never machine-waivable regardless of authority`);
      }
    }
    if (!Array.isArray(waiver.stepIds) || waiver.stepIds.length === 0) addFinding(state, family, `${label} stepIds empty — overbroad waiver`);
    if (!nonEmptyString(waiver.authorityName) || !nonEmptyString(waiver.authorityRole)) {
      addFinding(state, family, `${label} missing named authority`);
    }
    verifyArtifactRef(state, family, waiver.decisionArtifactRef, `${label} decision artifact`);
    if (!nonEmptyString(waiver.exactScope)) addFinding(state, family, `${label} exactScope missing — overbroad waivers invalid`);
    if (!nonEmptyString(waiver.rationale)) addFinding(state, family, `${label} rationale missing`);
    if (!Array.isArray(waiver.compensatingControls) || waiver.compensatingControls.length === 0) {
      addFinding(state, family, `${label} compensating controls missing`);
    }
    if (!isRfc3339(waiver.expiry) && !/^\d{4}-\d{2}-\d{2}$/.test(String(waiver.expiry))) {
      addFinding(state, family, `${label} expiry missing or malformed — expiry is required`);
    } else if (Date.parse(String(waiver.expiry)) < state.now.getTime()) {
      addFinding(state, family, `${label} waiver expired at validation time`);
    }
    if (!isSha40(waiver.appliesToCommit)) {
      addFinding(state, family, `${label} appliesToCommit malformed`);
    } else if (freezeCommit !== null && waiver.appliesToCommit !== freezeCommit) {
      addFinding(state, family, `${label} waiver is bound to a different commit — wrong-commit waivers invalid`);
    }
    if (waiver.productionInferenceForbidden !== true) addFinding(state, family, `${label} production inference not forbidden`);
    if (!['cosmetic', 'evidence_critical', 'operational_blocking', 'legal_boundary_critical'].includes(String(waiver.failureClass))) {
      addFinding(state, family, `${label} failureClass out of domain`);
    }
    if (waiver.failureClass === 'legal_boundary_critical') {
      addFinding(state, family, `${label} legal-boundary-critical failures are never waivable for RC reliance`);
    }
  }
  // WAIVED dispositions must be backed by a valid waiver covering exactly that script.
  const waiveredScripts = new Set(
    waivers.filter(isRecord).map((waiver) => String(waiver.scriptId ?? ''))
  );
  for (const record of records) {
    if (record.disposition === 'WAIVED' && !waiveredScripts.has(record.scriptId)) {
      addFinding(state, family, `script '${record.scriptId}' claims WAIVED without any waiver object`, false);
    }
  }
}

function checkManifestCompleteness(state: ValidationState, rollup: Record<string, unknown>): void {
  const family: R24CheckFamily = 'R24-MANIFEST';
  // Every artifact reference anywhere in the rollup must resolve. The
  // per-family verifyArtifactRef calls already recompute each typed reference;
  // this family adds the package-level invariant: the rollup must carry a
  // manifest array enumerating every artifact it references, and each entry
  // must recompute exactly.
  const manifest = rollup.artifactManifest;
  if (!Array.isArray(manifest) || manifest.length === 0) {
    addFinding(state, family, 'package artifact manifest missing or empty — no missing referenced artifact is acceptable');
    return;
  }
  for (const [index, ref] of (manifest as unknown[]).entries()) {
    verifyArtifactRef(state, family, ref, `artifactManifest[${index}]`);
  }
}

// ---------- top-level evaluation ----------

export function validateRcG24Rollup(
  rollupInput: unknown,
  probe: ArtifactProbe,
  options: { now?: Date; g14ApplicableScriptIds?: ReadonlySet<string>; g14ExpectedClassesByScriptId?: ReadonlyMap<string, readonly string[]>; expectedBranch?: string | undefined } = {}
): RcG24ValidationResult {
  const state: ValidationState = {
    findings: [],
    artifactsRecomputed: 0,
    probe,
    now: options.now ?? new Date(),
    g14ApplicableScriptIds: options.g14ApplicableScriptIds ?? null,
    g14ExpectedClassesByScriptId: options.g14ExpectedClassesByScriptId ?? null,
    expectedBranch: typeof options.expectedBranch === 'string' && options.expectedBranch.length > 0 ? options.expectedBranch : null
  };
  if (!isRecord(rollupInput)) {
    return {
      verdict: 'fail',
      checks: [{ family: 'R24-SCHEMA', status: 'fail', findingCount: 1 }],
      findings: [{ family: 'R24-SCHEMA', detail: 'rollup input is not an object — malformed input never emits a pass verdict', waivable: false }],
      artifactsRecomputed: 0,
      conditionalReasons: []
    };
  }
  const rollup = rollupInput;

  checkSchema(state, rollup);
  const freezeCommit = checkFreeze(state, rollup);
  checkDatabase(state, rollup, freezeCommit);
  checkHarnessProvenance(state, rollup, freezeCommit);
  checkServingEnvironment(state, rollup);
  checkSubjects(state, rollup);
  const records = parseAndCheckInventory(state, rollup);
  checkRecords(state, rollup, records, freezeCommit, rollup.runId);
  checkAssertions(state, records);
  checkNegativeMatrix(state, rollup, records);
  checkG12(state, rollup);
  checkBoundary(state, rollup);
  checkCiGateLinkage(state, rollup, freezeCommit);
  checkWaivers(state, rollup, records, freezeCommit);
  checkManifestCompleteness(state, rollup);

  const families: R24CheckFamily[] = [
    'R24-SCHEMA', 'R24-FREEZE', 'R24-DB', 'R24-HARNESS', 'R24-SERVER', 'R24-SUBJECTS',
    'R24-INVENTORY', 'R24-RECORDS', 'R24-ASSERTIONS', 'R24-NEGATIVES', 'R24-G12',
    'R24-BOUNDARY', 'R24-CI-GATE', 'R24-WAIVERS', 'R24-MANIFEST'
  ];
  const checks: R24CheckResult[] = families.map((family) => {
    const count = state.findings.filter((finding) => finding.family === family).length;
    return { family, status: count === 0 ? 'pass' : 'fail', findingCount: count };
  });

  // Verdict semantics (blueprint section 7.3):
  //  - fail: any non-waivable finding.
  //  - conditional_disposition: structurally complete, all non-waivable
  //    controls pass, but lawful waivable findings/fixture gaps remain.
  //  - pass: zero findings, zero waivers, zero fixture gaps.
  const nonWaivable = state.findings.filter((finding) => !finding.waivable);
  const waivable = state.findings.filter((finding) => finding.waivable);
  const waivers = Array.isArray(rollup.waivers) ? rollup.waivers : [];
  const fixtureGaps = records.filter((record) => record.disposition === 'BLOCKED_FIXTURE_GAP');
  const waivedRecords = records.filter((record) => record.disposition === 'WAIVED');

  let verdict: RcG24Verdict;
  const conditionalReasons: string[] = [];
  if (nonWaivable.length > 0) {
    verdict = 'fail';
  } else if (waivable.length > 0 || fixtureGaps.length > 0 || waivedRecords.length > 0 || waivers.length > 0) {
    verdict = 'conditional_disposition';
    for (const finding of waivable) conditionalReasons.push(finding.detail);
    for (const gap of fixtureGaps) conditionalReasons.push(`script '${gap.scriptId}' lawful fixture gap`);
    for (const record of waivedRecords) conditionalReasons.push(`script '${record.scriptId}' disposition WAIVED under named authority`);
    if (conditionalReasons.length === 0 && waivers.length > 0) conditionalReasons.push('waiver objects present');
  } else {
    verdict = 'pass';
  }

  return {
    verdict,
    checks,
    findings: state.findings,
    artifactsRecomputed: state.artifactsRecomputed,
    conditionalReasons
  };
}

// Exit-code semantics (blueprint section 8): 0 pass, 3 conditional, 1 fail,
// 2 malformed invocation/input — the historical FAIL-text/zero-exit defect
// must never recur.
export function exitCodeForVerdict(verdict: RcG24Verdict): 0 | 1 | 3 {
  if (verdict === 'pass') return 0;
  if (verdict === 'conditional_disposition') return 3;
  return 1;
}
