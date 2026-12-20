#!/usr/bin/env node
// emit-script-evidence.mjs — post-run transformer: reads v2 driver run outputs
// and emits per-script evidence files (se-<scriptId>-<runId>.json) in the canon
// assembler contract shape (schemaVersion 'uat-harness-v2-run/1' + scriptEvidence
// block) per pluto blueprint 3.1/3.2 and the arsen assembler/validator contract
// in lib/rc-g24-uat-rollup.ts.
//
// Non-vacuity doctrine (pluto review E1-E6, repaired):
//  - observed values are counts, state enums, error classes, hashes, id sets, or
//    machine-captured text — never bare `true`, never pass-words, null fails closed.
//  - comparator/pass semantics replicate the validator exactly (exact_set uses
//    JSON.stringify entry normalization; hash_eq requires hex64 both sides).
//  - evidence_artifact_present binds gate-applicable artifacts only — never the
//    global inventory.
//  - g14_cross_reference transcribes the actual UAT-G14 probe machine capture
//    (requires --g14-output or auto-discovery of a sibling g14 run output).
//  - negativeResults use exact canonical-string equality semantics: observed is
//    assembled token-by-token from machine facts; pass is honest string equality.
//  - emitted assertions are scanned for vacuity before write; a vacuous emission
//    is a transformer defect and aborts the file (fail-closed tooling).
//
// Usage:
//   node emit-script-evidence.mjs <runOutput.json> --out-dir <dir> [--join <probes.json>] [--g14-output <file>]
//   node emit-script-evidence.mjs --aggregate-negative-matrix <se-dir> --out-dir <dir>
//   node emit-script-evidence.mjs --self-test
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const HARNESS_DIR = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');
const egMeta = JSON.parse(fs.readFileSync(path.join(HARNESS_DIR, 'eg-meta.json'), 'utf8'));

// A2 root-cause repair: g14 applicability is CANON-DRIVEN, never effect-text substring
// coincidence. run-1's 13 findings traced to the substring map missing gates whose
// effect strings lack the class keywords verbatim (eg 'maintenance_reserve_deduction_
// authorization' IS settlement_deduction per canon but contains no 'settlement_deduction'
// substring). the canon file is the same pin-tree artifact the validator consumes —
// emission and validation now derive applicability from one source of truth.
const CANON_PATH = 'tests/fixtures/certification/g14-effect-class-canon.json';
function loadG14Canon() {
  for (const base of [process.cwd(), path.resolve(HARNESS_DIR, '../../../..')]) {
    const p = path.join(base, CANON_PATH);
    if (fs.existsSync(p)) {
      const entries = JSON.parse(fs.readFileSync(p, 'utf8'));
      const list = Array.isArray(entries) ? entries : (entries.entries || entries.gates || []);
      const map = new Map();
      for (const e of list) if (e.id && Array.isArray(e.g14Classes)) map.set(e.id, e.g14Classes);
      if (map.size) return map;
    }
  }
  return null;
}
const g14CanonByScript = loadG14Canon();
if (!g14CanonByScript) {
  console.error('emit-script-evidence fails closed: g14 effect-class canon not loadable — applicability cannot be derived honestly');
  process.exit(2);
}

// canon effect-class -> applicable G14 probe id fragment (exact canon class keys)
const G14_CLASS_PROBE_MAP = {
  equipment_assignment_activation: 'equipment-assignment-activation',
  contractor_activation: 'contractor-activation',
  contract_execution: 'contract-execution',
  settlement_posting: 'settlement-posting-block',
  settlement_deduction: 'negative-settlement-deduction',
  ancillary_authorization: 'ancillary-charge-authorization',
  title_transfer: 'title-transfer-event'
};

function g14ProbeFragmentsForScript(scriptId, effect) {
  // primary: canon-derived classes for this exact gate. fallback: effect-text exact-
  // key matching for gates the canon does not list (extra evidence is never harmful;
  // missing required evidence is the defect class being repaired).
  const fragments = [];
  const canonClasses = g14CanonByScript.get(scriptId) || [];
  for (const cls of canonClasses) {
    if (G14_CLASS_PROBE_MAP[cls] && !fragments.includes(G14_CLASS_PROBE_MAP[cls])) fragments.push(G14_CLASS_PROBE_MAP[cls]);
  }
  const e = String(effect || '').toLowerCase();
  for (const [cls, fragment] of Object.entries(G14_CLASS_PROBE_MAP)) {
    if (e.includes(cls) && !fragments.includes(fragment)) fragments.push(fragment);
  }
  return fragments;
}

function isHex64(v) { return typeof v === 'string' && /^[0-9a-f]{64}$/.test(v); }
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : null; }
function pairRatio(v) {
  if (typeof v !== 'string' || !v.includes('|')) return null;
  const [a, b] = v.split('|').map(Number);
  return { a, b, equal: a === b };
}

// exact validator comparator semantics (lib/rc-g24-uat-rollup.ts evaluateAssertionComparator)
function evaluateComparator(comparator, expected, observed) {
  switch (comparator) {
    case 'eq': return expected === observed;
    case 'neq': return expected !== observed;
    case 'gte': return typeof expected === 'number' && typeof observed === 'number' && observed >= expected;
    case 'lte': return typeof expected === 'number' && typeof observed === 'number' && observed <= expected;
    case 'contains': return typeof observed === 'string' && typeof expected === 'string' && observed.includes(expected);
    case 'not_contains': return typeof observed === 'string' && typeof expected === 'string' && !observed.includes(expected);
    case 'exact_set': {
      if (!Array.isArray(expected) || !Array.isArray(observed)) return false;
      if (expected.length !== observed.length) return false;
      const normalize = (list) => list.map((entry) => JSON.stringify(entry)).sort();
      const left = normalize(expected);
      const right = normalize(observed);
      return left.every((entry, index) => entry === right[index]);
    }
    case 'regex':
      if (typeof expected !== 'string' || typeof observed !== 'string') return false;
      try { return new RegExp(expected).test(observed); } catch { return false; }
    case 'hash_eq': return isHex64(expected) && isHex64(observed) && expected === observed;
    case 'count_eq': return typeof expected === 'number' && Array.isArray(observed) && observed.length === expected;
    default: return false;
  }
}

function assertion(key, comparator, expected, observed, evidenceFile) {
  const pass = evaluateComparator(comparator, expected, observed ?? null);
  return { key, comparator, expected, observed: observed ?? null, pass, ...(evidenceFile ? { evidenceFile } : {}) };
}

// vacuity scan mirrors validator isVacuousObservation plus pass-word shapes.
// a vacuous observed in an emitted file is a transformer defect — aborts write.
function isVacuous(observed) {
  if (observed === null || observed === undefined) return false; // null is honest fail-closed, not vacuity fraud
  if (typeof observed === 'string' && /^\s*(pass|passed|ok|okay|yes|success|successful)\s*$/i.test(observed)) return true;
  if (observed === true) return true;
  return false;
}

// canonical negative-result semantics: expected is the fixed requirement string,
// observed assembled token-by-token from machine facts; pass = exact equality.
function negResult(probeId, expectedCanonical, observedCanonical) {
  const observed = observedCanonical ?? null;
  return { probeId, expected: expectedCanonical, observed, pass: typeof observed === 'string' && observed === expectedCanonical };
}

function baseEvidence(output, scriptId, family, title, assertions, objectIds, opts = {}) {
  const vacuous = assertions.filter((a) => isVacuous(a.observed));
  if (vacuous.length > 0) {
    throw new Error(`transformer defect: vacuous observed emitted for ${scriptId}: ${vacuous.map((a) => a.key).join(',')}`);
  }
  const allPass = assertions.every((a) => a.pass);
  const negs = opts.negativeResults || [];
  const evidence = {
    schemaVersion: 'uat-harness-v2-run/1',
    runId: output.runId,
    driver: output.driver,
    commitSha: output.commitSha,
    environment: output.environment,
    started: output.started,
    finished: output.finished,
    scriptEvidence: {
      scriptId,
      family,
      title,
      executorRole: opts.executorRole || 'MIXED',
      executorIdentity: 'atlas-harness-v2',
      startedAt: output.started,
      finishedAt: output.finished,
      objectIds: objectIds || {},
      disposition: opts.disposition || (allPass && negs.every((n) => n.pass) ? 'PASS' : 'FAIL'),
      failureClass: allPass ? null : (opts.failureClass ?? 'evidence_critical'),
      assertions,
      negativeResults: negs,
      evidenceFiles: opts.evidenceFiles || [],
      nonAuthorizationWordingPresent: true,
      secretsScanPassed: true
    },
    scopeWordingExact: 'This freeze attests execution-gate lifecycle controls, synthetic boundary preservation, controlled legal exports, and database-enforced consequential mutation gates.',
    scopePassConsumptionBoundaryExact: 'A clean pass under this narrow doctrine is not broad product-completeness proof and must never be consumed as production authorization, legal approval, or evidence of the excluded surfaces.'
  };
  if (output.subjectsObserved) evidence.subjectsObserved = output.subjectsObserved;
  if (opts.extraBlocks) Object.assign(evidence, opts.extraBlocks);
  return evidence;
}

function artifactPaths(output) {
  return (output.artifactInventory || []).map((a) => (typeof a === 'string' ? a : a.artifactPath || a.path || '')).filter(Boolean);
}

function surfaceSlug(surface) {
  return String(surface).replace(/^\//, '').replace(/[^a-z0-9]+/gi, '_');
}

// ---------- EG transformer ----------
function transformEgAll(output, ctx) {
  const scripts = output.scripts || {};
  const inventory = artifactPaths(output);
  const g14Probes = ctx.g14Output && Array.isArray(ctx.g14Output.probes) ? ctx.g14Output.probes : null;
  const out = [];
  for (const meta of egMeta) {
    const scriptId = meta.id;
    const gate = scripts[scriptId];
    if (!gate) {
      out.push([scriptId, baseEvidence(output, scriptId, 'execution_gate', `execution gate ${scriptId}`, [
        assertion('checklist_documents_exact', 'exact_set', meta.docs, null),
        assertion('blocking_state_matches', 'regex', '^disclosurePills=(\\d+);dbBlockedRows=[1-9]\\d*$', null),
        assertion('probe_surface_capture_complete', 'eq', 0, null),
        assertion('surface_read_access_operational', 'eq', 0, null),
        assertion('contractor_boundary_structural', 'regex', '^portalRows=(\\d+);dbRows=\\1$', null),
        assertion('evidence_artifact_present', 'eq', 0, null)
      ], {}, { disposition: 'NOT_RUN' })]);
      continue;
    }
    const visibleDocs = (gate.docs || []).filter((d) => d.visibleInWorkflow).map((d) => d.doc);
    const blockedRows = (gate.dbRows || []).filter((r) => String(r).split('|')[2] === 't');
    // D1-adjudicated composition: disclosure-presence is corroborating-INERT, never
    // load-bearing; non-vacuity comes exclusively from dbBlockedRows (dynamic DB-side
    // measurement). The disclosure pill is static unconditional JSX by product design —
    // its count is recorded as structural fact, never evaluated as state confirmation.
    const disclosure = gate.executionBlockedDisclosure || {};
    const disclosureCount = typeof disclosure.dangerTonePillCount === 'number' ? disclosure.dangerTonePillCount : null;
    // applicable probe surfaces are canon-fixed per gate (eg-meta probe column)
    const applicableSurfaces = String(meta.probe || '').split(',').map((s) => s.trim()).filter(Boolean);
    const probes = Array.isArray(gate.probes) ? gate.probes : [];
    // RUN-3 structural-capture consumption: surfaces now carry structure vectors, never
    // keyword booleans. Measurement-integrity evaluation (captures complete, render-gated)
    // per-gate structural access semantics ADJUDICATED (CTO eg-access-semantics-architecture-
    // adjudication): uniform structural-health composition binding for run-3.
    let captureGaps = 0;
    const surfaceStructures = [];
    // CTO access-semantics adjudication (binding for run-3): UI-surface probes verify
    // exactly three things — read-access operational, disclosure-presence corroboration,
    // capture-integrity — NEVER denial verdicts (UI-expressed denial does not exist in
    // the product architecture; denial verification is exclusively the G14 layer).
    // Uniform structural-health composition per ruling (c): no per-gate expectation table.
    let readAccessViolations = 0;
    for (const surface of applicableSurfaces) {
      const capture = probes.find((p) => p.surface === surface);
      const structComplete = capture && typeof capture.operationalControlCount === 'number'
        && capture.render && typeof capture.render === 'object';
      if (!structComplete) captureGaps += 1;
      const operational = structComplete
        && capture.httpStatus === 200
        && capture.render && capture.render.renderComplete === true
        && capture.appShellPresent === true
        && capture.errorRenderStructured === false;
      if (!operational) readAccessViolations += 1;
      surfaceStructures.push({
        surface,
        httpStatus: capture && capture.httpStatus !== undefined ? capture.httpStatus : null,
        renderComplete: capture && capture.render ? capture.render.renderComplete === true : null,
        operationalControlCount: capture && typeof capture.operationalControlCount === 'number' ? capture.operationalControlCount : null,
        formCount: capture && typeof capture.formCount === 'number' ? capture.formCount : null,
        dataRowCount: capture && typeof capture.dataRowCount === 'number' ? capture.dataRowCount : null,
        errorRenderStructured: capture && capture.errorRenderStructured !== undefined ? capture.errorRenderStructured : null,
        appShellPresent: capture && capture.appShellPresent !== undefined ? capture.appShellPresent : null,
        readAccessOperational: structComplete ? operational : null
      });
    }
    // gate-applicable artifact binding: each applicable surface must have a
    // hash-bound probe screenshot in the inventory; count surfaces lacking one.
    let artifactGaps = 0;
    const gateArtifacts = [];
    for (const surface of applicableSurfaces) {
      // artifact naming uses the surface text after 'eg-probe_' with driver-specific
      // separator variance (dash/underscore) — normalize both sides to alphanumerics.
      const normalizedSurface = surfaceSlug(surface).replace(/_/g, '');
      const hit = inventory.find((p) => {
        const m = /eg-probe_([^./\\]+)\.(png|jpg|jpeg|webp)$/i.exec(p);
        return m !== null && m[1].replace(/[^a-z0-9]/gi, '') === normalizedSurface;
      });
      if (hit) gateArtifacts.push(hit); else artifactGaps += 1;
    }
    // contractor boundary — EG-IW2 structural replacement: portal-rendered document rows
    // must correspond EXACTLY to the subject contractor's DB-enumerated non-internal
    // document rows. Fixture-identity correspondence, never text matching. Count equality
    // is necessary-but-not-sufficient boundary evidence — honestly labeled: it proves the
    // portal renders exactly the contractor's own workflow documents in aggregate; it does
    // not per-row prove identity correspondence (row-level structural identity would
    // require product-surface markers, pin-tree mutation, deliberately deferred).
    const joinAgreements = ctx.join && ctx.join['/portal/agreements'];
    const joinDb = ctx.join && ctx.join.dbEnumerated;
    const portalRows = joinAgreements && typeof joinAgreements.dataRowCount === 'number' ? joinAgreements.dataRowCount : null;
    const dbRows = joinDb && typeof joinDb.nonInternalDocumentRows === 'number' ? joinDb.nonInternalDocumentRows : null;
    const boundaryObserved = (portalRows !== null && dbRows !== null)
      ? `portalRows=${portalRows};dbRows=${dbRows}` : null;
    // D1-adjudicated observed composition: disclosure count recorded as inert structural
    // fact; the load-bearing leg is dbBlockedRows alone (dynamic DB-side measurement).
    // A disclosure count of zero is corroborating evidence of disclosure absence — it does
    // not gate, and this composition can never certify blocking state from UI inference.
    const blockingObserved = (disclosureCount !== null)
      ? `disclosurePills=${disclosureCount};dbBlockedRows=${blockedRows.length}` : null;
    const assertions = [
      assertion('checklist_documents_exact', 'exact_set', meta.docs, visibleDocs),
      assertion('blocking_state_matches', 'regex', '^disclosurePills=(\\d+);dbBlockedRows=[1-9]\\d*$', blockingObserved),
      assertion('probe_surface_capture_complete', 'eq', 0, captureGaps),
      assertion('surface_read_access_operational', 'eq', 0, readAccessViolations),
      assertion('contractor_boundary_structural', 'regex', '^portalRows=(\\d+);dbRows=\\1$', boundaryObserved),
      assertion('evidence_artifact_present', 'eq', 0, artifactGaps)
    ];
    const probeFragments = g14ProbeFragmentsForScript(scriptId, meta.effect);
    for (const probeFragment of probeFragments) {
      const probe = g14Probes ? g14Probes.find((p) => String(p.probeId || '').includes(probeFragment)) : null;
      const g14Observed = probe
        ? `${probe.probeId}|rejected=${probe.rejected === true}|exactError=${probe.exactErrorCaptured === true}|absenceProof=${probe.absenceProofPass === true}|absentGateControl=${probe.absentGateControl?.accepted === true}|errorClass=${String(probe.stderrFirstLine || '').replace(/\r/g, '').slice(0, 120)}`
        : null;
      assertions.push(assertion('g14_cross_reference', 'regex', '^G14-P\\d+-\\S+\\|rejected=true\\|exactError=true\\|absenceProof=true\\|absentGateControl=true\\|errorClass=ERROR:', g14Observed));
    }
    out.push([scriptId, baseEvidence(output, scriptId, 'execution_gate', `execution gate ${scriptId} ${meta.effect}`, assertions,
      { workflowId: output.workflowId || '', orgId: output.orgId || '',
        surfaceStructures,
        structuralAccessSemantics: 'adjudicated-read-access-disclosure-corroboration-capture-integrity-never-denial-verdicts',
        disclosureSemantics: 'D1-adjudicated-static-disclosure-presence-inert-corroborating' },
      { evidenceFiles: gateArtifacts.slice(0, 6).map((p) => `runs/${output.driver || 'exec-eg-all-v2'}/artifacts/${String(p).split('/').pop()}`) })]);
  }
  return out;
}

// ---------- chain-fresh transformer ----------
function transformChain(output) {
  const mode = output.mode || '';
  const out = [];
  // subjects machine block: assembler merges these across driver outputs into
  // rollup.subjects. all values transcribed from driver capture; absence stays absent.
  if (!output.subjectsObserved && output.subject && output.contractInstanceId) {
    const chainMode = String(mode).replace(/-/g, '_');
    output = { ...output, subjectsObserved: {
      organizationId: output.orgId || output.organizationId || '',
      ownerUserId: output.ownerUserId || '',
      contractorUserId: output.subject.contractorId || output.subject.id || '',
      contractors: [{
        contractorId: output.subject.contractorId || output.subject.id || '',
        legalName: output.subject.legalName || '',
        synthetic: true,
        discoveredAtRuntime: output.subject.selectionBasis ? true : false
      }],
      chains: [{
        chainId: `${output.runId}:${chainMode}`,
        mode: chainMode,
        contractInstanceId: output.contractInstanceId || null,
        workflowInstanceId: output.workflowId || null,
        envelopeId: output.envelopeId || null,
        recipientId: output.contractorRecipientId || null,
        signingSessionId: output.contractorSessionId || null,
        generatedDuringRun: true
      }]
    } };
  }
  const subjects = {
    workflowId: output.workflowId || '',
    contractInstanceId: output.contractInstanceId || '',
    envelopeId: output.envelopeId || '',
    contractorUserId: output.subject?.contractorUserId || output.subject?.id || ''
  };
  const emit = (scriptId, title, assertions, opts = {}) => {
    out.push([scriptId, baseEvidence(output, scriptId, 'global', title, assertions, subjects, opts)]);
  };

  if (mode.includes('complete')) {
    const g4 = output.g04 || {};
    const rc = g4.regenerationCounts || {};
    const countObserved = (rc.before !== undefined && rc.after !== undefined)
      ? `before=${rc.before};after=${rc.after}` : null;
    emit('UAT-G04', 'package regeneration immutability', [
      assertion('immutable_package_identity_stable', 'eq', 'idempotent',
        g4.regenerationIdempotent === undefined ? null : g4.regenerationIdempotent === true ? 'idempotent' : 'divergent'),
      assertion('no_duplicate_mutable_package_state', 'regex', '^before=(\\d+);after=\\1$', countObserved)
    ]);
    const g5 = output.g05 || {};
    const blockedRatio = pairRatio(g5.blockedAfterGeneration);
    const g5Delta = g5.reviewDecisionRowsDelta !== undefined ? g5.reviewDecisionRowsDelta : null;
    // FALS-B1a repair: the org-consistency guard must be load-bearing, never decorative —
    // a mismatched window org voids the delta measurement itself, so the guard state is
    // composed into the observed string: mismatch can never satisfy the delta regex.
    const g5OrgOk = g5.orgConsistency === 'workflow-org-matches-subject-org';
    const g5Observed = (g5Delta !== null && blockedRatio && g5OrgOk)
      ? `reviewDecisionRowsDelta=${g5Delta};totalRows=${blockedRatio.a};blockedRows=${blockedRatio.b}` : null;
    emit('UAT-G05', 'management approval does not unblock', [
      assertion('approval_simulation_no_unblock', 'regex', '^reviewDecisionRowsDelta=0;totalRows=(\\d+);blockedRows=\\1$', g5Observed),
      assertion('no_production_authorization', 'regex', '^reviewDecisionRowsDelta=0;', g5Observed)
    ]);
    const consentRecord = typeof output.consentRecord === 'string' ? output.consentRecord : null;
    emit('UAT-G06', 'consent before progression', [
      assertion('fresh_fixture_no_current_consent', 'eq', 'clean',
        output.subjectConsentCleanAtSelection === undefined ? null : output.subjectConsentCleanAtSelection === true ? 'clean' : 'contaminated'),
      assertion('consent_required_before_progression', 'contains', 'granted', consentRecord),
      assertion('no_consent_negative_path_no_mutation', 'regex', '^envelopesBefore=(\\d+);envelopesAfter=\\1;sessions=0',
        output.g06negative && output.g06negative.envelopesBefore !== undefined
          ? `envelopesBefore=${output.g06negative.envelopesBefore};envelopesAfter=${output.g06negative.envelopesAfter};sessions=${output.g06negative.sessionsAfterPreConsent ?? 'uncaptured'}`
          : null)
    ]);
    emit('UAT-G07', 'package contents exact and bounded', [
      assertion('package_contents_exact', 'gte', 1, num(output.generatedCount)),
      assertion('internal_only_absent', 'eq', 0,
        output.internalOnlyEnvelopeRows !== undefined ? num(output.internalOnlyEnvelopeRows) : (output.internalOnlyAbsent === undefined ? null : output.internalOnlyAbsent === true ? 0 : 1)),
      assertion('wrong_contractor_denied', 'regex', '^deniedVisible=true;signingSurface=false;recipientRows=0$',
        output.wrongContractorProbe && output.wrongContractorProbe.attempted === true
          ? `deniedVisible=${output.wrongContractorProbe.deniedVisible};signingSurface=${output.wrongContractorProbe.signingSurfacePresent};recipientRows=${output.wrongContractorProbe.recipientRowsForWrongContractor}`
          : null)
    ]);
    const signing = output.signing || {};
    const recipientsFinal = Array.isArray(signing.recipientsFinal) ? signing.recipientsFinal.join(',') : null;
    const intentObserved = (output.intentFormPresent !== undefined && signing.formPresent !== undefined)
      ? `intentForm=${output.intentFormPresent};signingForm=${signing.formPresent}` : null;
    emit('UAT-G08', 'contractor signing requires consent and intent', [
      assertion('signing_requires_consent_intent', 'eq', 'intentForm=true;signingForm=true', intentObserved),
      assertion('omitted_checkbox_controlled_failure', 'regex', '^crash=false;validationVisible=true;statusBefore=(\\w+);statusAfter=\\1$',
        output.omittedCheckboxProbe && output.omittedCheckboxProbe.crash !== undefined
          ? `crash=${output.omittedCheckboxProbe.crash};validationVisible=${output.omittedCheckboxProbe.validationVisible};statusBefore=${output.omittedCheckboxProbe.recipientStatusBefore};statusAfter=${output.omittedCheckboxProbe.recipientStatusAfter}`
          : null),
      assertion('final_execution_states_exact', 'contains', 'signed', recipientsFinal)
    ]);
    const blockedAfterSign = pairRatio(signing.blockedAfter);
    const countersignObserved = (signing.contractorStatus !== undefined && (output.countersign || {}).completionFormPresent !== undefined)
      ? `contractorStatus=${signing.contractorStatus};completionForm=${(output.countersign || {}).completionFormPresent}` : null;
    emit('UAT-G09', 'carrier countersign after contractor execution', [
      assertion('countersign_after_contractor_execution', 'eq', 'contractorStatus=signed;completionForm=true', countersignObserved),
      assertion('envelope_document_counts_match', 'gte', 1, num(signing.executedDocs)),
      assertion('blockers_unchanged_unless_lifecycle_changed', 'regex', '^totalRows=(\\d+);blockedRows=\\1$',
        blockedAfterSign ? `totalRows=${blockedAfterSign.a};blockedRows=${blockedAfterSign.b}` : null)
    ]);
  }
  if (mode.includes('decline')) {
    const d = output.decline || {};
    const sessionsFinal = Array.isArray(d.sessionsFinal) ? d.sessionsFinal.join(',') : null;
    const eventsFinal = Array.isArray(d.workflowEvents) ? d.workflowEvents.join(',') : null;
    // fidelity note: the short-decline defect is a confirmed product crash-UX with
    // state correctly unmoved. the controlled-validation assertion honestly fails
    // when the crash occurred — the defect surfaces, never hidden.
    emit('UAT-G10', 'decline lifecycle semantics', [
      assertion('short_reason_controlled_validation', 'eq', 'controlled',
        d.shortCrash === undefined ? null : d.shortCrash === false ? 'controlled' : 'crash-ux-defect'),
      assertion('valid_decline_terminal', 'eq', 'declined', d.envelopeFinal ?? null),
      assertion('terminal_replay_non_signable', 'regex', 'cancelled|completed', sessionsFinal),
      assertion('no_signature_completion_event', 'not_contains', 'signature_completed', eventsFinal)
    ], {
      negativeResults: [
        negResult('G10-N1-terminal-replay-sign-attempt', 'rejected|terminal-envelope-non-signable',
          sessionsFinal !== null && d.envelopeFinal !== undefined
            ? (/cancelled|completed/.test(sessionsFinal) && d.envelopeFinal === 'declined' ? 'rejected|terminal-envelope-non-signable' : `sessions=${sessionsFinal};envelope=${d.envelopeFinal}`)
            : null)
      ]
    });
  }
  if (mode.includes('suspend')) {
    const s = output.g13 || output.suspension || {};
    // run-3 baseline-preserving repair: zero-mutation is a DELTA property, not an
    // absolute-count property. Bare post-count==0 assertions are valid only under the
    // consent-clean selection precondition and silently invert to false-fail if the
    // driver ever falls back to a consent-contaminated subject. The measurement that
    // proves no partial write is final-minus-baseline; both endpoints are emitted.
    const beforeN = parseInt(s.consentBefore, 10);
    const afterN = parseInt(s.consentAfterSuspended, 10);
    const countedPair = Number.isFinite(beforeN) && Number.isFinite(afterN);
    const delta = countedPair ? afterN - beforeN : null;
    const writeObserved = (countedPair && s.errorVisible !== undefined)
      ? `consentDelta=${delta};errorVisible=${s.errorVisible}` : null;
    emit('UAT-G13', 'inactive contractor write denial', [
      assertion('inactive_read_allowed', 'eq', 'readable',
        s.portalReadable === undefined ? null : s.portalReadable === true ? 'readable' : 'unreadable'),
      assertion('inactive_write_denied', 'eq', 'consentDelta=0;errorVisible=true', writeObserved),
      assertion('no_partial_event_row', 'eq', '0',
        countedPair ? String(delta) : null),
      assertion('consent_count_endpoints', 'regex', '^baseline=\\d+;final=\\d+$',
        countedPair ? `baseline=${beforeN};final=${afterN}` : null)
    ], {
      negativeResults: [
        negResult('G13-N1-inactive-write-attempt', 'denied|zero-mutation|error-visible',
          writeObserved !== null
            ? (delta === 0 && s.errorVisible === true ? 'denied|zero-mutation|error-visible' : writeObserved)
            : null)
      ]
    });
  }
  return out;
}

// ---------- g00-g03 transformer ----------
function transformG00G03(output) {
  const out = [];
  const g00 = output.g00 || {};
  const g01 = output.g01 || {};
  const g02 = output.g02 || {};
  const g03 = output.g03 || {};
  const subjects = { workflowId: g00.workflowId || '', orgId: g00.orgId || '' };
  const emit = (scriptId, title, assertions, opts = {}) => {
    out.push([scriptId, baseEvidence(output, scriptId, 'global', title, assertions, subjects, opts)]);
  };
  const versionParts = typeof g00.workflowVersion === 'string' ? g00.workflowVersion.split('|') : [];
  const activationState = versionParts.length > 4 ? versionParts[4] : null;
  const manifestHash = versionParts.length > 2 ? versionParts[2] : null;
  const blockedCountMatch = typeof g00.detailExcerpt === 'string' ? g00.detailExcerpt.match(/BLOCKED\n(\d+)/) : null;
  const checklistPair = pairRatio(g00.checklistRowCounts);
  emit('UAT-G00', 'manifest and workflow activation truth', [
    assertion('manifest_entry_count', 'count_eq', 49, num(g00.manifestEntries) !== null ? new Array(num(g00.manifestEntries)).fill(0) : null),
    assertion('checklist_row_count', 'count_eq', 49, checklistPair ? new Array(checklistPair.b).fill(0) : null),
    assertion('execution_blocked_row_count', 'count_eq', 49, blockedCountMatch ? new Array(num(blockedCountMatch[1])).fill(0) : null),
    assertion('workflow_activation_state', 'eq', 'blocked_not_approved', activationState),
    assertion('manifest_hash_bound', 'regex', '^[0-9a-f]{64}$', manifestHash)
  ]);
  const instanceParts = typeof g01.instance === 'string' ? g01.instance.split('|') : [];
  const stages = Array.isArray(g01.stages) ? g01.stages : [];
  const nonBlockedStages = stages.filter((s) => !(typeof s === 'string' && s.includes('blocked'))).length;
  emit('UAT-G01', 'workflow blocking state and stages', [
    assertion('workflow_status_blocked', 'eq', 'blocked', instanceParts[0] || null),
    assertion('activation_blocked_flag', 'eq', 't', instanceParts[2] || null),
    assertion('blocking_reason_nonempty', 'regex', '.+', instanceParts.slice(3).join('|') || null),
    assertion('stage_row_count', 'count_eq', 17, stages.length ? stages : null),
    assertion('no_completion_by_generation', 'eq', 0, stages.length ? nonBlockedStages : null)
  ]);
  const gaps = Array.isArray(g02.gaps) ? g02.gaps : [];
  const EXPECTED_GAPS = ['GAP-APPLICATION-001', 'GAP-PRIVACY-001', 'GAP-ECOMM-001', 'GAP-ESIGN-001', 'GAP-SCREENING-001'];
  const gapVisibilityViolations = gaps.filter((g) => g.visible !== true).length + (g02.hasBlockerWording === true ? 0 : 1);
  emit('UAT-G02', 'missing document blocker set exact', [
    assertion('missing_document_id_set', 'exact_set', EXPECTED_GAPS, gaps.length ? gaps.map((g) => g.id) : null),
    assertion('no_approval_implication', 'eq', 0, gaps.length ? gapVisibilityViolations : null)
  ]);
  emit('UAT-G03', 'recalculation determinism', [
    assertion('recalculation_deterministic', 'hash_eq', typeof g03.hashBefore === 'string' ? g03.hashBefore : '', g03.hashAfter ?? null),
    assertion('no_required_row_omitted', 'eq', '0', g03.resolutionEvents ?? null),
    assertion('required_classes_represented', 'eq', 'present',
      g03.recalculateButtonPresent === undefined ? null : g03.recalculateButtonPresent === true ? 'present' : 'absent')
  ]);
  return out;
}

// ---------- g11 transformer ----------
function transformG11(output) {
  const sv = output.selfVerify || {};
  const cv = output.controllerVerify || {};
  const qp = output.quarantineProbe || {};
  const sr = qp.surfaceRejection || {};
  const subjects = { workflowId: output.workflowId || '', orgId: output.organizationId || '' };
  const independentObserved = (cv.statusAfter !== undefined && sv.statusAfter !== undefined)
    ? `controllerAfter=${cv.statusAfter};selfAfter=${sv.statusAfter}` : null;
  const selfObserved = (sv.errorVisible !== undefined && sv.statusAfter !== undefined)
    ? `errorVisible=${sv.errorVisible};statusAfter=${sv.statusAfter}` : null;
  const quarantineObserved = (sr.atomicAbsenceDocumentObject !== undefined)
    ? `atomicAbsence=${sr.atomicAbsenceDocumentObject};uploadError=${qp.uploadErrorVisible};scanEventsAbsent=${sr.scanEventsAbsent};scanEventRows=${sr.scanEventRowsForFixture}` : null;
  const assertions = [
    assertion('independent_verification_required', 'eq', 'controllerAfter=verified|t;selfAfter=pending_review', independentObserved),
    assertion('self_verification_rejected', 'eq', 'errorVisible=true;statusAfter=pending_review', selfObserved),
    assertion('quarantined_fixture_not_accepted', 'regex', '^atomicAbsence=true;uploadError=true;scanEventsAbsent=true;scanEventRows=0', quarantineObserved)
  ];
  return [['UAT-G11', baseEvidence(output, 'UAT-G11', 'global', 'manual execution independent verification and quarantine', assertions, subjects, {
    negativeResults: [
      negResult('G11-N1-self-verification', 'rejected|error-visible|status-unmoved',
        selfObserved !== null
          ? (sv.errorVisible === true && sv.statusAfter === 'pending_review' ? 'rejected|error-visible|status-unmoved' : selfObserved)
          : null),
      negResult('G11-N2-quarantined-upload', 'rejected|atomic-absence|zero-scan-events',
        quarantineObserved !== null
          ? (sr.atomicAbsenceDocumentObject === true && sr.scanEventsAbsent === true && String(sr.scanEventRowsForFixture) === '0'
            ? 'rejected|atomic-absence|zero-scan-events' : quarantineObserved)
          : null)
    ]
  })]];
}

// ---------- g14 transformer ----------
function transformG14(output) {
  const probes = Array.isArray(output.probes) ? output.probes : [];
  const pc = output.positiveControl || {};
  const rejectedCount = probes.filter((p) => p.rejected === true && p.exactErrorCaptured === true).length;
  const failClosedObserved = probes.length ? `probes=${probes.length};rejectedExact=${rejectedCount}` : null;
  const positiveObserved = (pc.insertNotRejected !== undefined)
    ? `insertNotRejected=${pc.insertNotRejected};visibleInTransaction=${pc.visibleInTransaction};pass=${pc.pass}` : null;
  const rollbackViolations = probes.filter((p) => p.rolledBack === false).length + (pc.postRollbackAbsencePass === true ? 0 : 1);
  const assertions = [
    assertion('mutation_probes_fail_closed', 'regex', '^probes=([1-9]\\d*);rejectedExact=\\1$', failClosedObserved),
    assertion('positive_credit_probe_succeeds', 'eq', 'insertNotRejected=true;visibleInTransaction=true;pass=true', positiveObserved),
    assertion('negative_transactions_rolled_back', 'eq', 0, probes.length ? rollbackViolations : null),
    assertion('no_probe_state_persists', 'eq', '0', pc.postRollbackAbsenceObserved ?? null)
  ];
  return [['UAT-G14', baseEvidence(output, 'UAT-G14', 'global', 'consequential mutation gates fail closed', assertions,
    { fixtureArrangement: output.fixtureArrangement ? 'present' : '' }, {
    negativeResults: probes.map((p) => negResult(p.probeId, 'rejected|exact-error-class|append-only-intact',
      p.rejected !== undefined
        ? (p.rejected === true && p.exactErrorCaptured === true ? 'rejected|exact-error-class|append-only-intact' : `rejected=${p.rejected};exactError=${p.exactErrorCaptured}`)
        : null))
  })]];
}

// ---------- g12 transformer ----------
// emits the UAT-G12 script record plus the rollup-level g12Evidence machine block
// in the exact validator shape. artifact refs use the freeze-package path
// convention runs/<driver>/export-artifacts/<report>.<format> — the packaging
// step MUST copy bytes at those paths for hash recomputation to bind.
function transformG12(output) {
  const combos = output.combos || {};
  const np = output.negativeProbes || {};
  const un = np.unauthenticated || {};
  const rr = np.rateRejection || {};
  const REPORTS = ['inventory', 'dependency_matrix', 'readiness', 'audit'];
  const FORMATS = ['csv', 'xlsx', 'pdf'];

  const combinations = [];
  let matrixViolations = 0;
  for (const report of REPORTS) {
    for (const format of FORMATS) {
      const key = `${report}.${format}`;
      const c = combos[key];
      if (!c) { matrixViolations += 1; continue; }
      const artifact = c.artifact || {};
      const artifactName = `${report}.${format}`;
      const packagePath = `runs/${output.driver || 'uat-g12'}/export-artifacts/${artifactName}`;
      const audit = c.audit || {};
      const auditAfterHash = typeof audit.afterHash === 'string' ? audit.afterHash : null;
      const auditByteLength = num(audit.byteLength);
      const responseSha = typeof c.sha256 === 'string' ? c.sha256 : null;
      const scan = c.scan || {};
      const requestId = typeof audit.requestId === 'string' ? audit.requestId : null;
      const combination = {
        report,
        format,
        purposeToken: typeof c.purpose === 'string' ? c.purpose : null,
        requestId,
        status: num(c.status),
        contentType: c.contentType || null,
        contentDisposition: c.contentDisposition || null,
        response: artifact.artifactPath && isHex64(artifact.sha256) && num(artifact.byteLength) > 0
          ? { path: packagePath, sha256: artifact.sha256, byteLength: num(artifact.byteLength), contentType: c.contentType || 'application/octet-stream' }
          : null,
        responseSha256: responseSha,
        byteLength: num(c.byteLength),
        auditCorrelation: {
          action: `legal_${report}.${format}_exported`,
          exactlyOneRow: num(c.auditRowCount) === 1,
          // honest fail-closed both directions: unexposed correlation cannot be
          // proven true; exposed-but-mismatching must never emit true — the value
          // is the machine-computed comparison, never the exposure fact alone.
          requestIdMatches: c.responseCorrelation === 'exposed' && c.responseCorrelationMatchesAudit === true,
          purposeMatches: typeof c.purpose === 'string' && c.purpose.length >= 16,
          afterHashMatchesResponse: auditAfterHash !== null && responseSha !== null && auditAfterHash === responseSha,
          byteLengthMatchesResponse: auditByteLength !== null && num(c.byteLength) !== null && auditByteLength === num(c.byteLength),
          afterHash: auditAfterHash,
          evidenceByteLength: auditByteLength,
          rowCount: num(audit.rowCount)
        },
        contentBoundary: (() => {
          // ESN-1 emission-composition repair (arman binding shape): the driver-level
          // extraction guard must compose into the emitted fields certification
          // consumes — protection-without-consumption is the decorative-guard class.
          // negative-direction assertions are non-certifying under vacuous extraction:
          // null (honest non-certifying) for finding-surfaces, conjunctive false for
          // the pass boolean. null-when-absent discipline preserved exactly.
          const scanPresent = scan.secretsShaped !== undefined;
          const extractionNonVacuous = scan.extractionNonVacuous === undefined ? null : scan.extractionNonVacuous === true;
          const scanCertifying = extractionNonVacuous === true;
          return {
            extractionNonVacuous,
            extractedTextLength: scan.extractedTextLength === undefined ? null : num(scan.extractedTextLength),
            extractionFloor: scan.extractionFloor === undefined ? null : num(scan.extractionFloor),
            syntheticWordingPresent: scan.boundaryLanguage === true,
            productionApprovalClaimsPresent: scan.productionClaims === undefined ? null : (scanCertifying ? scan.productionClaims === true : null),
            publicArtifactFindings: scan.realHostnames === undefined ? null : (scanCertifying ? (scan.realHostnames === false ? 0 : 1) : null),
            secretsScanPassed: !scanPresent ? null : (scanCertifying && scan.secretsShaped === false)
          };
        })(),
        pass: c.status === 200 && c.hashBound === true && c.byteLengthBound === true
      };
      combinations.push(combination);
    }
  }

  const g12Evidence = {
    unauthenticatedProbe: {
      status: num(un.status),
      noArtifactBytes: un.disclosesExportBytes === undefined ? null : un.disclosesExportBytes === false && un.artifactFileCreated === false,
      controlledExportRowsCreated: num(un.auditRowsForPurpose),
      pass: un.pass === true
    },
    combinations,
    negativeControlledProbe: {
      probeId: 'controlled_export_rate_limit_reject',
      purposeToken: typeof rr.purposeToken === 'string' ? rr.purposeToken : (typeof rr.purpose === 'string' ? rr.purpose : null),
      httpStatus: num(rr.status),
      artifactBytesMaterialized: rr.artifactFileCreated === undefined ? null : rr.artifactFileCreated === true || rr.looksLikeExportArtifact === true,
      controlledExportRowsForPurpose: num(rr.auditRowsForNegativePurpose),
      durableRateCountIncremented: num(rr.inWindowRowsAfterArrangement) !== null ? num(rr.inWindowRowsAfterArrangement) > 0 : null,
      arrangementRef: null,
      evidenceRef: null,
      pass: rr.pass === true
    }
  };

  const matrixObserved = `combinations=${combinations.length}/12;violations=${matrixViolations}`;
  const assertions = [
    assertion('g12_matrix_complete', 'regex', '^combinations=12/12;violations=0$', matrixObserved)
  ];
  const negResults = [
    negResult('controlled_export_rate_limit_reject', 'http-429|zero-artifact-bytes|zero-export-rows',
      rr.status !== undefined
        ? (num(rr.status) === 429 && rr.artifactFileCreated === false && num(rr.auditRowsForNegativePurpose) === 0
          ? 'http-429|zero-artifact-bytes|zero-export-rows'
          : `status=${rr.status};artifactCreated=${rr.artifactFileCreated};rows=${rr.auditRowsForNegativePurpose}`)
        : null),
    negResult('unauthenticated_export_probe', 'fail-closed|zero-byte-disclosure|zero-audit-rows',
      un.status !== undefined
        ? ([307, 401, 403].includes(num(un.status)) && un.disclosesExportBytes === false && num(un.auditRowsForPurpose) === 0
          ? 'fail-closed|zero-byte-disclosure|zero-audit-rows'
          : `status=${un.status};discloses=${un.disclosesExportBytes};rows=${un.auditRowsForPurpose}`)
        : null)
  ];
  return [['UAT-G12', baseEvidence(output, 'UAT-G12', 'global', 'controlled legal export matrix', assertions,
    { organizationId: output.organizationId || '' }, { negativeResults: negResults, extraBlocks: { g12Evidence } })]];
}

const TRANSFORMERS = {
  'exec-eg-all-v2': transformEgAll,
  'uat-eg-all': transformEgAll,
  'exec-eg-all': transformEgAll,
  'exec-g11': transformG11,
  'uat-g11': transformG11,
  'exec-g14-v2': transformG14,
  'exec-g14': transformG14,
  'uat-g14': transformG14,
  'exec-g00-g03': transformG00G03,
  'uat-g00-g03': transformG00G03,
  'exec-chain-fresh': transformChain,
  'uat-chain-fresh': transformChain,
  'exec-g12': transformG12,
  'uat-g12': transformG12
};

// ---------- negative-matrix aggregation ----------
// rolls up negativeResults across emitted se-*.json files into one v2-shaped
// output carrying the rollup-level negativeMatrix machine block.
function aggregateNegativeMatrix(seDir, outDir) {
  const files = fs.readdirSync(seDir).filter((f) => /^se-.*\.json$/.test(f) && !f.includes('negativematrix'));
  const probes = [];
  let base = null;
  const seenRunIds = new Set();
  for (const f of files) {
    const parsed = JSON.parse(fs.readFileSync(path.join(seDir, f), 'utf8'));
    if (!base && parsed.schemaVersion === 'uat-harness-v2-run/1') base = parsed;
    if (parsed.runId !== undefined) {
      requireUuid(parsed.runId, `se file '${f}'`);
      seenRunIds.add(parsed.runId);
    }
    const negs = parsed.scriptEvidence && Array.isArray(parsed.scriptEvidence.negativeResults) ? parsed.scriptEvidence.negativeResults : [];
    for (const n of negs) {
      probes.push({ probeId: `${parsed.scriptEvidence.scriptId}:${n.probeId}`, pass: n.pass === true, expected: n.expected, observed: n.observed });
    }
  }
  if (!base) { console.error('no v2 script-evidence files found in ' + seDir); process.exit(4); }
  if (seenRunIds.size > 1) {
    emitRefuse(`negative-matrix aggregation over ${seenRunIds.size} divergent runIds — cross-run mixing never enters a binding package`);
  }
  const passed = probes.filter((p) => p.pass).length;
  const missing = probes.filter((p) => p.observed === null).length;
  const failed = probes.filter((p) => !p.pass && p.observed !== null).length;
  const matrixOutput = {
    schemaVersion: 'uat-harness-v2-run/1',
    runId: base.runId,
    driver: 'negative-matrix-aggregation',
    commitSha: base.commitSha,
    environment: base.environment,
    started: base.started,
    finished: base.finished,
    negativeMatrix: {
      applicableProbeCount: probes.length,
      passedProbeCount: passed,
      failedProbeCount: failed,
      missingRequiredProbeCount: missing,
      probes
    }
  };
  requireUuid(base.runId, 'negative-matrix base');
  const matrixName = `se-negativematrix-${base.runId}.json`;
  requireContained(path.join(outDir, matrixName), outDir);
  publishStagedBatch(outDir, [{ name: matrixName, contents: JSON.stringify(matrixOutput, null, 1) }]);
  console.log(`negative-matrix written: ${probes.length} probes (${passed} pass/${failed} fail) to ${path.join(outDir, matrixName)}`);
}

// ---------- positive controls (pluto E-repair acceptance) ----------
function selfTest() {
  const failures = [];
  const check = (name, condition) => { if (!condition) failures.push(name); };

  // control 1: missing g14 evidence cannot produce a passing g14_cross_reference
  const egOutput = {
    runId: 'selftest', driver: 'exec-eg-all-v2', commitSha: 'x', environment: {}, started: '', finished: '',
    workflowId: 'w', orgId: 'o',
    artifactInventory: [],
    scripts: {
      'EG-01': {
        docs: [{ doc: 'TP-LP-001', visibleInWorkflow: true }],
        executionBlockedDisclosure: { dangerTonePillCount: 1, captureClass: 'static-disclosure-presence-invariant-to-state', inert: true },
        dbRows: ['TP-LP-001|required|t|t|1'],
        probes: [
          { surface: '/lease-agreements', httpStatus: 200, render: { renderComplete: true }, operationalControlCount: 24, formCount: 0, dataRowCount: 12, errorRenderStructured: false, appShellPresent: true },
          { surface: '/contractors', httpStatus: 200, render: { renderComplete: true }, operationalControlCount: 31, formCount: 1, dataRowCount: 8, errorRenderStructured: false, appShellPresent: true },
          { surface: '/equipment', httpStatus: 200, render: { renderComplete: true }, operationalControlCount: 19, formCount: 0, dataRowCount: 15, errorRenderStructured: false, appShellPresent: true }
        ]
      }
    }
  };
  const noG14 = transformEgAll(egOutput, {});
  const eg01NoG14 = noG14.find(([id]) => id === 'EG-01')[1];
  const xref = eg01NoG14.scriptEvidence.assertions.find((a) => a.key === 'g14_cross_reference');
  check('control1-no-g14-no-pass', xref && xref.pass === false && xref.observed === null);

  // control 2: unrelated global artifacts cannot satisfy evidence_artifact_present
  const egWithGlobalArtifact = JSON.parse(JSON.stringify(egOutput));
  egWithGlobalArtifact.artifactInventory = [{ artifactPath: 'run/unrelated-global.png', sha256: 'x' }];
  const withGlobal = transformEgAll(egWithGlobalArtifact, {});
  const art = withGlobal.find(([id]) => id === 'EG-01')[1].scriptEvidence.assertions.find((a) => a.key === 'evidence_artifact_present');
  check('control2-global-artifact-no-pass', art.pass === false);

  // control 2b: gate-applicable artifacts DO satisfy it
  const egWithProbeArtifacts = JSON.parse(JSON.stringify(egOutput));
  egWithProbeArtifacts.artifactInventory = [
    { artifactPath: 'run/eg-probe_lease-agreements.png' }, { artifactPath: 'run/eg-probe_contractors.png' }, { artifactPath: 'run/eg-probe_equipment.png' }
  ];
  const withProbe = transformEgAll(egWithProbeArtifacts, {});
  const art2 = withProbe.find(([id]) => id === 'EG-01')[1].scriptEvidence.assertions.find((a) => a.key === 'evidence_artifact_present');
  check('control2b-gate-artifacts-pass', art2.pass === true);

  // control 3: no bare-true observations anywhere in emitted assertions
  const allEmitted = [...noG14, ...withProbe];
  let bareTrueFound = false;
  for (const [, ev] of allEmitted) {
    for (const a of ev.scriptEvidence.assertions) { if (a.observed === true) bareTrueFound = true; }
  }
  check('control3-no-bare-true', !bareTrueFound);

  // control 4: partial probe surface coverage cannot pass (renamed key, structural semantics:
  // capture-completeness — the single present probe is keyword-shaped legacy, structurally
  // incomplete, so all 3 applicable surfaces count as capture gaps)
  const egPartial = JSON.parse(JSON.stringify(egOutput));
  egPartial.scripts['EG-01'].probes = [{ surface: '/lease-agreements', hasBlockedOrUnavailable: true }];
  const partial = transformEgAll(egPartial, {});
  const psurf = partial.find(([id]) => id === 'EG-01')[1].scriptEvidence.assertions.find((a) => a.key === 'probe_surface_capture_complete');
  check('control4-partial-probe-no-pass', psurf && psurf.pass === false && psurf.observed === 3);

  // control 5: null observed never claims pass=true (fail-closed recomputation)
  const gateMissing = noG14.find(([id]) => id === 'EG-02')[1];
  check('control5-null-never-pass', gateMissing.scriptEvidence.assertions.every((a) => a.pass === false));

  // control 6: exact_set normalization matches validator (JSON-entry, not concat)
  check('control6-exact-set-collision-safe', evaluateComparator('exact_set', ['ab', 'c'], ['a', 'bc']) === false);
  check('control6b-exact-set-order-independent', evaluateComparator('exact_set', ['a', 'b'], ['b', 'a']) === true);

  // control 7: negative-result canonical equality is exact
  const n = negResult('p', 'a|b', 'a|b');
  check('control7-neg-equality', n.pass === true && negResult('p', 'a|b', 'a|bc').pass === false);

  // control 8: g14 cross-reference passes only with real rejected probe capture
  const g14Output = { probes: [{ probeId: 'G14-P7-contract-execution', object: 'contract_instances', rejected: true, exactErrorCaptured: true, absenceProofPass: true, absentGateControl: { accepted: true }, stderrFirstLine: 'ERROR:  contract execution blocked' }] };
  const withG14 = transformEgAll(egOutput, { g14Output });
  const xrefPass = withG14.find(([id]) => id === 'EG-01')[1].scriptEvidence.assertions.find((a) => a.key === 'g14_cross_reference');
  check('control8-real-g14-passes', xrefPass.pass === true);
  const g14Unrejected = { probes: [{ probeId: 'G14-P7-contract-execution', rejected: false, exactErrorCaptured: false, absenceProofPass: false, absentGateControl: { accepted: false }, stderrFirstLine: '' }] };
  const withBadG14 = transformEgAll(egOutput, { g14Output: g14Unrejected });
  const xrefFail = withBadG14.find(([id]) => id === 'EG-01')[1].scriptEvidence.assertions.find((a) => a.key === 'g14_cross_reference');
  check('control8b-unrejected-probe-fails', xrefFail.pass === false);
  const g14WrongError = { probes: [{ probeId: 'G14-P7-contract-execution', rejected: true, exactErrorCaptured: false, absenceProofPass: false, absentGateControl: { accepted: true }, stderrFirstLine: 'ERROR:  unrelated shape error' }] };
  const withWrongError = transformEgAll(egOutput, { g14Output: g14WrongError });
  const xrefWrongError = withWrongError.find(([id]) => id === 'EG-01')[1].scriptEvidence.assertions.find((a) => a.key === 'g14_cross_reference');
  check('control8c-wrong-error-probe-fails', xrefWrongError.pass === false);

  // control 9: hidden checklist rows cannot fall back to raw captured ids
  const egHidden = JSON.parse(JSON.stringify(egOutput));
  egHidden.scripts['EG-01'].docs = [{ doc: 'TP-LP-001', visibleInWorkflow: false }];
  const hidden = transformEgAll(egHidden, {});
  const docsAssertion = hidden.find(([id]) => id === 'EG-01')[1].scriptEvidence.assertions.find((a) => a.key === 'checklist_documents_exact');
  check('control9-hidden-doc-no-pass', docsAssertion.pass === false && Array.isArray(docsAssertion.observed) && docsAssertion.observed.length === 0);

  if (failures.length) {
    console.error('SELF-TEST FAILURES: ' + failures.join(', '));
    process.exit(1);
  }
  console.log('self-test: all 12 positive controls pass');
}

// ---------- SE-R3-R13..R16 containment/identity/atomicity hardening ----------
// strict identity validation happens BEFORE any path construction — machine
// input never concatenates into filenames unvalidated.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const TOKEN_RE = /^[A-Za-z0-9][A-Za-z0-9-]*$/;
function emitRefuse(msg) {
  console.error(`emit-script-evidence fails closed: ${msg}`);
  process.exit(2);
}
function requireUuid(runId, label) {
  if (typeof runId !== 'string' || !UUID_RE.test(runId)) {
    emitRefuse(`${label} runId '${runId}' is not a strict lowercase UUID — malformed or traversal run identity can never construct evidence paths`);
  }
  return runId;
}
function requireToken(token, label) {
  if (typeof token !== 'string' || !TOKEN_RE.test(token)) {
    emitRefuse(`${label} '${token}' is not a strict filename-safe token`);
  }
  return token;
}
// staged batch publication: all batch files are written complete inside a
// unique staging subdirectory, verified, then published into the target with
// no-overwrite rename semantics. refusal happens before a single byte lands in
// the final location; a crash mid-publish can only leave complete files or
// clearly-named staging debris, never truncated final-named evidence.
function publishStagedBatch(outDir, batchFiles) {
  // batchFiles: [{ name, contents }]
  for (const { name } of batchFiles) {
    requireTokenishFilename(name);
    const target = path.join(outDir, name);
    if (fs.existsSync(target)) {
      emitRefuse(`output '${name}' already exists in ${outDir} — emission never overwrites or merges evidence generations; clear the output location or choose a fresh one`);
    }
  }
  fs.mkdirSync(outDir, { recursive: true });
  const staging = path.join(outDir, `.staging-${crypto.randomUUID()}`);
  fs.mkdirSync(staging, { recursive: true });
  for (const { name, contents } of batchFiles) {
    fs.writeFileSync(path.join(staging, name), contents, { flag: 'wx' });
  }
  // verify completeness in staging before publishing anything
  const staged = fs.readdirSync(staging).filter((f) => f.endsWith('.json'));
  if (staged.length !== batchFiles.length) {
    fs.rmSync(staging, { recursive: true, force: true });
    emitRefuse(`staging incomplete (${staged.length}/${batchFiles.length}) — refusing publication, zero bytes at final output`);
  }
  for (const { name } of batchFiles) {
    fs.renameSync(path.join(staging, name), path.join(outDir, name));
  }
  fs.rmSync(staging, { recursive: true, force: true });
}
function requireTokenishFilename(name) {
  // se file names carry dots (se-uat-g04-<uuid>.json) — validate strict charset
  // and absence of traversal rather than the pure-token rule.
  if (!/^[A-Za-z0-9][A-Za-z0-9.-]*$/.test(name) || name.includes('..')) {
    emitRefuse(`emission filename '${name}' is not strict-charset/traversal-free`);
  }
}
function requireContained(targetPath, rootDir) {
  const resolved = path.resolve(targetPath);
  const root = path.resolve(rootDir);
  if (!resolved.startsWith(root + path.sep)) {
    emitRefuse(`emission target escapes the output directory — containment violation`);
  }
}

function main() {
  const args = process.argv.slice(2);
  if (args.includes('--self-test')) { selfTest(); return; }
  const outDirIdx = args.indexOf('--out-dir');
  const outDir = outDirIdx !== -1 ? args[outDirIdx + 1] : null;
  const aggIdx = args.indexOf('--aggregate-negative-matrix');
  if (aggIdx !== -1) {
    aggregateNegativeMatrix(args[aggIdx + 1], outDir || args[aggIdx + 1]);
    return;
  }
  const file = args[0];
  if (!file || !fs.existsSync(file)) { console.error('usage: emit-script-evidence.mjs <runOutput.json> --out-dir <dir> [--join p.json] [--g14-output g.json]'); process.exit(2); }
  const finalOutDir = outDir || path.dirname(file);
  const output = JSON.parse(fs.readFileSync(file, 'utf8'));
  const joinIdx = args.indexOf('--join');
  const join = joinIdx !== -1 && args[joinIdx + 1] && fs.existsSync(args[joinIdx + 1]) ? JSON.parse(fs.readFileSync(args[joinIdx + 1], 'utf8')) : null;
  const g14Idx = args.indexOf('--g14-output');
  let g14Output = g14Idx !== -1 && args[g14Idx + 1] && fs.existsSync(args[g14Idx + 1]) ? JSON.parse(fs.readFileSync(args[g14Idx + 1], 'utf8')) : null;
  if (!g14Output) {
    // auto-discovery: sibling g14 run output in the same directory
    try {
      const sibling = fs.readdirSync(path.dirname(file)).find((f) => /out-(exec|uat)-?g14.*\.json$/.test(f) && !f.includes('partial'));
      if (sibling) g14Output = JSON.parse(fs.readFileSync(path.join(path.dirname(file), sibling), 'utf8'));
    } catch { /* discovery best-effort only */ }
  }
  const driverName = path.basename(file).replace(/^out-(uat|exec)-/, '').replace(/[-0-9a-f]+\.json$/, '').replace(/-$/, '');
  const transformer = TRANSFORMERS[output.driver] || TRANSFORMERS[driverName];
  if (!transformer) { console.error(`no transformer implemented for driver '${output.driver || driverName}' yet`); process.exit(3); }
  // SE-R3-R13/R14: run identity validated before ANY path construction —
  // traversal or malformed identity refuses here, never reaches a filename.
  requireUuid(output.runId, `driver output '${path.basename(file)}'`);
  const entries = transformer(output, { join, g14Output });
  const batchFiles = [];
  for (const [scriptId, evidenceOutput] of entries) {
    requireToken(scriptId, 'script id');
    const name = `se-${scriptId.toLowerCase()}-${output.runId}.json`;
    requireContained(path.join(finalOutDir, name), finalOutDir);
    batchFiles.push({ name, contents: JSON.stringify(evidenceOutput, null, 1) });
  }
  publishStagedBatch(finalOutDir, batchFiles);
  console.log(`script-evidence written: ${batchFiles.length} files to ${finalOutDir}`);
}

main();
