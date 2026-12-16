import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { analyzeRepository, evaluateGateCRepositoryScan, type FileAnalysis, type MigrationFixtureCallbackScan, type QueryScanRow } from './gate-c-evidence-scan';
import { gateCScanRegistry, type GateCRegistryEntry } from './gate-c-evidence-registry';

/**
 * gate-c-reanchor — deterministic re-pinning of drifted registry `line` refs.
 *
 * Registry exemptions pin file+line+sqlSha256+wrapper+operation+targetTables
 * exactly. Routine edits above a registered call site drift `line` and turn a
 * healthy exemption into `stale_or_unmatched_exemption` violations. This tool
 * re-anchors `line` ONLY when the exemption's content hash resolves to exactly
 * one unclaimed candidate row (or fixture callback) in the same file with
 * identical wrapper/operation/table signature. It fails closed — reports
 * ambiguous (0 or >1 candidates) entries for human re-adjudication and never
 * edits them.
 *
 * Usage:
 *   npx tsx scripts/gate-c-reanchor.ts [--root <dir>] [--registry <file>] [--apply]
 *
 * Default is a dry run printing a JSON report. --apply rewrites the `line`
 * field of each uniquely-resolved entry in the registry source file.
 */

interface ReanchorHit {
  id: string;
  file: string;
  sqlSha256: string;
  oldLine: number;
  newLine: number;
}

interface ReanchorReport {
  reanchored: ReanchorHit[];
  ambiguous: { id: string; file: string; sqlSha256: string; candidates: number }[];
  unresolved: { id: string; file: string; sqlSha256: string; reason: string }[];
  alreadyClean: number;
  applied: boolean;
}

function sameStringSet(left: readonly string[], right: readonly string[]) {
  return left.length === right.length && [...left].sort().join('') === [...right].sort().join('');
}

function entryMatchesRow(entry: GateCRegistryEntry, row: QueryScanRow) {
  return entry.file === row.file
    && entry.line === row.line
    && entry.sqlSha256 === row.sqlSha256
    && entry.wrapper === row.effectiveWrapper
    && entry.operation === row.statementType
    && sameStringSet(entry.targetTables, row.targetTables);
}

function rowMatchesExceptLine(entry: GateCRegistryEntry, row: QueryScanRow) {
  return entry.file === row.file
    && entry.sqlSha256 === row.sqlSha256
    && entry.wrapper === row.effectiveWrapper
    && entry.operation === row.statementType
    && sameStringSet(entry.targetTables, row.targetTables);
}

function callbackMatchesEntry(entry: GateCRegistryEntry, callback: MigrationFixtureCallbackScan) {
  return callback.file === entry.file
    && callback.line === entry.line
    && callback.callbackSha256 === entry.sqlSha256
    && entry.wrapper === 'migrationFixtureDb'
    && entry.targetTables.length === 0;
}

function callbackMatchesExceptLine(entry: GateCRegistryEntry, callback: MigrationFixtureCallbackScan) {
  return callback.file === entry.file
    && callback.callbackSha256 === entry.sqlSha256
    && entry.wrapper === 'migrationFixtureDb'
    && entry.targetTables.length === 0;
}

export function computeReanchors(input: {
  analyses: FileAnalysis[];
  rows: QueryScanRow[];
  registry?: GateCRegistryEntry[];
}): Omit<ReanchorReport, 'applied'> {
  const registry = input.registry ?? gateCScanRegistry;
  const required = registry.filter((entry) => entry.presence === 'required');
  const isCallbackEntry = (entry: GateCRegistryEntry) => entry.operation === 'fixture-callback';

  const allCallbacks = input.analyses.flatMap((analysis) => analysis.fixtureCallbacks);
  const staleQueryEntries = required.filter((entry) => !isCallbackEntry(entry) && !input.rows.some((row) => entryMatchesRow(entry, row)));
  const staleCallbackEntries = required.filter((entry) => isCallbackEntry(entry) && !allCallbacks.some((callback) => callbackMatchesEntry(entry, callback)));

  // Rows/callbacks already claimed by a healthy (non-stale) required entry are
  // not re-anchor candidates: identical-hash siblings keep their own entries.
  const healthyEntries = required.filter((entry) => !staleQueryEntries.includes(entry) && !staleCallbackEntries.includes(entry));
  const claimedRows = new Set<QueryScanRow>(input.rows.filter((row) => healthyEntries.some((entry) => entryMatchesRow(entry, row))));
  const claimedCallbacks = new Set<MigrationFixtureCallbackScan>(allCallbacks.filter((callback) => healthyEntries.some((entry) => callbackMatchesEntry(entry, callback))));

  const reanchored: ReanchorHit[] = [];
  const ambiguous: ReanchorReport['ambiguous'] = [];
  const unresolved: ReanchorReport['unresolved'] = [];

  for (const entry of [...staleQueryEntries, ...staleCallbackEntries]) {
    if (isCallbackEntry(entry)) {
      const candidates = allCallbacks.filter((callback) => !claimedCallbacks.has(callback) && callbackMatchesExceptLine(entry, callback));
      if (candidates.length === 1) {
        const callback = candidates[0]!;
        reanchored.push({ id: entry.id, file: entry.file, sqlSha256: entry.sqlSha256, oldLine: entry.line, newLine: callback.line });
        claimedCallbacks.add(callback);
      } else if (candidates.length === 0) {
        unresolved.push({ id: entry.id, file: entry.file, sqlSha256: entry.sqlSha256, reason: 'no same-file callback with identical callback hash — SQL/callback content changed or entry removed' });
      } else {
        ambiguous.push({ id: entry.id, file: entry.file, sqlSha256: entry.sqlSha256, candidates: candidates.length });
      }
      continue;
    }
    const candidates = input.rows.filter((row) => !claimedRows.has(row) && rowMatchesExceptLine(entry, row));
    if (candidates.length === 1) {
      const row = candidates[0]!;
      reanchored.push({ id: entry.id, file: entry.file, sqlSha256: entry.sqlSha256, oldLine: entry.line, newLine: row.line });
      claimedRows.add(row);
    } else if (candidates.length === 0) {
      unresolved.push({ id: entry.id, file: entry.file, sqlSha256: entry.sqlSha256, reason: 'no same-file row with identical SQL hash — SQL content changed or call site removed' });
    } else {
      ambiguous.push({ id: entry.id, file: entry.file, sqlSha256: entry.sqlSha256, candidates: candidates.length });
    }
  }

  return { reanchored, ambiguous, unresolved, alreadyClean: required.length - staleQueryEntries.length - staleCallbackEntries.length };
}

function applyReanchors(registryFile: string, hits: ReanchorHit[]): number {
  let source = fs.readFileSync(registryFile, 'utf8');
  let applied = 0;
  for (const hit of hits) {
    const escapedId = hit.id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const idPattern = new RegExp(String.raw`(id:\s*"${escapedId}"[\s\S]*?line:\s*)\d+`);
    const next = source.replace(idPattern, `$1${hit.newLine}`);
    if (next === source) throw new Error(`reanchor apply failed for ${hit.id}: line field not found after id`);
    source = next;
    applied += 1;
  }
  if (applied) fs.writeFileSync(registryFile, source);
  return applied;
}

function main() {
  const args = process.argv.slice(2);
  const get = (name: string) => { const i = args.indexOf(`--${name}`); return i === -1 ? undefined : args[i + 1]; };
  const root = path.resolve(get('root') ?? process.cwd());
  const registryFile = path.resolve(get('registry') ?? path.join(root, 'scripts/gate-c-evidence-registry.ts'));
  const apply = args.includes('--apply');

  const analyses = analyzeRepository({ root });
  const evaluation = evaluateGateCRepositoryScan(analyses);
  const report = computeReanchors({ analyses, rows: evaluation.rows });

  let applied = false;
  if (apply && report.reanchored.length) {
    applied = true;
    applyReanchors(registryFile, report.reanchored);
  }

  const out: ReanchorReport = { ...report, applied };
  console.log(JSON.stringify(out, null, 2));
  if (report.ambiguous.length || report.unresolved.length) process.exit(1);
}

const entrypoint = process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined;
if (entrypoint === import.meta.url) main();
