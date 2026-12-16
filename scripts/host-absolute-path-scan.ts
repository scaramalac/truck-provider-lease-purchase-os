import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

export interface HostAbsolutePathFinding {
  file: string;
  line: number;
  column: number;
  kind: 'windows-user-profile' | 'posix-user-home';
  path: string;
}

const scannedExtensions = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs', '.json', '.yaml', '.yml', '.toml', '.ini', '.sh', '.py', '.sql', '.xml', '.conf', '.cfg', '.env'
]);
const skippedPrefixes = ['docs/', 'lane-evidence/', 'legal-package/'];
const skippedExtensions = ['.md', '.csv', '.txt', '.png', '.jpg', '.jpeg', '.pdf', '.zip', '.ico'];
const placeholderUsers = new Set([
  '<user>', '<username>', 'user', 'username', 'your-user', 'your_user', 'your-username', 'your_username',
  'example', 'example-user', 'example_user', 'test', 'test-user', 'test_user', 'fixture', 'placeholder', 'someuser', 'someone'
]);

export function isScannedConfigOrCodeFile(file: string) {
  if (skippedPrefixes.some((prefix) => file.startsWith(prefix))) return false;
  const lower = file.toLowerCase();
  if (skippedExtensions.some((extension) => lower.endsWith(extension))) return false;
  const extension = path.posix.extname(lower);
  return scannedExtensions.has(extension) || !extension || lower.endsWith('.env.example') || file === 'Dockerfile' || file.startsWith('.github/workflows/');
}

function delimiterBefore(text: string, index: number) {
  if (index === 0) return true;
  const before = text[index - 1];
  return before !== undefined && /[\s"'`([{=,:;]/.test(before);
}

function placeholderUser(user: string) {
  return placeholderUsers.has(user.trim().toLowerCase());
}

export function hostAbsolutePathFindingsInText(text: string, file = '<memory>') {
  const findings: HostAbsolutePathFinding[] = [];
  const location = (offset: number) => {
    const before = text.slice(0, offset);
    return { line: before.split('\n').length, column: offset - before.lastIndexOf('\n') };
  };
  const windowsRanges: Array<[number, number]> = [];
  const windowsPattern = /[A-Za-z]:[\\/]+Users[\\/]+[^\\/\s"'`]+/gi;
  for (const match of text.matchAll(windowsPattern)) {
    const index = match.index ?? 0;
    if (!delimiterBefore(text, index)) continue;
    const user = match[0].split(/[\\/]+/)[2] ?? '';
    if (placeholderUser(user)) continue;
    const at = location(index);
    findings.push({ file, line: at.line, column: at.column, kind: 'windows-user-profile', path: match[0] });
    windowsRanges.push([index, index + match[0].length]);
  }
  const posixPattern = /\/(?:home|Users)\/[^/\s"'`]+/g;
  for (const match of text.matchAll(posixPattern)) {
    const index = match.index ?? 0;
    if (!delimiterBefore(text, index)) continue;
    if (windowsRanges.some(([start, end]) => index >= start && index < end)) continue;
    const user = match[0].split('/')[2] ?? '';
    if (placeholderUser(user)) continue;
    const at = location(index);
    findings.push({ file, line: at.line, column: at.column, kind: 'posix-user-home', path: match[0] });
  }
  return findings;
}


export function runHostAbsolutePathPositiveControls() {
  const windowsControl = 'C:' + '\\Users\\positive-control-user\\repo';
  const posixControl = '/' + 'home/positive-control-user/repo';
  const macControl = '/Users/' + 'positive-control-user/repo';
  const placeholderControl = '/' + 'home/placeholder/repo';
  const cases: Array<[string, number]> = [
    [`root='${windowsControl}'`, 1],
    [`root='${posixControl}'`, 1],
    [`root='${macControl}'`, 1],
    [`root='${placeholderControl}'`, 0]
  ];
  const failures = cases.flatMap(([text, expected], index) => {
    const actual = hostAbsolutePathFindingsInText(text, `positive-control-${index}`).length;
    return actual === expected ? [] : [`positive-control-${index}: expected ${expected}, got ${actual}`];
  });
  return { passed: failures.length === 0, failures };
}

export function hostAbsolutePathFindingsInFiles(files: string[], readFile: (file: string) => string = (file) => fs.readFileSync(file, 'utf8')) {
  const findings: HostAbsolutePathFinding[] = [];
  for (const file of files) {
    if (!isScannedConfigOrCodeFile(file)) continue;
    let text = '';
    try {
      text = readFile(file);
    } catch {
      continue;
    }
    findings.push(...hostAbsolutePathFindingsInText(text, file));
  }
  return findings;
}

function main() {
  const controls = runHostAbsolutePathPositiveControls();
  if (!controls.passed) {
    console.error(`host-absolute path scan positive controls failed:\n${controls.failures.join('\n')}`);
    process.exit(1);
  }
  const files = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n').filter(Boolean);
  const findings = hostAbsolutePathFindingsInFiles(files);
  if (findings.length) {
    console.error(`host-absolute path scan failed:\n${findings.map((finding) => `${finding.file}:${finding.line}:${finding.column}: ${finding.kind}: ${finding.path}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`host-absolute path scan passed: ${files.length} tracked files inspected`);
}

const entrypoint = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined;
if (entrypoint === import.meta.url) {
  main();
}
