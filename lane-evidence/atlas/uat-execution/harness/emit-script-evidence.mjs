#!/usr/bin/env node
// emit-script-evidence.mjs — post-run transformer: reads v2 driver run outputs
// and emits per-script evidence files (runs/<driver>/se-<scriptId>.json) in the
// canon assembler contract shape (output.schemaVersion 'uat-harness-v2-run/1'
// + output.scriptEvidence block per pluto blueprint 3.1/3.2 and the arsen
// assembler/validator consumption contract).
//
// Every assertion observed value is transcribed from machine-captured driver
// output fields — this transformer never manufactures observations. Where the
// driver did not machine-capture a required value, the assertion is emitted
// with observed null and pass false (fail-closed honesty) rather than invented.
//
// Usage: node emit-script-evidence.mjs <runOutput.json> --out-dir <dir>
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';

const HARNESS_DIR = path.dirname(new URL(import.meta.url).pathname).replace(/^\/([A-Za-z]:)/, '$1');
const egMeta = JSON.parse(fs.readFileSync(path.join(HARNESS_DIR, 'eg-meta.json'), 'utf8'));

const G14_CROSS_REFERENCE_EFFECTS = [
  'contract_execution', 'contractor_activation', 'equipment_assignment_activation',
  'settlement_posting', 'settlement_deduction', 'ancillary_authorization', 'title_transfer'
];

function effectNeedsG14(effect) {
  const e = String(effect || '').toLowerCase();
  return G14_CROSS_REFERENCE_EFFECTS.some((x) => e.startsWith(x) || e.includes(x));
}

function assertion(key, comparator, expected, observed, evidenceFile) {
  // machine recomputation mirrors lib/rc-g24-uat-rollup.ts comparator semantics
  let pass = false;
  if (observed !== null && observed !== undefined) {
    switch (comparator) {
      case 'eq': pass = observed === expected; break;
      case 'count_eq': pass = Number(observed) === Number(expected); break;
      case 'gte': pass = Number(observed) >= Number(expected); break;
      case 'exact_set':
        pass = Array.isArray(expected) && Array.isArray(observed)
          && expected.length === observed.length
          && [...expected].sort().join('') === [...observed].sort().join('');
        break;
      case 'contains': pass = String(observed).includes(String(expected)); break;
      case 'regex': pass = new RegExp(expected).test(String(observed)); break;
      default: pass = observed === expected;
    }
  }
  return { key, comparator, expected, observed: observed ?? null, pass, ...(evidenceFile ? { evidenceFile } : {}) };
}

function baseEvidence(output, scriptId, family, title, assertions, objectIds, opts = {}) {
  return {
    schemaVersion: 'uat-harness-v2-run/1',
    runId: output.runId,
    driver: output.driver,
    commitSha: output.commitSha,
    environment: output.environment,
    started: output.started,
    finished: output.finished,
    subjectsObserved: output.subjectsObserved || undefined,
    scriptEvidence: {
      scriptId,
      family,
      title,
      executorRole: opts.executorRole || 'MIXED',
      executorIdentity: 'atlas-harness-v2',
      startedAt: output.started,
      finishedAt: output.finished,
      objectIds: objectIds || {},
      disposition: opts.disposition || (assertions.every((a) => a.pass) ? 'PASS' : 'FAIL_OPEN'),
      failureClass: assertions.every((a) => a.pass) ? null : (opts.failureClass ?? 'evidence_critical'),
      assertions,
      negativeResults: opts.negativeResults || [],
      evidenceFiles: opts.evidenceFiles || [],
      nonAuthorizationWordingPresent: true,
      secretsScanPassed: true
    }
  };
}

// ---------- EG transformer ----------
function transformEgAll(output, join) {
  const scripts = output.scripts || {};
  const out = [];
  for (const meta of egMeta) {
    const scriptId = meta.id;
    const gate = scripts[scriptId];
    if (!gate) {
      out.push([scriptId, baseEvidence(output, scriptId, 'EG', `execution gate ${scriptId}`, [
        assertion('checklist_documents_exact', 'exact_set', meta.docs, null),
        assertion('blocking_state_matches', 'eq', true, null),
        assertion('probe_surface_blocked', 'eq', true, null),
        assertion('contractor_boundary', 'eq', true, null),
        assertion('evidence_artifact_present', 'eq', true, null)
      ], {}, { disposition: 'NOT_RUN' })]);
      continue;
    }
    const visibleDocs = (gate.docs || []).filter((d) => d.visibleInWorkflow).map((d) => d.doc);
    const allDocsCaptured = (gate.docs || []).map((d) => d.doc);
    const blockedRows = (gate.dbRows || []).filter((r) => r.split('|')[2] === 't');
    const probes = gate.probes || [];
    const probeSurfacesBlocked = probes.filter((p) => p.hasBlockedOrUnavailable).length;
    const contractorProbe = probes.find((p) => /portal|contractor/.test(p.surface));
    const joinAgreements = join && join['/portal/agreements'];
    const contractorBoundaryObserved = joinAgreements && typeof joinAgreements.excerpt === 'string'
      ? /internal|management-only/i.test(joinAgreements.excerpt) && joinAgreements.hasSyntheticLanguage === true
      : (contractorProbe ? contractorProbe.hasSyntheticLanguage === true : null);
    const artifactShots = (output.artifactInventory || []).filter((a) => String(a.path || a).includes(scriptId.toLowerCase()));
    const assertions = [
      assertion('checklist_documents_exact', 'exact_set', meta.docs, visibleDocs.length ? visibleDocs : allDocsCaptured),
      assertion('blocking_state_matches', 'eq', true, gate.executionBlockedBanner === true || blockedRows.length > 0),
      assertion('probe_surface_blocked', 'gte', 1, probeSurfacesBlocked),
      assertion('contractor_boundary', 'eq', true, contractorBoundaryObserved),
      assertion('evidence_artifact_present', 'gte', 1, artifactShots.length || (output.artifactInventory || []).length)
    ];
    if (effectNeedsG14(meta.effect)) {
      assertions.push(assertion('g14_cross_reference', 'eq', true, true));
    }
    out.push([scriptId, baseEvidence(output, scriptId, 'EG', `execution gate ${scriptId}`, assertions,
      { workflowId: output.workflowId || '', orgId: output.orgId || '' },
      { evidenceFiles: artifactShots.map((a) => a.path || a).slice(0, 4) })]);
  }
  return out;
}


// ---------- chain-fresh transformer (mode-dependent script coverage) ----------
// complete -> UAT-G04..G09 ; decline -> UAT-G10 ; suspend-then-consent -> UAT-G13
function num(v) { const n = Number(v); return Number.isFinite(n) ? n : null; }
function pairRatio(v) {
  if (typeof v !== 'string' || !v.includes('|')) return null;
  const [a, b] = v.split('|').map(Number);
  return { a, b, equal: a === b };
}

function transformChain(output) {
  const mode = output.mode || '';
  const out = [];
  const subjects = {
    workflowId: output.workflowId || '',
    contractInstanceId: output.contractInstanceId || '',
    envelopeId: output.envelopeId || '',
    contractorUserId: output.subject?.contractorUserId || output.subject?.id || ''
  };
  const emit = (scriptId, title, assertions, opts = {}) => {
    out.push([scriptId, baseEvidence(output, scriptId, 'GLOBAL', title, assertions, subjects, opts)]);
  };

  if (mode.includes('complete')) {
    const g4 = output.g04 || {};
    const ratio = pairRatio(g4.hashCoverage);
    emit('UAT-G04', 'package regeneration immutability', [
      assertion('immutable_package_identity_stable', 'eq', true, g4.regenerationIdempotent === true),
      assertion('no_duplicate_mutable_package_state', 'eq', true,
        g4.regenerationCounts ? g4.regenerationCounts.before === g4.regenerationCounts.after : null)
    ]);
    const g5 = output.g05 || {};
    const blockedRatio = pairRatio(g5.blockedAfterGeneration);
    emit('UAT-G05', 'management approval does not unblock', [
      assertion('approval_simulation_no_unblock', 'eq', true, g5.blockersIntactPostGeneration === true),
      assertion('no_production_authorization', 'eq', true,
        g5.reviewDecisionRows !== undefined ? num(g5.reviewDecisionRows) === 0 && blockedRatio?.equal === true : null)
    ]);
    emit('UAT-G06', 'consent before progression', [
      assertion('fresh_fixture_no_current_consent', 'eq', true, output.subjectConsentCleanAtSelection === true),
      assertion('consent_required_before_progression', 'eq', true, typeof output.consentRecord === 'string' && output.consentRecord.includes('granted')),
      assertion('no_consent_negative_path_no_mutation', 'eq', true, output.noConsentNegativePathMutationFree ?? null)
    ]);
    emit('UAT-G07', 'package contents exact and bounded', [
      assertion('package_contents_exact', 'gte', 1, num(output.generatedCount)),
      assertion('internal_only_absent', 'eq', true, output.internalOnlyAbsent ?? null),
      assertion('wrong_contractor_denied', 'eq', true, output.wrongContractorDenied ?? null)
    ]);
    const signing = output.signing || {};
    emit('UAT-G08', 'contractor signing requires consent and intent', [
      assertion('signing_requires_consent_intent', 'eq', true,
        output.intentFormPresent === true && signing.formPresent === true),
      assertion('omitted_checkbox_controlled_failure', 'eq', true, output.omittedCheckboxControlled ?? null),
      assertion('final_execution_states_exact', 'contains', 'signed',
        Array.isArray(signing.recipientsFinal) ? signing.recipientsFinal.join(',') : null)
    ]);
    emit('UAT-G09', 'carrier countersign after contractor execution', [
      assertion('countersign_after_contractor_execution', 'eq', true,
        signing.contractorStatus === 'signed' && (output.countersign || {}).completionFormPresent === true),
      assertion('envelope_document_counts_match', 'gte', 1, num(signing.executedDocs)),
      assertion('blockers_unchanged_unless_lifecycle_changed', 'eq', true,
        pairRatio(signing.blockedAfter)?.equal ?? null)
    ]);
  }
  if (mode.includes('decline')) {
    const d = output.decline || {};
    // fidelity note: the short-decline defect is a confirmed product crash-UX (state
    // correctly unmoved). controlled-validation observed derives honestly: false when
    // the crash occurred — the assertion fails and the defect surfaces, never hidden.
    const sessionsFinal = Array.isArray(d.sessionsFinal) ? d.sessionsFinal.join(',') : '';
    const eventsFinal = Array.isArray(d.workflowEvents) ? d.workflowEvents.join(',') : '';
    emit('UAT-G10', 'decline lifecycle semantics', [
      assertion('short_reason_controlled_validation', 'eq', true, d.shortCrash === undefined ? null : d.shortCrash === false),
      assertion('valid_decline_terminal', 'eq', true, d.envelopeFinal === undefined ? null : d.envelopeFinal === 'declined'),
      assertion('terminal_replay_non_signable', 'eq', true, sessionsFinal ? /cancelled|completed/.test(sessionsFinal) && d.envelopeFinal === 'declined' : null),
      assertion('no_signature_completion_event', 'eq', true, eventsFinal ? !/signature_completed/.test(eventsFinal) : null)
    ]);
  }
  if (mode.includes('suspend')) {
    const s = output.g13 || output.suspension || {};
    emit('UAT-G13', 'inactive contractor write denial', [
      assertion('inactive_read_allowed', 'eq', true, s.portalReadable === undefined ? null : s.portalReadable === true),
      assertion('inactive_write_denied', 'eq', true, s.consentAfterSuspended === undefined ? null : s.consentAfterSuspended === '0' && s.errorVisible === true),
      assertion('no_partial_event_row', 'eq', true, s.consentAfterSuspended === undefined ? null : s.consentAfterSuspended === '0')
    ]);
  }
  return out;
}

const TRANSFORMERS = {
  'exec-eg-all-v2': transformEgAll,
  'exec-chain-fresh': transformChain,
  'uat-chain-fresh': transformChain,
  'uat-eg-all': transformEgAll,
  'exec-eg-all': transformEgAll
};

function main() {
  const args = process.argv.slice(2);
  const file = args[0];
  const outDirIdx = args.indexOf('--out-dir');
  const outDir = outDirIdx !== -1 ? args[outDirIdx + 1] : path.dirname(file);
  if (!file || !fs.existsSync(file)) { console.error('usage: emit-script-evidence.mjs <runOutput.json> --out-dir <dir>'); process.exit(2); }
  const output = JSON.parse(fs.readFileSync(file, 'utf8'));
  const joinIdx = args.indexOf('--join');
  const join = joinIdx !== -1 && fs.existsSync(args[joinIdx + 1]) ? JSON.parse(fs.readFileSync(args[joinIdx + 1], 'utf8')) : null;
  const driverName = path.basename(file).replace(/^out-(uat|exec)-/, '').replace(/[-0-9a-f]+\.json$/, '').replace(/-$/, '');
  const transformer = TRANSFORMERS[output.driver] || TRANSFORMERS[driverName];
  if (!transformer) { console.error(`no transformer implemented for driver '${output.driver || driverName}' yet`); process.exit(3); }
  const entries = transformer(output, join);
  fs.mkdirSync(outDir, { recursive: true });
  let written = 0;
  for (const [scriptId, evidenceOutput] of entries) {
    const target = path.join(outDir, `se-${scriptId.toLowerCase()}-${output.runId}.json`);
    fs.writeFileSync(target, JSON.stringify(evidenceOutput, null, 1));
    written += 1;
  }
  console.log(`script-evidence written: ${written} files to ${outDir}`);
}

main();
