import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { hostAbsolutePathScanEntrypoint } from './host-absolute-path-scan';

interface RawCutAssertion {
  ancestorTitles?: unknown;
  fullName?: unknown;
  title?: unknown;
  status?: unknown;
  duration?: unknown;
  failureMessages?: unknown;
}

interface RawCutFileResult {
  name?: unknown;
  status?: unknown;
  startTime?: unknown;
  endTime?: unknown;
  assertionResults?: unknown;
}

interface RawCutReport {
  success?: unknown;
  numTotalTests?: unknown;
  numPassedTests?: unknown;
  numFailedTests?: unknown;
  testResults?: unknown;
}

export interface CutAuthArtifact {
  artifactType: 'auth-cut-validation';
  schemaVersion: 1;
  generatedAt: string;
  syntheticOnly: true;
  productionAuthorization: false;
  command: 'npm run test:cut-auth';
  exitCode: number;
  success: boolean;
  counts: {
    total: number;
    passed: number;
    failed: number;
  };
  testResults: Array<{
    file: string;
    status: string;
    durationMs: number | null;
    assertions: Array<{
      ancestorTitles: string[];
      fullName: string;
      title: string;
      status: string;
      durationMs: number | null;
      failureMessageCount: number;
    }>;
  }>;
}

function stringValue(value: unknown) {
  return typeof value === 'string' ? value : '';
}

function numberValue(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : 0;
}

function nullableNumber(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function stringArray(value: unknown) {
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];
}

function relativeTestFile(file: string) {
  const absolute = path.resolve(file);
  const relative = path.relative(process.cwd(), absolute);
  if (relative && !relative.startsWith('..') && !path.isAbsolute(relative)) return relative.split(path.sep).join('/');
  return '<outside-repository>';
}

export function sanitizeCutAuthReport(rawReport: unknown, exitCode: number, generatedAt = new Date().toISOString()): CutAuthArtifact {
  const raw = rawReport as RawCutReport;
  const rawFiles = Array.isArray(raw.testResults) ? raw.testResults as RawCutFileResult[] : [];
  return {
    artifactType: 'auth-cut-validation',
    schemaVersion: 1,
    generatedAt,
    syntheticOnly: true,
    productionAuthorization: false,
    command: 'npm run test:cut-auth',
    exitCode,
    success: exitCode === 0 && raw.success === true,
    counts: {
      total: numberValue(raw.numTotalTests),
      passed: numberValue(raw.numPassedTests),
      failed: numberValue(raw.numFailedTests)
    },
    testResults: rawFiles.map((fileResult) => {
      const startTime = nullableNumber(fileResult.startTime);
      const endTime = nullableNumber(fileResult.endTime);
      const assertions = Array.isArray(fileResult.assertionResults) ? fileResult.assertionResults as RawCutAssertion[] : [];
      return {
        file: relativeTestFile(stringValue(fileResult.name)),
        status: stringValue(fileResult.status),
        durationMs: startTime !== null && endTime !== null ? endTime - startTime : null,
        assertions: assertions.map((assertion) => ({
          ancestorTitles: stringArray(assertion.ancestorTitles),
          fullName: stringValue(assertion.fullName),
          title: stringValue(assertion.title),
          status: stringValue(assertion.status),
          durationMs: nullableNumber(assertion.duration),
          failureMessageCount: Array.isArray(assertion.failureMessages) ? assertion.failureMessages.length : 0
        }))
      };
    })
  };
}

function main() {
  const evidenceDir = process.env.CUT_AUTH_EVIDENCE_DIR ?? '.release-evidence';
  fs.mkdirSync(evidenceDir, { recursive: true });
  const rawPath = path.join(os.tmpdir(), `auth-cut-vitest-${process.pid}-${Date.now()}.json`);
  const vitestEntrypoint = path.join('node_modules', 'vitest', 'vitest.mjs');
  const result = spawnSync(process.execPath, [
    vitestEntrypoint,
    'run',
    '--config',
    'vitest.cut.config.mts',
    '--reporter=json',
    `--outputFile=${rawPath}`
  ], { stdio: 'inherit' });
  const exitCode = result.status ?? 1;

  let rawReport: unknown = { success: false, numTotalTests: 0, numPassedTests: 0, numFailedTests: 0, testResults: [] };
  try {
    if (fs.existsSync(rawPath)) rawReport = JSON.parse(fs.readFileSync(rawPath, 'utf8')) as unknown;
  } catch (error) {
    console.error(`unable to parse CUT auth Vitest JSON report: ${error instanceof Error ? error.message : String(error)}`);
  } finally {
    if (fs.existsSync(rawPath)) fs.unlinkSync(rawPath);
  }

  const artifact = sanitizeCutAuthReport(rawReport, exitCode);
  fs.writeFileSync(path.join(evidenceDir, 'auth-cut-results.json'), `${JSON.stringify(artifact, null, 2)}\n`, 'utf8');
  console.log(`CUT auth evidence written: ${path.join(evidenceDir, 'auth-cut-results.json')} (exit ${exitCode})`);
  if (result.error) console.error(`unable to execute CUT auth suite: ${result.error.message}`);
  process.exit(exitCode);
}

if (hostAbsolutePathScanEntrypoint(process.argv[1]) === import.meta.url) {
  main();
}
