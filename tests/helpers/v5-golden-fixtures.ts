import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { isDeepStrictEqual } from 'node:util';

export const V5_REFERENCE_FIXTURE_ENV = 'V5_REFERENCE_FIXTURES_PATH';
export const V5_REFERENCE_CASE_IDS = [
  'V5-F01',
  'V5-F02',
  'V5-F03',
  'V5-F04',
  'V5-F05',
  'V5-F06',
  'V5-F07',
  'V5-F08',
  'V5-F09',
  'V5-F10',
  'V5-F11',
  'V5-F12',
  'V5-F13',
  'V5-F14'
] as const;

export const V5_REFERENCE_FIXTURE_REPO_CANDIDATES = [
  'tests/fixtures/v5/08_Reference_Test_Fixtures.json',
  'tests/fixtures/08_Reference_Test_Fixtures.json'
] as const;

export const V4_GOLDEN_SPEC_ENV = 'V4_GOLDEN_FIXTURE_SPEC_PATH';
export const V4_GOLDEN_SPEC_REPO_CANDIDATES = [
  'tests/fixtures/v5/07_Golden_Fixtures.md',
  'tests/fixtures/07_Golden_Fixtures.md'
] as const;
export const V4_GOLDEN_SPEC_ITEM_COUNT = 12;

export type V5ReferenceFixtureCaseId = (typeof V5_REFERENCE_CASE_IDS)[number];

export type GoldenFixtureCase = {
  id: string;
  description: string;
  inputs?: unknown;
  expected?: Record<string, unknown>;
} & Record<string, unknown>;

export type GoldenFixtureFile<TCase extends GoldenFixtureCase = GoldenFixtureCase> = {
  status: string;
  cases: TCase[];
};

export type V5ReferenceFixtureCase = GoldenFixtureCase & { id: V5ReferenceFixtureCaseId };
export type V5ReferenceFixtureFile = GoldenFixtureFile<V5ReferenceFixtureCase>;

export type GoldenFixtureSourceResolution = {
  fixturePath: string;
  source: 'environment' | 'repository';
};
export type V5ReferenceFixtureResolution = GoldenFixtureSourceResolution;

export type V5ReferenceFixtureLoadOptions = { fixturePath?: string; env?: NodeJS.ProcessEnv; root?: string };

export type LoadedV5ReferenceFixtures = {
  fixture: V5ReferenceFixtureFile;
  fixturePath: string;
  source: 'environment' | 'repository' | 'explicit';
  sha256: string;
  byteLength: number;
};

export type V4GoldenFixtureSpecItem = {
  id: string;
  ordinal: number;
  lead: string;
  text: string;
  sourceLine: number;
};

export type V4GoldenFixtureSpec = {
  status: string;
  items: V4GoldenFixtureSpecItem[];
};

export type LoadedV4GoldenFixtureSpec = {
  spec: V4GoldenFixtureSpec;
  fixturePath: string;
  source: 'environment' | 'repository' | 'explicit';
  sha256: string;
  byteLength: number;
};

export type GoldenFixtureHandler<TCase extends GoldenFixtureCase = GoldenFixtureCase> = (fixtureCase: TCase) => unknown | Promise<unknown>;
export type V5GoldenFixtureHandler = GoldenFixtureHandler<V5ReferenceFixtureCase>;
export type V5GoldenFixtureHandlers = Partial<Record<V5ReferenceFixtureCaseId, V5GoldenFixtureHandler>>;

export type GoldenFixtureResult = {
  caseId: string;
  status: 'passed' | 'failed' | 'missing-handler' | 'handler-error';
  expected?: Record<string, unknown>;
  actual?: unknown;
  error?: string;
};
export type V5GoldenFixtureResult = GoldenFixtureResult;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function failValidation(sourceLabel: string, message: string): never {
  throw new Error(`${sourceLabel}: ${message}`);
}

export function canonicalGoldenExpectation(fixtureCase: GoldenFixtureCase): Record<string, unknown> {
  const expectation: Record<string, unknown> = {};
  if (fixtureCase.expected !== undefined) {
    if (!isRecord(fixtureCase.expected)) throw new Error(`${fixtureCase.id}: expected must be an object when present`);
    Object.assign(expectation, fixtureCase.expected);
  }
  for (const [key, value] of Object.entries(fixtureCase)) {
    if (!key.startsWith('expected_')) continue;
    const normalizedKey = key.slice('expected_'.length);
    if (!normalizedKey) throw new Error(`${fixtureCase.id}: empty normalized expectation key`);
    if (Object.hasOwn(expectation, normalizedKey)) throw new Error(`${fixtureCase.id}: ambiguous expectation key ${normalizedKey}`);
    expectation[normalizedKey] = value;
  }
  return expectation;
}

export function canonicalV5Expectation(fixtureCase: GoldenFixtureCase): Record<string, unknown> {
  return canonicalGoldenExpectation(fixtureCase);
}

function parseCase(value: unknown, index: number, sourceLabel: string): V5ReferenceFixtureCase {
  if (!isRecord(value)) failValidation(sourceLabel, `case ${index + 1} must be an object`);
  if (typeof value.id !== 'string' || !/^V5-F\d{2}$/.test(value.id)) failValidation(sourceLabel, `case ${index + 1} has a missing or malformed id`);
  if (typeof value.description !== 'string' || !value.description.trim()) failValidation(sourceLabel, `${value.id} has a missing description`);
  if (value.expected !== undefined && !isRecord(value.expected)) failValidation(sourceLabel, `${value.id} expected must be an object`);
  const fixtureCase = { ...value } as V5ReferenceFixtureCase;
  const expectation = canonicalV5Expectation(fixtureCase);
  if (Object.keys(expectation).length === 0) failValidation(sourceLabel, `${value.id} has no executable expectation`);
  return fixtureCase;
}

export function assertV5ReferenceFixtureCoverage(fixture: V5ReferenceFixtureFile, sourceLabel = 'v5 reference fixture document') {
  const actualIds = fixture.cases.map((fixtureCase) => fixtureCase.id);
  const missing = V5_REFERENCE_CASE_IDS.filter((id) => !actualIds.includes(id));
  const extras = actualIds.filter((id) => !V5_REFERENCE_CASE_IDS.includes(id));
  if (missing.length || extras.length) {
    failValidation(sourceLabel, `case coverage mismatch; missing=[${missing.join(',')}] extras=[${extras.join(',')}]`);
  }
}

export function parseV5ReferenceFixtureDocument(document: unknown, sourceLabel = 'v5 reference fixture document'): V5ReferenceFixtureFile {
  if (!isRecord(document)) failValidation(sourceLabel, 'top-level document must be an object');
  if (typeof document.status !== 'string' || !document.status.toLowerCase().includes('synthetic')) {
    failValidation(sourceLabel, 'status must explicitly identify synthetic reference data');
  }
  if (!Array.isArray(document.cases)) failValidation(sourceLabel, 'cases must be an array');
  const cases = document.cases.map((value, index) => parseCase(value, index, sourceLabel));
  const seen = new Set<string>();
  for (const fixtureCase of cases) {
    if (seen.has(fixtureCase.id)) failValidation(sourceLabel, `duplicate case id ${fixtureCase.id}`);
    seen.add(fixtureCase.id);
  }
  const fixture = { status: document.status, cases };
  assertV5ReferenceFixtureCoverage(fixture, sourceLabel);
  return fixture;
}

function resolveFixturePath(environmentVariable: string, candidates: readonly string[], options: { env?: NodeJS.ProcessEnv; root?: string }): V5ReferenceFixtureResolution | null {
  const env = options.env ?? process.env;
  const root = options.root ?? process.cwd();
  const explicit = env[environmentVariable]?.trim();
  if (explicit) {
    const fixturePath = path.resolve(root, explicit);
    if (!fs.existsSync(fixturePath)) throw new Error(`${environmentVariable} is set but the fixture file does not exist`);
    return { fixturePath, source: 'environment' };
  }
  for (const candidate of candidates) {
    const fixturePath = path.resolve(root, candidate);
    if (fs.existsSync(fixturePath)) return { fixturePath, source: 'repository' };
  }
  return null;
}

export function resolveV5ReferenceFixturePath(options: { env?: NodeJS.ProcessEnv; root?: string } = {}): V5ReferenceFixtureResolution | null {
  return resolveFixturePath(V5_REFERENCE_FIXTURE_ENV, V5_REFERENCE_FIXTURE_REPO_CANDIDATES, options);
}

export function resolveV4GoldenFixtureSpecPath(options: { env?: NodeJS.ProcessEnv; root?: string } = {}): V5ReferenceFixtureResolution | null {
  return resolveFixturePath(V4_GOLDEN_SPEC_ENV, V4_GOLDEN_SPEC_REPO_CANDIDATES, options);
}

export function loadV5ReferenceFixtures(options: V5ReferenceFixtureLoadOptions = {}): LoadedV5ReferenceFixtures {
  let fixturePath: string;
  let source: LoadedV5ReferenceFixtures['source'];
  if (options.fixturePath) {
    fixturePath = path.resolve(options.root ?? process.cwd(), options.fixturePath);
    source = 'explicit';
  } else {
    const resolution = resolveV5ReferenceFixturePath(options);
    if (!resolution) {
      throw new Error('V5 reference fixture source is not present; set V5_REFERENCE_FIXTURES_PATH or place the approved fixture JSON in a canonical repository location');
    }
    fixturePath = resolution.fixturePath;
    source = resolution.source;
  }
  if (!fs.existsSync(fixturePath)) throw new Error('V5 reference fixture file does not exist');
  const raw = fs.readFileSync(fixturePath, 'utf8');
  let document: unknown;
  try {
    document = JSON.parse(raw);
  } catch (error) {
    throw new Error(`V5 reference fixture JSON is not parseable: ${error instanceof Error ? error.message : String(error)}`);
  }
  const fixture = parseV5ReferenceFixtureDocument(document, path.basename(fixturePath));
  return {
    fixture,
    fixturePath,
    source,
    sha256: crypto.createHash('sha256').update(raw, 'utf8').digest('hex'),
    byteLength: Buffer.byteLength(raw, 'utf8')
  };
}

export function parseV4GoldenFixtureSpec(markdown: string, sourceLabel = 'v4 golden fixture specification'): V4GoldenFixtureSpec {
  const lines = markdown.split(/\r?\n/);
  const statusIndex = lines.findIndex((line) => line.trim().length > 0);
  if (statusIndex < 0) failValidation(sourceLabel, 'specification is empty');
  const status = lines[statusIndex]!.trim().replace(/^#\s*/, '');
  if (!status.toLowerCase().includes('synthetic')) failValidation(sourceLabel, 'heading must explicitly identify synthetic reference data');

  type DraftItem = { ordinal: number; text: string; sourceLine: number };
  const drafts: DraftItem[] = [];
  let current: DraftItem | null = null;
  for (const [lineIndex, line] of lines.entries()) {
    if (lineIndex <= statusIndex) continue;
    const itemStart = /^(\d+)\.\s+(\S.*)$/.exec(line);
    if (itemStart) {
      if (current) drafts.push(current);
      current = { ordinal: Number.parseInt(itemStart[1]!, 10), text: itemStart[2]!.trim(), sourceLine: lineIndex + 1 };
      continue;
    }
    if (current && line.trim()) current.text = `${current.text} ${line.trim()}`;
  }
  if (current) drafts.push(current);

  if (drafts.length !== V4_GOLDEN_SPEC_ITEM_COUNT) failValidation(sourceLabel, `expected exactly ${V4_GOLDEN_SPEC_ITEM_COUNT} numbered golden fixture items, found ${drafts.length}`);
  const seenOrdinals = new Set<number>();
  const items = drafts.map((draft, index) => {
    const expectedOrdinal = index + 1;
    if (draft.ordinal !== expectedOrdinal) failValidation(sourceLabel, `numbered item ${index + 1} has ordinal ${draft.ordinal}; exact ordered coverage is required`);
    if (seenOrdinals.has(draft.ordinal)) failValidation(sourceLabel, `duplicate numbered item ${draft.ordinal}`);
    seenOrdinals.add(draft.ordinal);
    return {
      id: `V4-G${String(draft.ordinal).padStart(2, '0')}`,
      ordinal: draft.ordinal,
      lead: draft.text.length <= 120 ? draft.text : `${draft.text.slice(0, 117)}...`,
      text: draft.text,
      sourceLine: draft.sourceLine
    };
  });
  return { status, items };
}

export function loadV4GoldenFixtureSpec(options: V5ReferenceFixtureLoadOptions = {}): LoadedV4GoldenFixtureSpec {
  let fixturePath: string;
  let source: LoadedV4GoldenFixtureSpec['source'];
  if (options.fixturePath) {
    fixturePath = path.resolve(options.root ?? process.cwd(), options.fixturePath);
    source = 'explicit';
  } else {
    const resolution = resolveV4GoldenFixtureSpecPath(options);
    if (!resolution) {
      throw new Error('V4 golden fixture specification source is not present; set V4_GOLDEN_FIXTURE_SPEC_PATH or place the approved specification in a canonical repository location');
    }
    fixturePath = resolution.fixturePath;
    source = resolution.source;
  }
  if (!fs.existsSync(fixturePath)) throw new Error('V4 golden fixture specification file does not exist');
  const raw = fs.readFileSync(fixturePath, 'utf8');
  const spec = parseV4GoldenFixtureSpec(raw, path.basename(fixturePath));
  return {
    spec,
    fixturePath,
    source,
    sha256: crypto.createHash('sha256').update(raw, 'utf8').digest('hex'),
    byteLength: Buffer.byteLength(raw, 'utf8')
  };
}

export function projectV5ExpectedFields(actual: unknown, expected: Record<string, unknown>, label = 'v5 golden fixture actual result'): Record<string, unknown> {
  if (!isRecord(actual)) throw new Error(`${label} must be an object before expected-field projection`);
  return Object.fromEntries(Object.keys(expected).map((key) => [key, actual[key]]));
}

export function requireIntegerCentAmount(value: unknown, label: string): number {
  const numeric = typeof value === 'string' && /^-?\d+$/.test(value) ? Number(value) : value;
  if (typeof numeric !== 'number' || !Number.isSafeInteger(numeric)) {
    throw new Error(`${label} must be a safe integer cent amount`);
  }
  return numeric;
}

export function assertExactIntegerCents(actual: unknown, expected: unknown, label: string) {
  const actualCents = requireIntegerCentAmount(actual, `${label} actual`);
  const expectedCents = requireIntegerCentAmount(expected, `${label} expected`);
  if (actualCents !== expectedCents) throw new Error(`${label}: expected ${expectedCents} cents, received ${actualCents}`);
}

export type RepresentationViolation = { path: string; value: unknown; reason: string };

export function scanMoneyRepresentationViolations(actual: unknown, path = ''): RepresentationViolation[] {
  const violations: RepresentationViolation[] = [];
  if (typeof actual === 'number') {
    const leafIsMoney = /cents/i.test(path) || path.endsWith('.cents');
    if (leafIsMoney && !Number.isSafeInteger(actual)) {
      violations.push({ path: path || '$', value: actual, reason: 'money-position value must be a safe integer cent amount — float or non-integer representation fails closed regardless of deep-equality' });
    }
    return violations;
  }
  if (typeof actual === 'object' && actual !== null) {
    if ((actual as { unit?: unknown }).unit === 'usd_cents') {
      const cents = (actual as { cents?: unknown }).cents;
      if (typeof cents !== 'number' || !Number.isSafeInteger(cents)) {
        violations.push({ path: path ? `${path}.cents` : 'cents', value: cents, reason: 'exact-units usd_cents value must be a safe integer' });
      }
      return violations;
    }
    if (Array.isArray(actual)) {
      actual.forEach((item, index) => violations.push(...scanMoneyRepresentationViolations(item, `${path}[${index}]`)));
      return violations;
    }
    for (const [key, value] of Object.entries(actual as Record<string, unknown>)) {
      violations.push(...scanMoneyRepresentationViolations(value, path ? `${path}.${key}` : key));
    }
  }
  return violations;
}

export async function runGoldenFixtureCases<TCase extends GoldenFixtureCase>(
  fixture: GoldenFixtureFile<TCase>,
  handlers: Partial<Record<TCase['id'], GoldenFixtureHandler<TCase>>>
): Promise<GoldenFixtureResult[]> {
  const results: GoldenFixtureResult[] = [];
  for (const fixtureCase of fixture.cases) {
    const expected = canonicalGoldenExpectation(fixtureCase);
    const handler = (handlers as Partial<Record<string, GoldenFixtureHandler<TCase>>>)[fixtureCase.id];
    if (!handler) {
      results.push({ caseId: fixtureCase.id, status: 'missing-handler', expected });
      continue;
    }
    try {
      const actual = await handler(fixtureCase);
      const representationViolations = scanMoneyRepresentationViolations(actual);
      const status = representationViolations.length > 0 ? 'failed' : isDeepStrictEqual(actual, expected) ? 'passed' : 'failed';
      results.push({
        caseId: fixtureCase.id,
        status,
        expected,
        actual,
        ...(representationViolations.length > 0 ? { error: `money-representation violation: ${representationViolations[0]?.path ?? 'unknown'} — ${representationViolations[0]?.reason ?? 'unknown'}` } : {})
      });
    } catch (error) {
      results.push({
        caseId: fixtureCase.id,
        status: 'handler-error',
        expected,
        error: error instanceof Error ? error.message : String(error)
      });
    }
  }
  return results;
}

export function runV5GoldenFixtureCases(
  fixture: V5ReferenceFixtureFile,
  handlers: V5GoldenFixtureHandlers
): Promise<V5GoldenFixtureResult[]> {
  return runGoldenFixtureCases(fixture, handlers);
}

export function summarizeGoldenFixtureResults(results: GoldenFixtureResult[]) {
  const byStatus: Record<GoldenFixtureResult['status'], number> = {
    passed: 0,
    failed: 0,
    'missing-handler': 0,
    'handler-error': 0
  };
  for (const result of results) byStatus[result.status] += 1;
  return {
    total: results.length,
    passed: byStatus.passed,
    failed: results.length - byStatus.passed,
    byStatus
  };
}

export function summarizeV5GoldenFixtureResults(results: V5GoldenFixtureResult[]) {
  return summarizeGoldenFixtureResults(results);
}

export async function executeV5GoldenFixtures(handlers: V5GoldenFixtureHandlers, options: V5ReferenceFixtureLoadOptions = {}) {
  const loaded = loadV5ReferenceFixtures(options);
  const results = await runV5GoldenFixtureCases(loaded.fixture, handlers);
  return {
    loaded,
    results,
    summary: summarizeV5GoldenFixtureResults(results)
  };
}
