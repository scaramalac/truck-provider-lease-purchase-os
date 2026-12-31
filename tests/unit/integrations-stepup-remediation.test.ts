import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Upload conversion-collapse repair atoms (atlas census 2026-12-30, behaviorally
// proven with positive control): the ceremony refusal must surface as the
// ceremony remediation on every import-stage action. Pre-repair the upload
// catch misconverted PrivilegedStepUpRequiredError into csv-validation-failed —
// a remediation deadlock because StepUpForm renders only on the
// privileged-step-up-required param — and process carried no catch at all, so
// the refusal propagated raw with the same deadlock effect. The estate-wide
// genus census confirms these were the only two instances.

describe('integrations step-up remediation reachability (atlas conversion-collapse repair)', () => {
  const source = readFileSync('lib/actions/integrations.ts', 'utf8');

  function actionBody(name: string): string {
    const start = source.indexOf(`export async function ${name}`);
    const next = source.indexOf('export async function', start + 10);
    return source.slice(start, next === -1 ? undefined : next);
  }

  it('upload: the ceremony-refusal branch precedes any csv-error conversion', () => {
    const body = actionBody('uploadDatatruckCsvAction');
    expect(body).toContain("if (error instanceof PrivilegedStepUpRequiredError) redirect('/integrations?error=privileged-step-up-required');");
    const branchAt = body.indexOf('PrivilegedStepUpRequiredError');
    const csvAt = body.indexOf('csv-validation-failed');
    expect(branchAt).toBeGreaterThan(-1);
    expect(csvAt).toBeGreaterThan(-1);
    expect(branchAt).toBeLessThan(csvAt);
  });

  it('upload: enforcement errors route through the enforcement-flash plane, not the csv conversion', () => {
    const body = actionBody('uploadDatatruckCsvAction');
    expect(body).toContain('isDbEnforcementError(error)');
    expect(body).toContain('redirectOnEnforcementError');
    // enforcement routing precedes the csv fallback exactly as the ceremony branch does
    expect(body.indexOf('isDbEnforcementError')).toBeLessThan(body.indexOf('csv-validation-failed'));
  });

  it('process: carries the same catch+branch template as review/approve (previously uncaught raw propagation)', () => {
    const body = actionBody('processDatatruckImportAction');
    expect(body).toContain('catch (error)');
    expect(body).toContain("if (error instanceof PrivilegedStepUpRequiredError) redirect('/integrations?error=privileged-step-up-required');");
    expect(body).toContain('redirectOnEnforcementError');
  });

  it('uniformity: all four stage actions + configuration carry the ceremony-remediation branch', () => {
    for (const name of ['uploadDatatruckCsvAction', 'processDatatruckImportAction', 'reviewDatatruckImportAction', 'approveDatatruckImportAction', 'configureIntegrationConnectionAction']) {
      expect(actionBody(name)).toContain('instanceof PrivilegedStepUpRequiredError');
    }
  });

  it('surface gate: StepUpForm renders on the privileged-step-up-required param the branches redirect to', () => {
    const page = readFileSync('app/(authenticated)/integrations/page.tsx', 'utf8');
    expect(page).toContain("params.error === 'privileged-step-up-required'");
    expect(page).toContain('StepUpForm');
  });
});
