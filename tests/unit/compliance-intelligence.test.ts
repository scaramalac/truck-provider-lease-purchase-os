import { describe, expect, it } from 'vitest';
import { classifyDocumentLapse, classifyHosRisk, composeCompliancePosition } from '../../lib/intelligence/compliance/read-model';
import type { SafetyClassification } from '../../lib/intelligence/safety/read-model';

// Compliance-intelligence witnesses (round-9 assignment 3, mutation-mandate era).
// Composition-order doctrine: downstream clean never rescues upstream unknown.

const HOUR = 3600000;
const DAY = 24 * HOUR;
const NOW = Date.parse('2026-01-10T00:00:00Z');

function safetyOf(kind: SafetyClassification['kind']): SafetyClassification {
  switch (kind) {
    case 'unknown':
      return { kind, detail: 'test', unattributableFeeds: ['feed-a'], recommendation: 'evidence-acquisition-required' };
    case 'unattestable-stale':
      return { kind, detail: 'test', staleFeeds: ['feed-a'], recommendation: 'evidence-refresh-required' };
    case 'signal-adverse':
      return { kind, detail: 'test', adverseFeeds: ['feed-a'], totalAdverseEvents: 2, recommendation: 'human-review-required' };
    case 'signal-clean':
      return { kind, detail: 'test', attestedFeeds: ['feed-a'], recommendation: 'no-action-indicated' };
  }
}

describe('classifyDocumentLapse', () => {
  it('classifies lapsed, imminent, current, and unattested exactly at boundaries', () => {
    const findings = classifyDocumentLapse([
      { documentIdentity: 'doc-lapsed', documentKind: 'cdl', expiryMs: NOW - 1 },
      { documentIdentity: 'doc-boundary-lapsed', documentKind: 'cdl', expiryMs: NOW - 1 },
      { documentIdentity: 'doc-imminent', documentKind: 'medcard', expiryMs: NOW + 5 * DAY },
      { documentIdentity: 'doc-boundary-imminent', documentKind: 'medcard', expiryMs: NOW + 7 * DAY },
      { documentIdentity: 'doc-current', documentKind: 'insurance', expiryMs: NOW + 90 * DAY },
      { documentIdentity: 'doc-unattested', documentKind: 'ifta', expiryMs: null }
    ], NOW, 7 * DAY);
    const byId = Object.fromEntries(findings.map((f) => [f.documentIdentity, f.lapseClass]));
    expect(byId['doc-lapsed']).toEqual('lapsed');
    expect(byId['doc-imminent']).toEqual('lapse_imminent');
    expect(byId['doc-boundary-imminent']).toEqual('lapse_imminent'); // boundary inclusive
    expect(byId['doc-current']).toEqual('current');
    expect(byId['doc-unattested']).toEqual('expiry_unattested');
  });

  it('canonical ordering ascending-by-stable-identity regardless of input order', () => {
    const docs = [
      { documentIdentity: 'doc-c', documentKind: 'x', expiryMs: null },
      { documentIdentity: 'doc-a', documentKind: 'x', expiryMs: null },
      { documentIdentity: 'doc-b', documentKind: 'x', expiryMs: null }
    ];
    const forward = classifyDocumentLapse(docs, NOW, DAY);
    const reversed = classifyDocumentLapse([...docs].reverse(), NOW, DAY);
    expect(forward.map((f) => f.documentIdentity)).toEqual(['doc-a', 'doc-b', 'doc-c']);
    expect(reversed.map((f) => f.documentIdentity)).toEqual(['doc-a', 'doc-b', 'doc-c']);
  });
});

describe('classifyHosRisk composition - never recomputes upstream', () => {
  it('maps the safety classification kind one-to-one without consulting feed internals', () => {
    expect(classifyHosRisk(safetyOf('unknown'))).toEqual('unattributable_upstream');
    expect(classifyHosRisk(safetyOf('unattestable-stale'))).toEqual('unknown');
    expect(classifyHosRisk(safetyOf('signal-adverse'))).toEqual('elevated');
    expect(classifyHosRisk(safetyOf('signal-clean'))).toEqual('guarded');
  });
});

describe('composeCompliancePosition - composition-order doctrine', () => {
  const cleanDocs = [{ documentIdentity: 'doc-1', documentKind: 'cdl', expiryMs: NOW + 90 * DAY }];

  it('clean downstream documents NEVER rescue an unattributable upstream safety position', () => {
    const position = composeCompliancePosition({ safety: safetyOf('unknown'), documents: cleanDocs, nowMs: NOW, warningWindowMs: 7 * DAY });
    expect(position.compositeCapped).toEqual(true);
    expect(position.auditReadiness.scoreBasisPoints).toBeNull();
  });

  it('null audit score is not zero - epistemic declaration travels in the artifact', () => {
    const position = composeCompliancePosition({ safety: safetyOf('unknown'), documents: cleanDocs, nowMs: NOW, warningWindowMs: 7 * DAY });
    expect(position.auditReadiness.scoreBasisPoints).not.toEqual(0);
    expect(position.epistemicDeclaration).toContain('unknown never reads as compliant');
  });

  it('fully-clean composition scores the ceiling with zero deductions', () => {
    const position = composeCompliancePosition({ safety: safetyOf('signal-clean'), documents: cleanDocs, nowMs: NOW, warningWindowMs: 7 * DAY });
    expect(position.compositeCapped).toEqual(false);
    expect(position.auditReadiness.scoreBasisPoints).toEqual(10000);
    expect(position.auditReadiness.deductions.length).toEqual(0);
  });

  it('lapsed documents deduct deterministically and enumerate in the artifact', () => {
    const docs = [
      { documentIdentity: 'doc-x', documentKind: 'cdl', expiryMs: NOW - DAY },
      { documentIdentity: 'doc-y', documentKind: 'med', expiryMs: NOW - 2 * DAY }
    ];
    const position = composeCompliancePosition({ safety: safetyOf('signal-clean'), documents: docs, nowMs: NOW, warningWindowMs: 7 * DAY });
    const deduction = position.auditReadiness.deductions.find((d) => d.axis === 'documents_lapsed');
    expect(deduction?.points).toEqual(6000);
    expect(position.auditReadiness.scoreBasisPoints).toEqual(4000);
  });

  it('unattested expiry caps composite even when safety is clean - undocumented is not valid', () => {
    const docs = [{ documentIdentity: 'doc-z', documentKind: 'ifta', expiryMs: null }];
    const position = composeCompliancePosition({ safety: safetyOf('signal-clean'), documents: docs, nowMs: NOW, warningWindowMs: 7 * DAY });
    expect(position.compositeCapped).toEqual(true);
    expect(position.unattestedCount).toEqual(1);
    expect(position.auditReadiness.scoreBasisPoints).toBeNull();
  });

  it('adverse safety without document issues scores elevated deduction exactly', () => {
    const position = composeCompliancePosition({ safety: safetyOf('signal-adverse'), documents: cleanDocs, nowMs: NOW, warningWindowMs: 7 * DAY });
    expect(position.hosRisk).toEqual('elevated');
    expect(position.auditReadiness.scoreBasisPoints).toEqual(6000);
  });

  it('document-input permutation does not change the composition', () => {
    const docs = [
      { documentIdentity: 'doc-c', documentKind: 'a', expiryMs: NOW + 90 * DAY },
      { documentIdentity: 'doc-a', documentKind: 'b', expiryMs: NOW - DAY },
      { documentIdentity: 'doc-b', documentKind: 'c', expiryMs: NOW + 3 * DAY }
    ];
    const a = composeCompliancePosition({ safety: safetyOf('signal-clean'), documents: docs, nowMs: NOW, warningWindowMs: 7 * DAY });
    const b = composeCompliancePosition({ safety: safetyOf('signal-clean'), documents: [...docs].reverse(), nowMs: NOW, warningWindowMs: 7 * DAY });
    expect(a.auditReadiness.scoreBasisPoints).toEqual(b.auditReadiness.scoreBasisPoints);
    expect(a.lapsedCount).toEqual(b.lapsedCount);
    expect(a.documentFindings.map((f) => f.documentIdentity)).toEqual(b.documentFindings.map((f) => f.documentIdentity));
  });

  it('rejects invalid time inputs fail-closed', () => {
    expect(() => composeCompliancePosition({ safety: safetyOf('signal-clean'), documents: [], nowMs: 1.5, warningWindowMs: DAY })).toThrow();
    expect(() => composeCompliancePosition({ safety: safetyOf('signal-clean'), documents: [], nowMs: NOW, warningWindowMs: -1 })).toThrow();
  });
});
