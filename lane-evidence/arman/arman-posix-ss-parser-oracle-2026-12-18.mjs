#!/usr/bin/env node
// Oracle for the posix exact-tuple socket-owner semantics Arman requires before a
// Linux binding verification cycle. This validates the oracle itself against ss-shaped
// fixtures; it is not a live Linux socket measurement and does not certify emitter code.
import assert from 'node:assert/strict';

function normalizeHostToken(raw) {
  let host = String(raw || '').trim().toLowerCase();
  if (host.startsWith('[') && host.includes(']')) host = host.slice(1, host.indexOf(']'));
  const pct = host.indexOf('%');
  if (pct !== -1) host = host.slice(0, pct);
  return host;
}

function splitLocalAddressPort(token) {
  const idx = token.lastIndexOf(':');
  if (idx === -1) return null;
  const port = Number(token.slice(idx + 1));
  if (!Number.isInteger(port) || port <= 0 || port > 65535) return null;
  return { host: normalizeHostToken(token.slice(0, idx)), port };
}

function parseSsRows(stdout) {
  const rows = [];
  for (const line of String(stdout || '').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || /^Netid\s+State\b/.test(trimmed) || /^State\s+Recv-Q\b/.test(trimmed)) continue;
    const tokens = trimmed.split(/\s+/);
    const stateIndex = tokens.findIndex((t) => t === 'LISTEN');
    if (stateIndex === -1 || tokens.length < stateIndex + 5) continue;
    const local = splitLocalAddressPort(tokens[stateIndex + 3]);
    if (!local) continue;
    const pids = [...trimmed.matchAll(/pid=(\d+)/g)].map((m) => Number(m[1]));
    rows.push({ ...local, pids: [...new Set(pids)], line: trimmed });
  }
  return rows;
}

function exactSocketOwner(stdout, expectedHost, expectedPort) {
  const host = normalizeHostToken(expectedHost);
  const rows = parseSsRows(stdout);
  const matches = rows.filter((r) => r.host === host && r.port === expectedPort);
  if (matches.length === 0) return { status: 'no-exact-listener', pid: null, rows };
  const pidSet = new Set();
  let rowsMissingPid = 0;
  for (const row of matches) {
    if (row.pids.length === 0) rowsMissingPid += 1;
    for (const pid of row.pids) pidSet.add(pid);
  }
  if (rowsMissingPid > 0) return { status: 'pid-unreadable', pid: null, rows, matches };
  if (pidSet.size !== 1) return { status: 'ambiguous-multiple-pids', pid: null, rows, matches, pids: [...pidSet].sort((a, b) => a - b) };
  return { status: 'exact-single-owner', pid: [...pidSet][0], rows, matches };
}

const fixtures = [];
function fixture(name, host, port, stdout, expected) {
  fixtures.push({ name, host, port, stdout, expected });
}

fixture('ipv4 exact single owner', '127.0.0.1', 4458,
`State  Recv-Q Send-Q Local Address:Port Peer Address:Port Process
LISTEN 0      511    127.0.0.1:4458      0.0.0.0:*    users:(("node",pid=1234,fd=20))`,
{ status: 'exact-single-owner', pid: 1234 });

fixture('same port on non-recorded loopback alias does not match', '127.0.0.1', 4458,
`LISTEN 0      511    127.0.0.2:4458      0.0.0.0:*    users:(("node",pid=2222,fd=20))`,
{ status: 'no-exact-listener', pid: null });

fixture('ipv4 wildcard does not satisfy exact loopback tuple', '127.0.0.1', 4458,
`LISTEN 0      511      0.0.0.0:4458      0.0.0.0:*    users:(("node",pid=2222,fd=20))`,
{ status: 'no-exact-listener', pid: null });

fixture('star wildcard does not satisfy exact loopback tuple', '127.0.0.1', 4458,
`LISTEN 0      511           *:4458           *:*    users:(("node",pid=2222,fd=20))`,
{ status: 'no-exact-listener', pid: null });

fixture('ipv6 bracketed loopback exact single owner', '[::1]', 4458,
`LISTEN 0      511       [::1]:4458         [::]:*    users:(("node",pid=1234,fd=20))`,
{ status: 'exact-single-owner', pid: 1234 });

fixture('ipv6 unbracketed loopback exact single owner', '[::1]', 4458,
`LISTEN 0      511        ::1:4458           :::*    users:(("node",pid=1234,fd=20))`,
{ status: 'exact-single-owner', pid: 1234 });

fixture('ipv6 wildcard does not satisfy exact loopback tuple', '[::1]', 4458,
`LISTEN 0      511        [::]:4458         [::]:*    users:(("node",pid=2222,fd=20))`,
{ status: 'no-exact-listener', pid: null });

fixture('cross-family same-port row ignored', '127.0.0.1', 4458,
`LISTEN 0      511       [::1]:4458         [::]:*    users:(("node",pid=2222,fd=20))`,
{ status: 'no-exact-listener', pid: null });

fixture('two exact rows same pid collapse to one owner', '127.0.0.1', 4458,
`LISTEN 0      511    127.0.0.1:4458      0.0.0.0:*    users:(("node",pid=1234,fd=20))
LISTEN 0      511    127.0.0.1:4458      0.0.0.0:*    users:(("node",pid=1234,fd=21))`,
{ status: 'exact-single-owner', pid: 1234 });

fixture('shared socket across distinct pids is ambiguous and refuses', '127.0.0.1', 4458,
`LISTEN 0      511    127.0.0.1:4458      0.0.0.0:*    users:(("node",pid=1234,fd=20),("node",pid=1235,fd=20))`,
{ status: 'ambiguous-multiple-pids', pid: null });

fixture('two distinct exact-row owners are ambiguous and refuse', '127.0.0.1', 4458,
`LISTEN 0      511    127.0.0.1:4458      0.0.0.0:*    users:(("node",pid=1234,fd=20))
LISTEN 0      511    127.0.0.1:4458      0.0.0.0:*    users:(("node",pid=1235,fd=20))`,
{ status: 'ambiguous-multiple-pids', pid: null });

fixture('exact listener without visible pid refuses pid-unreadable', '127.0.0.1', 4458,
`LISTEN 0      511    127.0.0.1:4458      0.0.0.0:*`,
{ status: 'pid-unreadable', pid: null });

fixture('netid-prefixed rows parse local address correctly', '127.0.0.1', 4458,
`tcp   LISTEN 0      511    127.0.0.1:4458      0.0.0.0:*    users:(("node",pid=1234,fd=20))`,
{ status: 'exact-single-owner', pid: 1234 });

let passed = 0;
const results = [];
for (const f of fixtures) {
  const actual = exactSocketOwner(f.stdout, f.host, f.port);
  try {
    assert.equal(actual.status, f.expected.status, `${f.name}: status`);
    assert.equal(actual.pid, f.expected.pid, `${f.name}: pid`);
    passed += 1;
    results.push({ name: f.name, result: 'PASS', status: actual.status, pid: actual.pid });
  } catch (error) {
    results.push({ name: f.name, result: 'FAIL', actual: { status: actual.status, pid: actual.pid }, expected: f.expected, error: error.message });
  }
}
const output = { artifactType: 'arman-posix-ss-parser-oracle-result', generatedAt: new Date().toISOString(), total: fixtures.length, passed, failed: fixtures.length - passed, results };
console.log(JSON.stringify(output, null, 1));
if (passed !== fixtures.length) process.exit(1);
