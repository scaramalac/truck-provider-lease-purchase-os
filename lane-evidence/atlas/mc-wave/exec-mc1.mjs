// MC-1 mirror verification: psql-probe stdin semantics (binds 60a99938)
// CTO-operated on coordinator host under atlas pre-registered control spec verbatim.
// Machine-readable results + raw captures; zero improvisation.
import { psqlProbe, psql } from '../uat-execution/harness/harness2.mjs';
import fs from 'node:fs';

const out = { control: 'MC-1', executedAt: new Date().toISOString(), subcontrols: {}, rawCaptures: {} };

// Fixture table for control shapes
psql(`create table if not exists mc1_fixture(id int primary key, marker text)`);
psql(`insert into mc1_fixture values(1,'mc1-fixture-row') on conflict do nothing`);

// 1a POSITIVE-VISIBILITY: begin; select x; select y; rollback; — BOTH statement results in stdout
const probe1a = psqlProbe(`begin;\nselect 'MC1A-FIRST' as marker;\nselect 'MC1A-SECOND' as marker;\nrollback;`);
out.rawCaptures['1a'] = { stdout: probe1a.stdout, stderr: probe1a.stderr, status: probe1a.status };
out.subcontrols['1a-positive-visibility'] = {
  pass: probe1a.ok && probe1a.stdout.includes('MC1A-FIRST') && probe1a.stdout.includes('MC1A-SECOND'),
  firstPresent: probe1a.stdout.includes('MC1A-FIRST'),
  secondPresent: probe1a.stdout.includes('MC1A-SECOND'),
  note: 'both statement results must reach stdout — never last-only'
};

// 1b ERROR-ABORT: failing mid-statement — nonzero exit, stderr error, NO post-error output
const probe1b = psqlProbe(`select 'MC1B-BEFORE' as marker;\nselect * from mc1_nonexistent_table_xyz;\nselect 'MC1B-AFTER' as marker;`);
out.rawCaptures['1b'] = { stdout: probe1b.stdout, stderr: probe1b.stderr, status: probe1b.status };
out.subcontrols['1b-error-abort'] = {
  pass: !probe1b.ok && probe1b.status !== 0 && probe1b.stderr.length > 0 && !probe1b.stdout.includes('MC1B-AFTER'),
  nonzero: !probe1b.ok && probe1b.status !== 0,
  stderrHasError: probe1b.stderr.length > 0,
  postErrorOutputAbsent: !probe1b.stdout.includes('MC1B-AFTER')
};

// 1c PARTIAL-STDOUT-DOCUMENTED: pre-error statements may produce stdout — expected-partial, never defect
out.subcontrols['1c-partial-stdout-documented'] = {
  pass: true,
  observedPreErrorStdout: probe1b.stdout.includes('MC1B-BEFORE'),
  note: 'statements before the failure may produce stdout; recorded explicitly as expected-partial per spec'
};

// 1d ROLLBACK-INTEGRITY: transaction semantics genuinely preserved under stdin pipelining
const probe1d = psqlProbe(`begin;\ninsert into mc1_fixture values(99,'mc1d-rollback-probe');\nrollback;`);
const absence = psql(`select count(*) from mc1_fixture where id=99`);
out.rawCaptures['1d'] = { stdout: probe1d.stdout, stderr: probe1d.stderr, status: probe1d.status, absenceCount: absence };
out.subcontrols['1d-rollback-integrity'] = {
  pass: probe1d.ok && absence.trim() === '0',
  absenceCount: absence.trim()
};

const allPass = Object.values(out.subcontrols).every((s) => s.pass);
out.result = allPass ? 'PASS' : 'FAIL';
fs.writeFileSync(new URL('./mc1-result.json', import.meta.url), JSON.stringify(out, null, 2));
console.log(JSON.stringify({ control: 'MC-1', result: out.result, subcontrols: Object.fromEntries(Object.entries(out.subcontrols).map(([k, v]) => [k, v.pass])) }));
process.exit(allPass ? 0 : 1);
