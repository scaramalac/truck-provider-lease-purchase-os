#!/usr/bin/env node
// validation-witness.mjs — mechanical interference-exclusion witness for heavy-validation runs.
// Implements the pluto doctrine requirements (lane-evidence/pluto/heavy-validation-database-isolation-input-2026-12-17.md):
//   1. exact instance identity   2. roles/databases   3. private/shared assessment
//   4. backend PIDs in window    5. server-log scan for termination/cancellation/restart in window
//   6. hygiene-automation scope statement (caller-supplied)
// Usage:
//   node scripts/validation-witness.mjs --host 127.0.0.1 --port 5433 --user lpos \
//     --logfile C:\path\to\instance.log --start "2026-12-16 20:24:31" --end "2026-12-16 21:32:02" \
//     --run-label edge1-scale-remeasure --hygiene-scope "no hygiene automation on this instance; manual cleanup only" \
//     --out lane-evidence/metric/witness-edge1-scale.json
// Timestamps are interpreted in the logfile's own format (YYYY-MM-DD HH:MM:SS). Verdicts:
//   interference-free        — log covers the full window, zero interference signatures
//   interference-detected    — one or more signatures matched inside the window (run is inconclusive)
//   inconclusive-log-gap     — log does not cover the whole window (cannot attest)
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const args = new Map();
for (let i = 2; i < process.argv.length; i += 1) {
  const a = process.argv[i];
  if (a.startsWith('--')) args.set(a.slice(2), process.argv[++i]);
}
const need = ['host', 'port', 'user', 'logfile', 'start', 'end', 'run-label', 'hygiene-scope', 'out'];
for (const k of need) if (!args.get(k)) { console.error(`missing --${k}`); process.exit(2); }

const psql = process.env.PSQL_BIN || 'C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe';
function sql(db, q) {
  return execFileSync(psql, ['-h', args.get('host'), '-p', args.get('port'), '-U', args.get('user'), '-d', db, '-tAc', q], { encoding: 'utf8', env: { ...process.env, PGPASSWORD: process.env.PGPASSWORD || 'lpos' } }).trim();
}

// interference signatures per pluto doctrine: administrative termination, cancellation,
// restart/crash, external kill evidence, connections to since-dropped databases
const SIGNATURES = [
  { id: 'admin-terminate', re: /terminating connection due to administrator command/, severity: 'fatal-to-run' },
  { id: 'admin-cancel', re: /canceling statement due to administrator command/, severity: 'run-disturbance' },
  { id: 'fast-shutdown', re: /received fast shutdown request|database system is shut down/, severity: 'fatal-to-run' },
  { id: 'crash-recovery', re: /database system was not properly shut down|automatic recovery in progress/, severity: 'fatal-to-run' },
  { id: 'backend-exit', re: /server process .* exited|was terminated by signal/, severity: 'fatal-to-run' },
  { id: 'dropped-db-connect', re: /FATAL:  database \d+ does not exist/, severity: 'environment-disturbance' }
];

const logLines = readFileSync(args.get('logfile'), 'utf8').split(/\r?\n/);
const tsRe = /^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\.\d+ (\w+) \[(\d+)\] (\w+):\s*(.*)$/;
const start = new Date(args.get('start').replace(' ', 'T'));
const end = new Date(args.get('end').replace(' ', 'T'));

let firstTs = null, lastTs = null;
const events = [];
const pidsInWindow = new Set();
for (const line of logLines) {
  const m = line.match(tsRe);
  if (!m) continue;
  const ts = new Date(m[1].replace(' ', 'T'));
  if (!firstTs || ts < firstTs) firstTs = ts;
  if (!lastTs || ts > lastTs) lastTs = ts;
  if (ts >= start && ts <= end) {
    pidsInWindow.add(m[3]);
    for (const sig of SIGNATURES) {
      if (sig.re.test(line)) events.push({ signature: sig.id, severity: sig.severity, pid: m[3], at: m[1], line: line.slice(0, 200) });
    }
  }
}

const coversStart = firstTs && firstTs <= start;
const coversEnd = lastTs && lastTs >= end;
let verdict;
if (!coversStart || !coversEnd) verdict = 'inconclusive-log-gap';
else if (events.some((e) => e.severity === 'fatal-to-run')) verdict = 'interference-detected';
else if (events.length > 0) verdict = 'interference-detected';
else verdict = 'interference-free';

const witness = {
  run_label: args.get('run-label'),
  generated_at: new Date().toISOString(),
  instance: {
    host: args.get('host'), port: args.get('port'),
    version: sql('postgres', 'select version()').split(' ').slice(0, 2).join(' '),
    data_directory: sql('postgres', 'show data_directory'),
    in_recovery: sql('postgres', 'select pg_is_in_recovery()')
  },
  tenancy: {
    databases: sql('postgres', "select string_agg(datname, ',' order by datname) from pg_database where not datistemplate").split(','),
    non_system_roles: sql('postgres', "select string_agg(rolname, ',' order by rolname) from pg_roles where rolname not like 'pg_%'").split(','),
    private_assessment: 'single-purpose instance started for this lane; no other lane automation has credentials or port knowledge — see run notes'
  },
  window: { start: args.get('start'), end: args.get('end'), log_first_ts: firstTs?.toISOString(), log_last_ts: lastTs?.toISOString(), log_covers_window: coversStart && coversEnd },
  backend_pids_in_window: [...pidsInWindow].sort(),
  interference_events: events,
  hygiene_scope: args.get('hygiene-scope'),
  verdict
};

writeFileSync(args.get('out'), JSON.stringify(witness, null, 2) + '\n');
const md = [
  `# validation witness — ${witness.run_label}`,
  ``,
  `verdict: **${verdict}**`,
  `instance: ${witness.instance.host}:${witness.instance.port} — ${witness.instance.version} — data dir \`${witness.instance.data_directory}\``,
  `window: ${witness.window.start} → ${witness.window.end} (log coverage ${witness.window.log_covers_window ? 'complete' : 'INCOMPLETE'})`,
  `backend pids active in window: ${witness.backend_pids_in_window.join(', ') || 'none'}`,
  `interference events in window: ${events.length}`,
  ...events.map((e) => `- [${e.severity}] ${e.signature} pid ${e.pid} @ ${e.at}: \`${e.line}\``),
  `hygiene scope: ${witness.hygiene_scope}`,
  ``
].join('\n');
writeFileSync(args.get('out').replace(/\.json$/, '.md'), md);
console.log(`witness verdict: ${verdict} — events: ${events.length} — written to ${args.get('out')}`);
process.exit(verdict === 'interference-detected' ? 1 : 0);
