import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  assertExactIntegerCents,
  canonicalV5Expectation,
  executeV5GoldenFixtures,
  loadV4GoldenFixtureSpec,
  loadV5ReferenceFixtures,
  parseV4GoldenFixtureSpec,
  parseV5ReferenceFixtureDocument,
  projectV5ExpectedFields,
  resolveV5ReferenceFixturePath,
  runGoldenFixtureCases,
  runV5GoldenFixtureCases,
  summarizeV5GoldenFixtureResults,
  V5_REFERENCE_CASE_IDS,
  V5_REFERENCE_FIXTURE_ENV,
  type V5GoldenFixtureHandler,
  type V5ReferenceFixtureFile
} from '../helpers/v5-golden-fixtures';

type MutableFixtureDocument = {
  status: string;
  cases: Array<Record<string, unknown>>;
};

function selfTestFixtureDocument(): MutableFixtureDocument {
  return {
    status: 'synthetic loader self-test reference cases; not domain truth',
    cases: V5_REFERENCE_CASE_IDS.map((id, index) => ({
      id,
      description: `loader self-test synthetic case ${id}`,
      inputs: { ordinal: index + 1 },
      expected: { doubled: (index + 1) * 2 }
    }))
  };
}

function selfTestFixture(): V5ReferenceFixtureFile {
  return parseV5ReferenceFixtureDocument(selfTestFixtureDocument(), 'loader self-test');
}

function selfTestGoldenSpecMarkdown() {
  const items = Array.from({ length: 12 }, (_, index) => `${index + 1}. synthetic doctrine item ${index + 1}: independently invented loader control text`);
  items[2] = `${items[2]}\n  continuation text for wrapped specification lines`;
  return `# Independent golden fixture specification self-test (synthetic only)\n\n${items.join('\n')}\n`;
}

function passingHandlers(): Record<string, V5GoldenFixtureHandler> {
  return Object.fromEntries(V5_REFERENCE_CASE_IDS.map((id, index) => [id, () => ({ doubled: (index + 1) * 2 })]));
}

function envWithoutFixture(): NodeJS.ProcessEnv {
  const env = { ...process.env };
  delete env[V5_REFERENCE_FIXTURE_ENV];
  return env;
}

function writeNamedFixture(filename: string, contents: string) {
  const directory = mkdtempSync(path.join(tmpdir(), 'v5-golden-loader-'));
  const fixturePath = path.join(directory, filename);
  writeFileSync(fixturePath, contents, 'utf8');
  return fixturePath;
}

function writeFixture(document: unknown) {
  return writeNamedFixture('08_Reference_Test_Fixtures.json', `${JSON.stringify(document, null, 2)}\n`);
}

describe('v5 golden fixture harness', () => {
  it('loads a synthetic reference fixture file, pins exact V5-F01..F12 coverage, and records source identity', () => {
    const fixturePath = writeFixture(selfTestFixtureDocument());
    const loaded = loadV5ReferenceFixtures({ fixturePath });

    expect(loaded.fixture.cases.map((fixtureCase) => fixtureCase.id)).toEqual(V5_REFERENCE_CASE_IDS);
    expect(loaded.fixture.cases).toHaveLength(12);
    expect(loaded.source).toBe('explicit');
    expect(loaded.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(loaded.byteLength).toBeGreaterThan(100);
    expect(canonicalV5Expectation(loaded.fixture.cases[0]!)).toEqual({ doubled: 2 });
  });

  it('preserves optional heterogeneous input payloads, including omitted inputs and array inputs', () => {
    const document = selfTestFixtureDocument();
    delete document.cases[0]!['inputs'];
    document.cases[1]!['inputs'] = [7, 11, 13];
    const parsed = parseV5ReferenceFixtureDocument(document, 'heterogeneous input self-test');

    expect(parsed.cases[0]!.inputs).toBeUndefined();
    expect(parsed.cases[1]!.inputs).toEqual([7, 11, 13]);
  });

  it('executes handler adapters against canonical expectations with exact positive controls', async () => {
    const results = await runV5GoldenFixtureCases(selfTestFixture(), passingHandlers());

    expect(results.map((result) => result.status)).toEqual(Array(12).fill('passed'));
    expect(summarizeV5GoldenFixtureResults(results)).toEqual({
      total: 12,
      passed: 12,
      failed: 0,
      byStatus: { passed: 12, failed: 0, 'missing-handler': 0, 'handler-error': 0 }
    });
  });

  it('provides a drop-in load-and-execute seam for future domain adapters', async () => {
    const fixturePath = writeFixture(selfTestFixtureDocument());
    const execution = await executeV5GoldenFixtures(passingHandlers(), { fixturePath });

    expect(execution.loaded.fixture.cases).toHaveLength(12);
    expect(execution.results.every((result) => result.status === 'passed')).toBe(true);
    expect(execution.summary).toMatchObject({ total: 12, passed: 12, failed: 0 });
  });

  it('fails closed on a wrong domain result without weakening the expected value', async () => {
    const handlers = passingHandlers();
    handlers['V5-F03'] = () => ({ doubled: -1 });
    const results = await runV5GoldenFixtureCases(selfTestFixture(), handlers);
    const failed = results.find((result) => result.caseId === 'V5-F03');

    expect(failed).toMatchObject({ status: 'failed', expected: { doubled: 6 }, actual: { doubled: -1 } });
    expect(summarizeV5GoldenFixtureResults(results)).toMatchObject({ total: 12, passed: 11, failed: 1 });
  });

  it('treats missing handlers and handler errors as failures rather than skipped coverage', async () => {
    const handlers = passingHandlers();
    delete handlers['V5-F04'];
    handlers['V5-F05'] = () => { throw new Error('synthetic adapter failure'); };
    const results = await runV5GoldenFixtureCases(selfTestFixture(), handlers);

    expect(results.find((result) => result.caseId === 'V5-F04')).toMatchObject({ status: 'missing-handler' });
    expect(results.find((result) => result.caseId === 'V5-F05')).toMatchObject({ status: 'handler-error', error: 'synthetic adapter failure' });
    expect(summarizeV5GoldenFixtureResults(results)).toMatchObject({ total: 12, passed: 10, failed: 2 });
  });

  it('canonicalizes top-level expected_* keys and rejects ambiguous duplicate expectations', () => {
    const fixtureCase = {
      id: 'V5-F01' as const,
      description: 'expectation shape control',
      inputs: {},
      expected_monthly_units: 12,
      expected_annual_units: 144
    };

    expect(canonicalV5Expectation(fixtureCase)).toEqual({ monthly_units: 12, annual_units: 144 });
    expect(() => canonicalV5Expectation({
      id: 'V5-F01',
      description: 'ambiguous expectation control',
      inputs: {},
      expected: { monthly_units: 12 },
      expected_monthly_units: 13
    })).toThrow('ambiguous expectation key monthly_units');
  });

  it('rejects non-synthetic, duplicate, missing-expectation, and coverage-mismatched fixture documents', () => {
    const valid = selfTestFixtureDocument();
    expect(() => parseV5ReferenceFixtureDocument({ ...valid, status: 'production observed results' })).toThrow('synthetic reference data');

    const duplicated = structuredClone(valid);
    duplicated.cases[1]!.id = 'V5-F01';
    expect(() => parseV5ReferenceFixtureDocument(duplicated)).toThrow('duplicate case id V5-F01');

    const missingExpectation = structuredClone(valid);
    delete missingExpectation.cases[0]!.expected;
    expect(() => parseV5ReferenceFixtureDocument(missingExpectation)).toThrow('V5-F01 has no executable expectation');

    const missingCase = structuredClone(valid);
    missingCase.cases = missingCase.cases.slice(1);
    expect(() => parseV5ReferenceFixtureDocument(missingCase)).toThrow('missing=[V5-F01]');

    const extraCase = structuredClone(valid);
    extraCase.cases.push({ id: 'V5-F99', description: 'extra synthetic case', inputs: {}, expected: { value: 1 } });
    expect(() => parseV5ReferenceFixtureDocument(extraCase)).toThrow('extras=[V5-F99]');
  });

  it('projects only oracle-contract fields so adapters can hide implementation metadata without weakening comparisons', () => {
    expect(projectV5ExpectedFields({ doubled: 6, engineTrace: 'synthetic metadata' }, { doubled: 6 })).toEqual({ doubled: 6 });
    const missingProjection = projectV5ExpectedFields({ engineTrace: 'synthetic metadata' }, { doubled: 6 });
    expect(Object.hasOwn(missingProjection, 'doubled')).toBe(true);
    expect(missingProjection['doubled']).toBeUndefined();
    expect(() => projectV5ExpectedFields(null, { doubled: 6 })).toThrow('must be an object');
  });

  it('provides exact integer-cent primitives without tolerance or float coercion', () => {
    expect(() => assertExactIntegerCents(345000, '345000', 'synthetic loaded cost')).not.toThrow();
    expect(() => assertExactIntegerCents(-1250, -1250, 'synthetic negative adjustment')).not.toThrow();
    expect(() => assertExactIntegerCents(345000.01, 345000, 'synthetic fractional actual')).toThrow('safe integer cent amount');
    expect(() => assertExactIntegerCents(345001, 345000, 'synthetic one-cent mismatch')).toThrow('expected 345000 cents, received 345001');
    expect(() => assertExactIntegerCents(Number.MAX_SAFE_INTEGER + 1, Number.MAX_SAFE_INTEGER + 1, 'synthetic unsafe amount')).toThrow('safe integer cent amount');
  });

  it('resolves repository fixture candidates and fails closed for a missing explicit environment path', () => {
    const root = mkdtempSync(path.join(tmpdir(), 'v5-golden-resolution-'));
    const repositoryFixture = path.join(root, 'tests', 'fixtures', 'v5', '08_Reference_Test_Fixtures.json');
    expect(resolveV5ReferenceFixturePath({ env: envWithoutFixture(), root })).toBeNull();

    mkdirSync(path.dirname(repositoryFixture), { recursive: true });
    writeFileSync(repositoryFixture, `${JSON.stringify(selfTestFixtureDocument(), null, 2)}\n`, 'utf8');
    expect(resolveV5ReferenceFixturePath({ env: envWithoutFixture(), root })).toEqual({ fixturePath: repositoryFixture, source: 'repository' });
    expect(loadV5ReferenceFixtures({ env: envWithoutFixture(), root }).source).toBe('repository');
    expect(resolveV5ReferenceFixturePath({
      env: { ...process.env, [V5_REFERENCE_FIXTURE_ENV]: path.join('tests', 'fixtures', 'v5', '08_Reference_Test_Fixtures.json') },
      root
    })).toEqual({ fixturePath: repositoryFixture, source: 'environment' });

    expect(() => resolveV5ReferenceFixturePath({
      env: { ...process.env, [V5_REFERENCE_FIXTURE_ENV]: path.join(root, 'missing.json') },
      root
    })).toThrow('fixture file does not exist');
  });

  it('parses the V4 doctrine markdown into exactly twelve ordered synthetic golden-spec items', () => {
    const spec = parseV4GoldenFixtureSpec(selfTestGoldenSpecMarkdown(), 'loader doctrine control');

    expect(spec.status).toBe('Independent golden fixture specification self-test (synthetic only)');
    expect(spec.items).toHaveLength(12);
    expect(spec.items.map((item) => item.id)).toEqual(Array.from({ length: 12 }, (_, index) => `V4-G${String(index + 1).padStart(2, '0')}`));
    expect(spec.items.map((item) => item.ordinal)).toEqual(Array.from({ length: 12 }, (_, index) => index + 1));
    expect(spec.items[2]).toMatchObject({
      id: 'V4-G03',
      ordinal: 3,
      sourceLine: 5
    });
    expect(spec.items[2]!.text).toContain('continuation text for wrapped specification lines');
    expect(spec.items.every((item) => item.text.length > 20 && item.lead.length > 20)).toBe(true);
  });

  it('loads the V4 doctrine markdown source with integrity metadata without depending on repository-confidential content', () => {
    const fixturePath = writeNamedFixture('07_Golden_Fixtures.md', selfTestGoldenSpecMarkdown());
    const loaded = loadV4GoldenFixtureSpec({ fixturePath });

    expect(loaded.source).toBe('explicit');
    expect(loaded.spec.items).toHaveLength(12);
    expect(loaded.sha256).toMatch(/^[0-9a-f]{64}$/);
    expect(loaded.byteLength).toBeGreaterThan(0);
  });

  it('fails closed when V4 doctrine markdown is non-synthetic, incomplete, or out of order', () => {
    expect(() => parseV4GoldenFixtureSpec(selfTestGoldenSpecMarkdown().replace('(synthetic only)', '(production observed)'))).toThrow('synthetic reference data');

    const incomplete = selfTestGoldenSpecMarkdown().replace(/\n12\. synthetic doctrine item 12[^\n]*/, '');
    expect(() => parseV4GoldenFixtureSpec(incomplete)).toThrow('expected exactly 12 numbered golden fixture items, found 11');

    const outOfOrder = selfTestGoldenSpecMarkdown().replace('4. synthetic doctrine item 4', '5. synthetic doctrine item 4');
    expect(() => parseV4GoldenFixtureSpec(outOfOrder)).toThrow('exact ordered coverage is required');
  });

  it('keeps the generic golden runner available for V4-derived executable cases without hard-coding V5 ids', async () => {
    const results = await runGoldenFixtureCases({
      status: 'synthetic generic runner control',
      cases: [{ id: 'CONTROL-A', description: 'generic golden control', expected: { value: 1 } }]
    }, {
      'CONTROL-A': () => ({ value: 1 })
    });

    expect(results).toHaveLength(1);
    expect(results[0]).toMatchObject({ caseId: 'CONTROL-A', status: 'passed' });
  });
});

describe('runner-level money-representation enforcement (GFI-R2/O2 hardening)', () => {
  it('scanMoneyRepresentationViolations flags float money positions', async () => {
    const { scanMoneyRepresentationViolations } = await import('../helpers/v5-golden-fixtures');
    expect(scanMoneyRepresentationViolations({ netSettlementCents: 263750.5 })).toHaveLength(1);
    expect(scanMoneyRepresentationViolations({ netSettlementCents: 263750 })).toHaveLength(0);
    expect(scanMoneyRepresentationViolations({ grossWagesCents: 66000.0 - 0.0 })).toHaveLength(0);
    expect(scanMoneyRepresentationViolations({ unit: 'usd_cents', cents: 100.5 })).toHaveLength(1);
    expect(scanMoneyRepresentationViolations({ paidMiles: 1100.5 })).toHaveLength(0);
    expect(scanMoneyRepresentationViolations({ scenarioResults: [{ netSettlementCents: 0.5 }] })).toHaveLength(1);
  });

  it('runner fails closed on float money output even when numerically close to expectation', async () => {
    const { loadV5ReferenceFixtures, runV5GoldenFixtureCases } = await import('../helpers/v5-golden-fixtures');
    const loaded = loadV5ReferenceFixtures();
    const handlers = {
      'V5-F09': () => ({ paidMiles: 1100, unpaidDeadheadMiles: 140, grossWagesCents: 66000.000001 })
    };
    const results = await runV5GoldenFixtureCases(loaded.fixture, handlers as never);
    const f09 = results.find((r) => r.caseId === 'V5-F09');
    expect(f09?.status).toBe('failed');
    expect(f09?.error).toContain('money-representation violation');
  });

  it('runner passes integer-money correct output unchanged', async () => {
    const { loadV5ReferenceFixtures, runV5GoldenFixtureCases } = await import('../helpers/v5-golden-fixtures');
    const loaded = loadV5ReferenceFixtures();
    const f09case = loaded.fixture.cases.find((c) => c.id === 'V5-F09')!;
    const handlers = { 'V5-F09': () => ({ paidMiles: 1100, unpaidDeadheadMiles: 140, grossWagesCents: 66000 }) };
    const results = await runV5GoldenFixtureCases(loaded.fixture, handlers as never);
    const f09 = results.find((r) => r.caseId === 'V5-F09');
    expect(f09?.status).toBe('passed');
  });
});
