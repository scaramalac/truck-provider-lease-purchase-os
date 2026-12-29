import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readGitTreeFiles } from './git-tree-inputs';

export interface CiConcurrencyShape {
  group?: string | undefined;
  cancelInProgress?: string | undefined;
}

export interface CiConcurrencyFinding {
  reason: 'missing-concurrency' | 'non-per-sha-group' | 'unsafe-push-cancel-in-progress';
  detail: string;
}

const conformantPushGroup = 'ci-${{ github.event.pull_request.head.ref || github.sha }}';
const conformantCancelExpressions = new Set([
  'false',
  "${{ github.event_name == 'pull_request' }}"
]);

function stripYamlScalar(value: string) {
  const withoutComment = value.replace(/\s+#.*$/, '').trim();
  if ((withoutComment.startsWith("'") && withoutComment.endsWith("'")) || (withoutComment.startsWith('"') && withoutComment.endsWith('"'))) {
    return withoutComment.slice(1, -1);
  }
  return withoutComment;
}

function normalizeExpression(value: string | undefined) {
  return value?.replace(/\s+/g, ' ').trim();
}

export function parseCiConcurrencyShape(workflowText: string): CiConcurrencyShape | null {
  const lines = workflowText.split(/\r?\n/);
  const start = lines.findIndex((line) => /^concurrency:\s*(?:#.*)?$/.test(line));
  if (start === -1) return null;
  const entries = new Map<string, string>();
  for (const line of lines.slice(start + 1)) {
    if (!line.trim() || line.trimStart().startsWith('#')) continue;
    if (/^\S/.test(line)) break;
    const match = line.match(/^\s{2}([A-Za-z0-9_-]+):\s*(.*)$/);
    if (match?.[1]) entries.set(match[1], stripYamlScalar(match[2] ?? ''));
  }
  return {
    group: normalizeExpression(entries.get('group')),
    cancelInProgress: normalizeExpression(entries.get('cancel-in-progress'))
  };
}

export function ciConcurrencyFindings(shape: CiConcurrencyShape | null): CiConcurrencyFinding[] {
  if (!shape) {
    return [{ reason: 'missing-concurrency', detail: 'ci workflow has no top-level concurrency block' }];
  }
  const findings: CiConcurrencyFinding[] = [];
  if (shape.group !== conformantPushGroup) {
    findings.push({
      reason: 'non-per-sha-group',
      detail: `concurrency.group must remain exactly ${conformantPushGroup}; got ${shape.group ?? '<missing>'}`
    });
  }
  if (shape.cancelInProgress !== undefined && !conformantCancelExpressions.has(shape.cancelInProgress)) {
    findings.push({
      reason: 'unsafe-push-cancel-in-progress',
      detail: `cancel-in-progress must be absent, false, or pull_request-only; got ${shape.cancelInProgress}`
    });
  }
  return findings;
}

export function ciConcurrencyWorkflowFindings(workflowText: string) {
  return ciConcurrencyFindings(parseCiConcurrencyShape(workflowText));
}

export function runCiConcurrencyPositiveControls() {
  const conformant = `name: ci\nconcurrency:\n  group: ci-\${{ github.event.pull_request.head.ref || github.sha }}\n  cancel-in-progress: \${{ github.event_name == 'pull_request' }}\njobs:\n`;
  const absentCancel = `name: ci\nconcurrency:\n  group: ci-\${{ github.event.pull_request.head.ref || github.sha }}\njobs:\n`;
  const cases: Array<[string, number, string]> = [
    [conformant, 0, 'current per-SHA pull-request-only-cancel shape passes'],
    [absentCancel, 0, 'absent cancel-in-progress passes because push cancellation defaults false'],
    [conformant.replace('github.event.pull_request.head.ref || github.sha', 'github.ref'), 1, 'branch-level grouping fails'],
    [conformant.replace("${{ github.event_name == 'pull_request' }}", 'true'), 1, 'cancel-in-progress true fails'],
    [conformant.replace("${{ github.event_name == 'pull_request' }}", '${{ true }}'), 1, 'always-true cancel expression fails'],
    ['name: ci\njobs:\n', 1, 'missing concurrency block fails closed']
  ];
  const failures = cases.flatMap(([workflow, expected, description]) => {
    const actual = ciConcurrencyWorkflowFindings(workflow).length;
    return actual === expected ? [] : [`${description}: expected ${expected}, got ${actual}`];
  });
  return { passed: failures.length === 0, failures };
}

function main() {
  const controls = runCiConcurrencyPositiveControls();
  if (!controls.passed) {
    console.error(`ci-concurrency scan positive controls failed:\n${controls.failures.join('\n')}`);
    process.exit(1);
  }
  // Hermetic per CTO SH-2: the workflow bytes measured are the canon tree at the
  // scanned ref, never the working tree — a locally edited workflow cannot skew
  // the verdict on the commit under validation.
  const workflowFile = '.github/workflows/ci.yml';
  const refIndex = process.argv.indexOf('--ref');
  const ref = refIndex !== -1 ? process.argv[refIndex + 1] ?? 'HEAD' : 'HEAD';
  let workflowText: string;
  try {
    const inputs = readGitTreeFiles('.', { ref, filter: (file) => file === workflowFile });
    workflowText = inputs.contents.get(workflowFile) ?? '';
  } catch {
    console.error(`ci-concurrency scan failed: ${workflowFile} absent from git tree at ${ref} — failing closed`);
    process.exit(1);
  }
  const findings = ciConcurrencyWorkflowFindings(workflowText);
  if (findings.length) {
    console.error(`ci-concurrency scan failed:\n${findings.map((finding) => `${finding.reason}: ${finding.detail}`).join('\n')}`);
    process.exit(1);
  }
  console.log('ci-concurrency scan passed: push concurrency remains per-SHA with push cancellation disabled');
}

export function ciConcurrencyScanEntrypoint(argv1: string | undefined) {
  return argv1 ? pathToFileURL(path.resolve(argv1)).href : undefined;
}

if (ciConcurrencyScanEntrypoint(process.argv[1]) === import.meta.url) {
  main();
}
