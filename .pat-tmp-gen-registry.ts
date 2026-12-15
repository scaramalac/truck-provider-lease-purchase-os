import { analyzeRepository, evaluateGateCRepositoryScan } from './scripts/gate-c-evidence-scan';
import { gateCScanRegistry } from './scripts/gate-c-evidence-registry';

const e = evaluateGateCRepositoryScan(analyzeRepository({ root: process.cwd() }));
const rows = (e as unknown as {
  rows: {
    file: string; line: number; sqlSha256: string; statementType: string;
    effectiveWrapper: string; targetTables: string[]; resolution: string;
    partialText: string;
  }[];
}).rows;

const HARNESS = 'scripts/runtime-conformance-harness.ts';
const SCRATCH = 'scripts/run-runtime-conformance-scratch.ts';

type Entry = {
  file: string; line: number; sqlSha256: string; wrapper: string;
  targetTables: string[]; operation: string; classification: string;
  disposition: string; justification: string; dataClassification: string;
};

const entries: Entry[] = [];

// A: fixture-arrangement reads (selects on target tables via migrationFixtureDb)
for (const r of rows.filter((r) => r.file === HARNESS && r.effectiveWrapper === 'migrationFixtureDb' && r.statementType === 'select' && r.targetTables.length > 0)) {
  entries.push({
    file: r.file, line: r.line, sqlSha256: r.sqlSha256, wrapper: r.effectiveWrapper,
    targetTables: r.targetTables, operation: r.statementType,
    classification: 'scan-control', disposition: 'registered-fixture-arrangement-read',
    justification: 'Exact migration-owner fixture arrangement/test-control read inside the runtime-conformance harness owner phase; it is not post-behavior evidence and no assertion uses it as proof of application behavior.',
    dataClassification: 'fixture arrangement/test-control input'
  });
}

// B: runtimeLaneProbeDb exact-target accesses
for (const r of rows.filter((r) => r.file === HARNESS && r.effectiveWrapper === 'runtimeLaneProbeDb' && r.targetTables.length > 0)) {
  const isInsert = r.statementType === 'insert';
  entries.push({
    file: r.file, line: r.line, sqlSha256: r.sqlSha256, wrapper: r.effectiveWrapper,
    targetTables: r.targetTables, operation: r.statementType,
    classification: isInsert ? 'c-intentional-denial-probe' : 'b-behavior-inferential-proof',
    disposition: 'integrated-governed-behavior-evidence',
    justification: isInsert
      ? 'Exact bare-role runtime-lane write probe: the insert into public.users is the intentional RLS write-denial control whose 42501 outcome is the measured behavior; the probe runs on the verified runtimeLaneProbeDb lane with no actor GUCs.'
      : 'Exact bare-role runtime-lane read probe: the count/column observation is behavior-inferential RLS evidence (zero-row filtering or sanctioned management reference read) executed on the verified runtimeLaneProbeDb lane with no actor GUCs; it is not migration-owner oracle access.',
    dataClassification: isInsert ? 'intentional denial-probe outcome metadata' : 'nonsecret aggregate count / governed reference-read outcome'
  });
}

// C: scratch-runner dynamic SQL exceptions
for (const r of rows.filter((r) => r.file === SCRATCH && r.resolution === 'unresolved')) {
  const isMigrationBytes = r.partialText === "sqlBytes.toString('utf8')";
  entries.push({
    file: r.file, line: r.line, sqlSha256: r.sqlSha256, wrapper: r.effectiveWrapper,
    targetTables: r.targetTables, operation: r.statementType,
    classification: 'scan-control', disposition: 'registered-dynamic-sql-exception',
    justification: isMigrationBytes
      ? 'Whole-file 0230 migration execute is byte-hash bound: applyExternal0230 computes sha256 of the exact file bytes and refuses execution unless it equals RUNTIME_CONFORMANCE_0230_SHA256 before begin/query; a mutated or swapped file at the same path cannot execute under this exception.'
      : 'Scratch-database DDL identifier interpolation is bounded: database names are internally generated lpos_conformance_scratch_* identifiers sanitized to [a-z0-9_] and passed through quoteIdentifier; identifiers cannot be bind parameters and the static text contains no forced-RLS target table.',
    dataClassification: 'unresolved SQL; no exact-target table statically present'
  });
}

// D: arrangement DML registrations (spec-recommended, scan-024/025 precedent)
for (const r of rows.filter((r) => r.file === HARNESS && r.effectiveWrapper === 'migrationFixtureDb' && r.targetTables.length > 0 && r.statementType !== 'select')) {
  entries.push({
    file: r.file, line: r.line, sqlSha256: r.sqlSha256, wrapper: r.effectiveWrapper,
    targetTables: r.targetTables, operation: r.statementType,
    classification: 'scan-control', disposition: 'integrated-coordinator-arrangement-lane',
    justification: 'Exact arrangement DML is physically inside the AUTH-B fixture-lane migrationFixtureDb owner callback; registration prevents blanket arrangement drift.',
    dataClassification: 'fixture/bootstrap arrangement'
  });
}

console.log(`TOTAL NEW ENTRIES: ${entries.length}`);
let id = 81;
for (const en of entries) {
  const targetJson = JSON.stringify(en.targetTables);
  console.log(`  {`);
  console.log(`    id: "scan-${String(id).padStart(3, '0')}",`);
  console.log(`    file: "${en.file}",`);
  console.log(`    line: ${en.line},`);
  console.log(`    sqlSha256: "${en.sqlSha256}",`);
  console.log(`    wrapper: "${en.wrapper}",`);
  console.log(`    targetTables: ${targetJson},`);
  console.log(`    operation: "${en.operation}",`);
  console.log(`    classification: "${en.classification}",`);
  console.log(`    disposition: "${en.disposition}",`);
  console.log(`    owner: "AUTH-B fixture-lane remediation",`);
  console.log(`    justification: "${en.justification}",`);
  console.log(`    dataClassification: "${en.dataClassification}",`);
  console.log(`    removalCondition: "Remove when AUTH-B governed interfaces replace fixture/probe access or security revokes the registration.",`);
  console.log(`    approvalSource: "coordinator AUTH-B adjudication; LANE-10 spec accepted event-01a27496cae67b449fbb2b52abc48e42, LANE-11 implement directive",`);
  console.log(`    presence: "required",`);
  console.log(`  },`);
  id += 1;
}
void gateCScanRegistry;
