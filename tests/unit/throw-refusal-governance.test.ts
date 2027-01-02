import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Static-analysis instrument for the throw-refusal tranche repair of
// lib/actions/governance.ts. No DB access — byte-level structural assertions only.
//
// Posture pinned here (byte-classification of the file's throw sites):
// - 1 extracted `throw new Error` site: the triState() validation guard in
//   updateRelatedPartyFinancingControlAction — refusal-definite, pre-write,
//   operator-correctable input validation. REPAIRED: converted to the keyed
//   redirect governance_error=invalid-tri-state-value.
// - 0 invariant/machinery crashes exist in this file.
// - 0 raw error.message passthroughs to operator-visible copy exist in this file:
//   the three catch clauses pattern-match enforcement signatures for keyed
//   classification (permitted) and otherwise re-throw (redacted digest channel),
//   never returning error.message verbatim.

const source = readFileSync(join(__dirname, '../../lib/actions/governance.ts'), 'utf8');

describe('throw-refusal repair — lib/actions/governance.ts', () => {
  it('contains no remaining `throw new Error` validation sites in triState', () => {
    expect(source).not.toContain('must be unknown, true, or false');
  });

  it('pins the keyed conversion: invalid-tri-state-value redirect is present', () => {
    expect(source).toContain("redirect('/compliance?governance_error=invalid-tri-state-value#related-party-controls')");
  });

  it('every error key in the file is kebab-case', () => {
    const keyMatches = [...source.matchAll(/(?:governance_error|workflow_error|error)=([a-z0-9-]+)/g)].map((m) => m[1]);
    expect(keyMatches.length).toBeGreaterThan(0);
    for (const key of keyMatches) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('no raw error.message passthrough reaches operator-visible copy', () => {
    // No useActionState-shaped return of error text.
    expect(source).not.toMatch(/return\s+.*error\.message/);
    // Redirect targets must never interpolate error text.
    // (errorParam in requireEvidenceDocument is a key-namespace selector, not error text.)
    for (const bad of ['${error}', '${error.', '${String(error', '${encodeURIComponent(error']) {
      expect(source).not.toContain(bad);
    }
    // Pattern-matching extraction (`error.message` inside String(...) comparisons for
    // enforcement-signature classification) is explicitly permitted by the doctrine;
    // only verbatim egress is forbidden. Verbatim egress would appear as concatenation
    // or interpolation into a redirect/return payload — pinned absent above.
  });

  it('catch clauses use pattern-matching classification, not verbatim egress', () => {
    const catches = [...source.matchAll(/catch \(error\)[\s\S]{0,400}?\}/g)].map((m) => m[0]);
    expect(catches.length).toBeGreaterThanOrEqual(3);
    for (const clause of catches) {
      // Each catch either keyed-redirects on a matched enforcement signature or re-throws;
      // it must never return the message to the operator.
      expect(clause).not.toMatch(/return\s*\{[^}]*error\.message/);
    }
  });

  it('enforcement-signature classification keys are pinned', () => {
    // DB-enforcement pattern-matching conversions registered in the file:
    expect(source).toContain('verification-evidence-required');
    expect(source).toContain('corrective-evidence-required');
    expect(source).toContain('complete-evidence-and-counsel-approval-required-before-unblocking');
  });

  it('validation refusals are keyed redirects, not digests (key registry)', () => {
    const expectedKeys = [
      'invalid-period',
      'invalid-reporting-period',
      'alert-not-found',
      'stale-or-missing-alert',
      'control-not-found',
      'invalid-review-deadline',
      'verification-evidence-required',
      'invalid-control-version',
      'stale-or-missing-control',
      'invalid-corrective-due-date',
      'risk-not-found',
      'corrective-not-found',
      'invalid-corrective-version',
      'corrective-evidence-required',
      'stale-or-missing-corrective-action',
      'definition-not-found',
      'invalid-deadline',
      'owner-not-found',
      'not-found',
      'invalid-workflow-version',
      'invalid-escalation',
      'evidence-required',
      'stale-or-missing-workflow',
      'related-party-control-not-found',
      'invalid-related-party-version',
      'invalid-counsel-review-status',
      'invalid-related-party-evidence-date',
      'invalid-ownership-percent',
      'invalid-tri-state-value',
      'stale-or-missing-related-party-control'
    ];
    for (const key of expectedKeys) {
      expect(source).toContain(key);
    }
  });

  it('re-throws in catch clauses preserve the redacted-digest channel for unclassified enforcement errors', () => {
    // Unmatched enforcement errors re-throw (redacted digest) rather than leaking text —
    // no conversion to keyed copy is forced where write state is outcome-uncertain
    // (throws occur intra-write inside withDbContext after the mutation).
    const rethrows = source.match(/throw error;/g) ?? [];
    expect(rethrows.length).toBeGreaterThanOrEqual(3);
  });
});
