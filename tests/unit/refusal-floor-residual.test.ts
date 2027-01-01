import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';

// Static residual-census instrument for the post-control-reading refusal-floor holes.
// Byte/render-path pins only: no database, server action, or React runtime is needed.

const administrationPage = readFileSync('app/(authenticated)/administration/page.tsx', 'utf8');
const agreementsPage = readFileSync('app/portal/agreements/page.tsx', 'utf8');
const integrationsPage = readFileSync('app/(authenticated)/integrations/page.tsx', 'utf8');
const stepUpActions = readFileSync('lib/actions/step-up.ts', 'utf8');
const integrationActions = readFileSync('lib/actions/integrations.ts', 'utf8');

const CSV_UPLOAD_REFUSAL_KEYS = ['csv-file-required', 'csv-file-type-invalid', 'csv-file-too-large', 'invalid-csv-file'] as const;

function occurrenceCount(haystack: string, needle: string) {
  return haystack.split(needle).length - 1;
}

function integrationsCopyFor(key: string) {
  return integrationsPage.match(new RegExp(`'${key}':\\s*'([^']+)'`))?.[1] ?? null;
}

function integrationEmissions() {
  const byParam = {
    error: new Set<string>(),
    csvError: new Set<string>(),
    configError: new Set<string>()
  };
  for (const match of integrationActions.matchAll(/redirect\(\s*['`]\/integrations\?(error|csvError|configError)=([a-z0-9-]+)/g)) {
    byParam[match[1] as keyof typeof byParam].add(match[2]!);
  }
  return byParam;
}

describe('refusal-floor residual repairs', () => {
  it('administration renders the emitted step-up-enrollment-missing refusal with truthful keyed copy', () => {
    expect(stepUpActions).toContain('${errorParam}=step-up-enrollment-missing');
    expect(administrationPage).toContain("query.error === 'step-up-enrollment-missing'");
    expect(administrationPage).toContain('Multifactor enrollment is required before privileged verification.');
    expect(administrationPage).toContain('rounded-lg bg-red-50 p-3 text-sm text-red-800');
    // The enrollment-missing key must not be folded into the live-code ceremony condition:
    // an unenrolled operator cannot complete that form, so the keyed remediation is the render path.
    expect(administrationPage).toContain("query.error === 'privileged-step-up-required' || query.error === 'step-up-invalid' ? <StepUpForm");
  });

  it('portal agreements renders enforcement refusal feedback before the workflow conditional, so both workflow shapes carry it', () => {
    const unavailableRender = "{params.error === 'enforcement-notice-unavailable'";
    const flashRender = '{flashMessage ? <p role="alert"';
    const workflowConditional = '{!data.workflow ?';

    const unavailableIndex = agreementsPage.indexOf(unavailableRender);
    const flashIndex = agreementsPage.indexOf(flashRender);
    const workflowIndex = agreementsPage.indexOf(workflowConditional);

    expect(unavailableIndex).toBeGreaterThanOrEqual(0);
    expect(flashIndex).toBeGreaterThanOrEqual(0);
    expect(workflowIndex).toBeGreaterThanOrEqual(0);
    expect(unavailableIndex).toBeLessThan(workflowIndex);
    expect(flashIndex).toBeLessThan(workflowIndex);
    expect(occurrenceCount(agreementsPage, unavailableRender)).toBe(1);
    expect(occurrenceCount(agreementsPage, flashRender)).toBe(1);
  });

  it('integrations consumes and renders both branches of the enforcement-flash transport', () => {
    expect(integrationsPage).toContain("import { consumeEnforcementFlash } from '@/lib/actions/enforcement-errors';");
    expect(integrationsPage).toContain("consumeEnforcementFlash(typeof params.flash === 'string' ? params.flash : null, '/integrations'");
    expect(integrationsPage).toContain("params.error === 'enforcement-notice-unavailable'");
    expect(integrationsPage).toContain('The action was refused by a control, but the detailed refusal notice could not be recorded. Nothing was written.');
    expect(integrationsPage).toContain('{flashMessage ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{flashMessage}</p> : null}');
  });

  it('integrations carries occurrence-honest keyed copy for pre-write CSV upload validation refusals on both keyed channels', () => {
    for (const key of CSV_UPLOAD_REFUSAL_KEYS) {
      const copy = integrationsCopyFor(key);
      expect(copy, `keyed copy for ${key}`).toBeTruthy();
      expect(copy).toContain('Nothing was written.');
    }
    expect(integrationsCopyFor('csv-file-required')).toBe('CSV upload rejected: choose a CSV file before preview. Nothing was written.');
    expect(integrationsCopyFor('csv-file-type-invalid')).toBe('CSV upload rejected: only .csv files are supported. Nothing was written.');
    expect(integrationsCopyFor('csv-file-too-large')).toBe('CSV upload rejected: the file exceeds the 5 MB foundation limit. Nothing was written.');
    expect(integrationsCopyFor('invalid-csv-file')).toBe('CSV upload rejected: only .csv files are supported. Nothing was written.');
    expect(integrationsPage).toContain('const csvUploadRefusalKeys = Object.keys(csvUploadRefusalCopy);');
    expect(integrationsPage).toContain('coveredKeys={csvUploadRefusalKeys}');
    expect(integrationsPage).not.toContain('coveredKeys={[]}');
    expect(integrationsPage).toContain('const csvUploadRefusalMessage = params.error ? csvUploadRefusalCopy[params.error] ?? null : null;');
    expect(integrationsPage).toContain('const csvUploadErrorMessage = params.csvError ? csvUploadRefusalCopy[params.csvError] ?? null : null;');
    expect(integrationsPage).toContain('{csvUploadErrorMessage ? <p className="mt-2 rounded-lg bg-red-50 p-3 text-sm text-red-800">{csvUploadErrorMessage}</p> : null}');
    expect(integrationsPage).toContain("params.configError === 'connection-not-registered'");
    expect(integrationsPage).toContain('Adapter configuration rejected: the development integration connection is not registered. Nothing was written.');
  });

  it('integrations keyed rendering stays coextensive with current-byte refusal emissions from the actions plane', () => {
    const emitted = integrationEmissions();
    const dedicatedErrorKeys = new Set(['privileged-step-up-required', 'step-up-invalid', 'enforcement-notice-unavailable']);
    const renderedErrorKeys = new Set<string>(CSV_UPLOAD_REFUSAL_KEYS);
    const renderedCsvKeys = new Set<string>([...CSV_UPLOAD_REFUSAL_KEYS, 'missing-required-headers', 'csv-validation-failed']);
    const renderedConfigKeys = new Set(['configuration-invalid', 'connection-not-registered']);

    for (const key of emitted.error) {
      if (dedicatedErrorKeys.has(key)) continue;
      expect(renderedErrorKeys.has(key), `emitted error key ${key} must reach keyed integration copy`).toBe(true);
    }
    for (const key of emitted.csvError) {
      expect(renderedCsvKeys.has(key), `emitted csvError key ${key} must reach keyed integration copy`).toBe(true);
    }
    for (const key of emitted.configError) {
      expect(renderedConfigKeys.has(key), `emitted configError key ${key} must reach keyed integration copy`).toBe(true);
    }

    expect(emitted.error.has('privileged-step-up-required')).toBe(true);
    expect(emitted.csvError.has('missing-required-headers')).toBe(true);
    expect(emitted.csvError.has('csv-validation-failed')).toBe(true);
    expect(emitted.configError.has('configuration-invalid')).toBe(true);
  });
});
