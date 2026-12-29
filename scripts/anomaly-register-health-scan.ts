import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readGitTreeFiles } from './git-tree-inputs';

// Fail-loud CI pin for the anomaly register (CTO round-11 ci-doctor assignment):
// the scanner-side pre-commit pin refuses to WRITE a poisoned register; this scan
// is the independent CI-layer backstop so a poisoned register can never merge green
// even if produced by an unrepaired or bypassed scanner. Two invariant classes:
// (1) scan errors — a register committed with scanErrors non-empty is a vacuous
//     partial scan masquerading as authoritative (the scanner itself marks range-query
//     failures as making detections vacuous); it must fail validate, not merge.
// (2) oversize — the raw register payload must respect the 500,000-byte evidence
//     limit directly (redundant with the generic artifact scan by design: the
//     register is the fleet's highest-stakes evidence artifact and rates its own pin).

export const anomalyRegisterSizeLimitBytes = 500_000;

export interface AnomalyRegisterHealthFinding {
  reason: 'scan-errors-present' | 'oversize-register' | 'unparseable-register' | 'missing-register';
  detail: string;
}

export function anomalyRegisterHealthFindings(registerText: string, sizeBytes?: number): AnomalyRegisterHealthFinding[] {
  const findings: AnomalyRegisterHealthFinding[] = [];
  const bytes = sizeBytes ?? Buffer.byteLength(registerText, 'utf8');
  if (bytes > anomalyRegisterSizeLimitBytes) {
    findings.push({
      reason: 'oversize-register',
      detail: `anomaly-register.json is ${bytes} bytes, exceeding the ${anomalyRegisterSizeLimitBytes}-byte evidence limit — the register must externalize detail into content-addressed objects, never carry bulk inline`
    });
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(registerText);
  } catch (error) {
    findings.push({
      reason: 'unparseable-register',
      detail: `anomaly-register.json does not parse as JSON — a corrupt register must fail loudly, never merge: ${String((error as Error)?.message ?? error).slice(0, 200)}`
    });
    return findings;
  }
  const scanErrors = (parsed as { scanErrors?: unknown })?.scanErrors;
  if (Array.isArray(scanErrors) && scanErrors.length > 0) {
    const detail = scanErrors
      .slice(0, 3)
      .map((entry) => `${(entry as { scan?: unknown })?.scan ?? 'unknown-scan'}: ${String((entry as { error?: unknown })?.error ?? '').slice(0, 120)}`)
      .join(' | ');
    findings.push({
      reason: 'scan-errors-present',
      detail: `anomaly-register.json carries ${scanErrors.length} scan error(s) — a partial/vacuous scan committed as the authoritative register is validation fiction: ${detail}`
    });
  }
  return findings;
}

export function runAnomalyRegisterHealthPositiveControls(): string[] {
  const failures: string[] = [];
  const clean = JSON.stringify({ schema: 'anomaly-watcher-register/v2', scanErrors: [] });
  if (anomalyRegisterHealthFindings(clean).length !== 0) failures.push('control-clean register must produce zero findings');
  const withError = JSON.stringify({ scanErrors: [{ scan: 'fetch', error: 'status 128' }] });
  if (anomalyRegisterHealthFindings(withError)[0]?.reason !== 'scan-errors-present') failures.push('control scan-error register must produce scan-errors-present');
  const oversize = JSON.stringify({ scanErrors: [], pad: 'x'.repeat(anomalyRegisterSizeLimitBytes) });
  if (!anomalyRegisterHealthFindings(oversize).some((f) => f.reason === 'oversize-register')) failures.push('control oversize register must produce oversize-register');
  if (anomalyRegisterHealthFindings('{not json')[0]?.reason !== 'unparseable-register') failures.push('control corrupt register must produce unparseable-register');
  return failures;
}

export function anomalyRegisterHealthEntrypoint(scriptPath: string): string {
  return pathToFileURL(path.resolve(scriptPath)).href;
}

async function main() {
  const controlFailures = runAnomalyRegisterHealthPositiveControls();
  if (controlFailures.length > 0) {
    console.error(`anomaly-register-health-scan positive controls FAILED — the pin itself is broken, failing closed: ${controlFailures.join(' | ')}`);
    process.exit(1);
  }
  // Hermetic per CTO SH-2: the register bytes measured are the canon tree at the
  // scanned ref, never the working tree — a locally regenerated or contaminated
  // register cannot skew the verdict on the commit under validation. The pin's
  // enforcement semantics (missing/oversize/scan-errors fail loud) are unchanged.
  const refIndex = process.argv.indexOf('--ref');
  const ref = refIndex !== -1 ? process.argv[refIndex + 1] ?? 'HEAD' : 'HEAD';
  const registerRelPath = 'lane-evidence/anomaly-watcher/anomaly-register.json';
  let text: string;
  try {
    const inputs = readGitTreeFiles('.', { ref, filter: (file) => file === registerRelPath });
    const content = inputs.contents.get(registerRelPath);
    if (content === undefined) throw new Error('absent');
    text = content;
  } catch {
    console.error(`anomaly-register-health-scan: missing-register — lane-evidence/anomaly-watcher/anomaly-register.json absent from the tree at ${ref}`);
    process.exit(1);
  }
  const findings = anomalyRegisterHealthFindings(text);
  if (findings.length === 0) {
    console.log('anomaly-register-health-scan: PASS — register is parseable, within size limit, zero scan errors');
    return;
  }
  for (const finding of findings) console.error(`anomaly-register-health-scan ${finding.reason}: ${finding.detail}`);
  process.exit(1);
}

if (import.meta.url === pathToFileURL(path.resolve(process.argv[1] ?? '')).href) {
  void main();
}
