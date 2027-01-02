import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

// Static-analysis instrument for the wave-2A throw-refusal repair of
// lib/actions/legal-workflow.ts. No database access — byte structure only.
//
// Byte-classification of the original 10 extracted `throw new Error` sites:
//  - 6 refusal-definite operator-correctable gates converted to keyed reach:
//    legal-workflow-not-found (3 existence gates, pre-database-write),
//    countersignature-recipient-not-found (pre-write existence),
//    countersignature-signatory-mismatch (pre-write authority), and
//    signing-readiness-blocked for ArtifactVerificationError (pre-write validation;
//    the raw verification-message interpolation was terminated).
//  - 3 refusal throws were already in correct keyed reach through
//    controlledPrepareSigningErrorCode: presentation-approval-refused,
//    no-signature-ready-documents, and signing-readiness-blocked. They remain
//    throws internally and redirects operationally.
//  - 1 machinery/invariant crash deliberately remains a throw:
//    'generated artifact missing for presentation approval' — a referential
//    impossibility in the selected approval set, not operator-correctable input.

const source = readFileSync(join(process.cwd(), 'lib/actions/legal-workflow.ts'), 'utf8');

const convertedKeys = [
  'legal-workflow-not-found',
  'countersignature-recipient-not-found',
  'countersignature-signatory-mismatch',
  'signing-readiness-blocked'
] as const;

describe('throw-refusal repair — lib/actions/legal-workflow.ts', () => {
  it('pins every converted key and keyed emission shape', () => {
    const workflowNotFoundRedirects = source.match(/redirect\('\/legal-workflows\?error=legal-workflow-not-found'\)/g) ?? [];
    expect(workflowNotFoundRedirects).toHaveLength(3);
    expect(source).toContain('redirect(`${workflowPath}?error=countersignature-recipient-not-found`)');
    expect(source).toContain('redirect(`${workflowPath}?error=countersignature-signatory-mismatch`)');
    expect(source).toContain("signingErrorRedirect(workflowPath, 'signing-readiness-blocked')");
    for (const key of convertedKeys) expect(source).toContain(key);
  });

  it('pins all converted keys as kebab-case, specific, and write-state-neutral', () => {
    for (const key of convertedKeys) {
      expect(key).toMatch(/^[a-z0-9]+(-[a-z0-9]+)+$/);
      expect(key).not.toBe('error');
      expect(key).not.toBe('invalid');
      expect(key).not.toBe('failed');
      expect(key).not.toMatch(/succeeded|completed|rolled-back|not-saved|write-failed/);
    }
  });

  it('pins the exact remaining throw census: one invariant plus three already-keyed refusal classifiers', () => {
    const throwSites = source.match(/throw new Error\(/g) ?? [];
    expect(throwSites).toHaveLength(4);
    expect(source).toContain("throw new Error('generated artifact missing for presentation approval')");
    expect(source).toContain('throw new Error(`presentation approval refused:');
    expect(source).toContain("throw new Error('no generated transaction-specific signature-ready documents exist for this workflow");
    expect(source).toContain('throw new Error(`signing readiness blocked:');
  });

  it('pins the invariant crash remains loud and is not converted to operator copy', () => {
    expect(source).toContain("throw new Error('generated artifact missing for presentation approval')");
    expect(source).not.toContain('generated-artifact-missing-for-presentation-approval');
    expect(source).not.toContain('artifact-missing');
  });

  it('pins the already-correct keyed refusal channel remains controlledPrepareSigningErrorCode', () => {
    expect(source).toContain('const errorCode = controlledPrepareSigningErrorCode(error);');
    expect(source).toContain('if (errorCode) signingErrorRedirect(workflowPath, errorCode);');
    // The prefixes remain in this action file so the external controlled classifier
    // continues to recognize them; they are never rendered verbatim to the operator.
    expect(source).toContain('presentation approval refused:');
    expect(source).toContain('no generated transaction-specific signature-ready documents exist for this workflow');
    expect(source).toContain('signing readiness blocked:');
  });

  it('pins artifact-verification classification without raw internal passthrough', () => {
    expect(source).toContain('const { ArtifactVerificationError, verifyTransactionArtifacts } = await import');
    expect(source).toContain('if (error instanceof ArtifactVerificationError) signingErrorRedirect(workflowPath, \'signing-readiness-blocked\');');
    expect(source).not.toContain('signing readiness blocked by artifact verification:');
    expect(source).not.toMatch(/throw new Error\(`[^`]*error\.message/);
    expect(source).not.toMatch(/String\(error instanceof Error \? error\.message/);
  });

  it('pins no verbatim error.message egress anywhere; only pattern-matching classification remains', () => {
    expect(source).not.toMatch(/return\s*\{[\s\S]{0,200}?error\.message/);
    expect(source).not.toMatch(/redirect\([^)]*error\.message/);
    const lines = source.split('\n').filter((line) => line.includes('error.message'));
    for (const line of lines) expect(line).toContain('error.message.includes');
  });

  it('pins converted existence and authority gates still fire before database mutations', () => {
    const recipientGate = source.indexOf('countersignature-recipient-not-found');
    const signatoryGate = source.indexOf('countersignature-signatory-mismatch');
    const packageIntentWrite = source.indexOf('await recordPackageIntent(db, {');
    expect(recipientGate).toBeGreaterThan(-1);
    expect(signatoryGate).toBeGreaterThan(-1);
    expect(recipientGate).toBeLessThan(packageIntentWrite);
    expect(signatoryGate).toBeLessThan(packageIntentWrite);

    const prepareNotFound = source.indexOf('legal-workflow-not-found', source.indexOf('prepareSyntheticSigningPackageAction'));
    const readinessUpdate = source.indexOf("update legal_required_document_instances set state='ready_for_signature'");
    expect(prepareNotFound).toBeGreaterThan(-1);
    expect(prepareNotFound).toBeLessThan(readinessUpdate);

    const manualNotFound = source.indexOf('legal-workflow-not-found', source.indexOf('submitManualExecutionAction'));
    const documentInsert = source.indexOf('insert into document_objects', manualNotFound);
    expect(manualNotFound).toBeGreaterThan(-1);
    expect(manualNotFound).toBeLessThan(documentInsert);
  });

  it('pins enforcement and step-up ceremony channels are preserved', () => {
    expect(source).toContain('await redirectOnEnforcementError(error, \'/legal-workflows\'');
    expect(source).toContain('if (error instanceof PrivilegedStepUpRequiredError) signingErrorRedirect(workflowPath, \'privileged-step-up-required\');');
    expect(source).toContain("await requirePrivilegedStepUp(db, context.organizationId, context.session.userId, 'legal_execution');");
  });

  it('pins no outcome-uncertain write-state assertions were introduced', () => {
    // Unclassified intra-write/storage-adjacent failures still rethrow without copy;
    // no repaired copy claims either that a record was written or that nothing was written.
    expect(source).not.toMatch(/manual execution (was|has been) (saved|recorded|created)/i);
    expect(source).not.toMatch(/signing package (was|has been) created/i);
    expect(source).not.toMatch(/no changes were made/i);
    expect(source).not.toMatch(/nothing was written/i);
  });
});
