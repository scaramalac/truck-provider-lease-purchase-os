#!/usr/bin/env node
// Oracle for Linux /proc creation-time measurement. Fixture-validated semantics only;
// not a live Linux measurement and not a certification of emitter repair bytes.
import assert from 'node:assert/strict';

function parseProcPidStat(raw) {
  const text = String(raw || '').trim();
  const open = text.indexOf('(');
  const close = text.lastIndexOf(')');
  if (open === -1 || close === -1 || close < open) return { error: 'comm delimiters malformed' };
  const pid = Number(text.slice(0, open).trim());
  if (!Number.isInteger(pid) || pid <= 0) return { error: 'pid malformed' };
  const comm = text.slice(open + 1, close);
  const fields = text.slice(close + 1).trim().split(/\s+/);
  if (fields.length < 20) return { error: 'insufficient post-comm fields' };
  // fields[0] is proc field 3 (state); starttime is proc field 22 => index 19.
  const startTicks = Number(fields[19]);
  if (!Number.isSafeInteger(startTicks) || startTicks < 0) return { error: 'starttime malformed' };
  return { pid, comm, startTicks, state: fields[0] };
}

function parseBtime(procStatRaw) {
  const line = String(procStatRaw || '').split(/\r?\n/).find((l) => l.startsWith('btime '));
  if (!line) return { error: 'btime missing' };
  const btime = Number(line.trim().split(/\s+/)[1]);
  if (!Number.isSafeInteger(btime) || btime <= 0) return { error: 'btime malformed' };
  return { btime };
}

function creationEpochMs(pidStatRaw, procStatRaw, clockTicksPerSecond) {
  if (!Number.isSafeInteger(clockTicksPerSecond) || clockTicksPerSecond <= 0 || clockTicksPerSecond > 10000) return { error: 'clock ticks per second malformed' };
  const stat = parseProcPidStat(pidStatRaw);
  if (stat.error) return stat;
  const boot = parseBtime(procStatRaw);
  if (boot.error) return boot;
  const epochMs = (boot.btime + stat.startTicks / clockTicksPerSecond) * 1000;
  if (!Number.isFinite(epochMs) || epochMs <= 0) return { error: 'creation epoch incoherent' };
  return { ...stat, ...boot, clockTicksPerSecond, creationEpochMs: epochMs };
}

function statLine(pid, comm, startTicks) {
  // post-comm fields 3..22 inclusive, with starttime placed at field 22.
  const fields = ['S', '1', '1', '1', '0', '-1', '4194304', '100', '0', '0', '0', '10', '0', '0', '0', '20', '0', '1', '0', String(startTicks)];
  return `${pid} (${comm}) ${fields.join(' ')} 123456 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0`;
}
const procStat = 'cpu  1 2 3\nbtime 1760000000\nprocesses 10\n';
const cases = [];
function test(name, raw, expected) { cases.push({ name, raw, expected }); }

test('simple comm parses starttime at proc field 22', statLine(1234, 'node', 5000), { error: undefined, startTicks: 5000, pid: 1234 });
test('comm containing spaces parses by final close parenthesis', statLine(1234, 'next server worker', 6000), { error: undefined, startTicks: 6000, comm: 'next server worker' });
test('comm containing parentheses parses by final close parenthesis', statLine(1234, 'weird)(name', 7000), { error: undefined, startTicks: 7000, comm: 'weird)(name' });
test('insufficient fields refuse', '1234 (node) S 1 2 3', { error: 'insufficient post-comm fields' });
test('nonnumeric starttime refuses', statLine(1234, 'node', 'not-a-number'), { error: 'starttime malformed' });

let passed = 0;
const results = [];
for (const c of cases) {
  const actual = parseProcPidStat(c.raw);
  try {
    if (c.expected.error) assert.equal(actual.error, c.expected.error);
    else {
      assert.equal(actual.error, undefined);
      if (c.expected.startTicks !== undefined) assert.equal(actual.startTicks, c.expected.startTicks);
      if (c.expected.pid !== undefined) assert.equal(actual.pid, c.expected.pid);
      if (c.expected.comm !== undefined) assert.equal(actual.comm, c.expected.comm);
    }
    passed += 1;
    results.push({ name: c.name, result: 'PASS' });
  } catch (error) {
    results.push({ name: c.name, result: 'FAIL', actual, expected: c.expected, error: error.message });
  }
}

const conversion = creationEpochMs(statLine(1234, 'node', 5000), procStat, 100);
const conversionResult = {
  expectedEpochMs: (1760000000 + 50) * 1000,
  actualEpochMs: conversion.creationEpochMs,
  exactMatch: conversion.creationEpochMs === (1760000000 + 50) * 1000
};
if (!conversionResult.exactMatch) {
  results.push({ name: 'btime plus ticks conversion', result: 'FAIL', conversionResult });
} else {
  passed += 1;
  results.push({ name: 'btime plus ticks conversion', result: 'PASS', conversionResult });
}
const total = cases.length + 1;
const output = { artifactType: 'arman-posix-proc-time-oracle-result', generatedAt: new Date().toISOString(), total, passed, failed: total - passed, results };
console.log(JSON.stringify(output, null, 1));
if (passed !== total) process.exit(1);
