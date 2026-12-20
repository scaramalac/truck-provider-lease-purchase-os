#!/usr/bin/env node
// Verification harness for the swarm-bot rotation-automation patch.
// Machine-binds to the patched monitor bytes: extracts the rotation function
// cluster from the patched file by source markers, evaluates it in isolation,
// and runs positive / negative / boundary / round-trip controls.
// Usage: node test-rotation-automation.mjs <path-to-monitor-patched.mjs>
import { readFileSync } from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';

const patchedPath = process.argv[2];
if (!patchedPath) { console.error('usage: node test-rotation-automation.mjs <patched-monitor.mjs>'); process.exit(2); }
const src = readFileSync(patchedPath, 'utf8');

const results = [];
function check(name, pass, detail) {
  results.push({ name, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${detail ? ` — ${detail}` : ''}`);
}

// --- extraction controls: the functions must exist in the patched bytes exactly once each
for (const fn of ['warningLogSection', 'rotateWarningLogIfNeeded', 'rotationStampMinute', 'rotationIsoMinute']) {
  const occurrences = src.split(`function ${fn}(`).length - 1;
  check(`extract:${fn}-present-exactly-once`, occurrences === 1, `occurrences=${occurrences}`);
}
check('extract:gzip-import-present', src.includes("import { gzipSync } from 'node:zlib';"));
check('extract:threshold-constant-present', /ROTATION_THRESHOLD_BYTES\s*=\s*Number\(args\.get\('rotation-threshold-bytes'\) \?\? 400 \* 1024\)/.test(src));
check('extract:rotation-wired-into-publish', src.includes('rotateWarningLogIfNeeded(appendedLog, existingLog, report, transitions, ROTATION_THRESHOLD_BYTES)'));
check('extract:archive-added-to-outputs', src.includes('outputs.set(`${OUT_PREFIX}/${rotation.archive.name}`, rotation.archive.content)'));

// --- pull the function cluster out of the patched bytes and evaluate it
const start = src.indexOf('function warningLogSection');
const end = src.indexOf('\n}\n', src.indexOf('function rotateWarningLogIfNeeded')) + 3;
if (start < 0 || end < 3) { console.error('FATAL: could not extract function cluster'); process.exit(2); }
const cluster = src.slice(start, end);
// relAge is referenced by warningLogSection; supply the real one's shape for tests
const relAge = (ms) => `${Math.round((ms ?? 0) / 60000)}m`;
const evalFn = new Function('gzipSync', 'relAge', `${cluster}\nreturn { warningLogSection, appendWarningLog, rotateWarningLogIfNeeded, rotationStampMinute, rotationIsoMinute };`);
const impl = evalFn(gzipSync, relAge);

const report = { generatedAt: '2026-12-20T05:00:00.000Z' };
const transitions = [
  { lane: 'atlas', from: 'active', to: 'idle', severity: 'warning', ageMs: 20 * 60000, lastActivity: '2026-12-20T04:40:00.000Z', assignment: 'test-assignment' },
  { lane: 'pablo', from: 'idle', to: 'active', severity: 'info', ageMs: 5 * 60000, lastActivity: '2026-12-20T04:55:00.000Z', assignment: null }
];
const THRESHOLD = 400 * 1024;

// --- positive control: oversized log rotates; archive round-trips byte-exact; continuity preserved
const bigExisting = `# SWARM BOT early-warning transition log\n\n${'x'.repeat(THRESHOLD)}\n`;
const appendedBig = impl.appendWarningLog(bigExisting, report, transitions);
const rot = impl.rotateWarningLogIfNeeded(appendedBig, bigExisting, report, transitions, THRESHOLD);
check('positive:archive-emitted-when-over-threshold', rot.archive !== null);
if (rot.archive) {
  check('positive:archive-name-format', /^early-warnings-log-rotation-2026-12-20T0500Z\.md\.gz$/.test(rot.archive.name), rot.archive.name);
  const roundTrip = gunzipSync(rot.archive.content).toString('utf8');
  check('positive:archive-roundtrip-byte-exact', roundTrip === bigExisting, roundTrip === bigExisting ? 'gunzip(archive) === pre-rotation log exactly' : 'MISMATCH');
  check('positive:archive-is-valid-gzip-binary', Buffer.isBuffer(rot.archive.content) && rot.archive.content[0] === 0x1f && rot.archive.content[1] === 0x8b);
  check('positive:compressed-smaller-than-source', rot.archive.content.length < Buffer.byteLength(bigExisting, 'utf8'), `${rot.archive.content.length} vs ${Buffer.byteLength(bigExisting, 'utf8')}`);
}
check('positive:fresh-log-header-names-archive', rot.log.startsWith('# early-warnings log — rotated 2026-12-20T05:00Z; prior content in early-warnings-log-rotation-2026-12-20T0500Z.md.gz (gzip -d to read)'));
check('positive:fresh-log-carries-current-transitions', rot.log.includes('`atlas` entered idle') && rot.log.includes('`pablo` returned to active'));
check('positive:fresh-log-does-not-carry-archived-content', !rot.log.includes('x'.repeat(1000)));
check('positive:fresh-log-far-below-threshold', Buffer.byteLength(rot.log, 'utf8') < 4096, `${Buffer.byteLength(rot.log, 'utf8')} bytes`);

// --- negative control: below-threshold log passes through untouched, no archive
const smallExisting = '# SWARM BOT early-warning transition log\n';
const appendedSmall = impl.appendWarningLog(smallExisting, report, transitions);
const rotSmall = impl.rotateWarningLogIfNeeded(appendedSmall, smallExisting, report, transitions, THRESHOLD);
check('negative:no-archive-below-threshold', rotSmall.archive === null);
check('negative:log-byte-identical-below-threshold', rotSmall.log === appendedSmall);

// --- boundary controls: exactly-at-threshold does not rotate; one byte over does
const exactExisting = 'y'.repeat(THRESHOLD - 1) + '\n'; // byteLength exactly THRESHOLD when no transitions append? measure precisely:
const exactLen = Buffer.byteLength(exactExisting, 'utf8');
const rotExactNoTransitions = impl.rotateWarningLogIfNeeded(exactExisting, exactExisting, report, [], THRESHOLD);
check('boundary:at-threshold-no-rotation', exactLen === THRESHOLD ? rotExactNoTransitions.archive === null : 'SKIP-len', `exactLen=${exactLen}`);
const overExisting = exactExisting + 'z';
const rotOver = impl.rotateWarningLogIfNeeded(overExisting, overExisting, report, [], THRESHOLD);
check('boundary:one-byte-over-rotates', rotOver.archive !== null);

// --- no-transition rotation: oversized log with empty transitions still rotates, header-only fresh log
if (rotOver.archive) {
  check('boundary:no-transition-fresh-log-is-header-only', rotOver.log.split('\n').filter(Boolean).length === 1, JSON.stringify(rotOver.log.slice(0, 160)));
}

// --- regression control: appendWarningLog output identical to pre-patch behavior shape
const expectedTail = `## 2026-12-20T05:00:00.000Z`;
check('regression:append-section-format-preserved', appendedSmall.includes(expectedTail) && appendedSmall.endsWith('\n'));
check('regression:append-idempotent-no-transitions', impl.appendWarningLog(smallExisting, report, []) === smallExisting);

// --- continuity control: post-rotation fresh log can be appended to normally (next-cycle behavior)
const nextReport = { generatedAt: '2026-12-20T05:05:00.000Z' };
const cycled = impl.appendWarningLog(rot.log, nextReport, transitions);
check('continuity:post-rotation-log-appends-normally', cycled.includes('## 2026-12-20T05:05:00.000Z') && cycled.startsWith('# early-warnings log — rotated'));
const rotAgain = impl.rotateWarningLogIfNeeded(cycled, rot.log, nextReport, transitions, THRESHOLD);
check('continuity:no-cascade-rerotation', rotAgain.archive === null);

const fails = results.filter((r) => r.pass !== true).length;
console.log(`\n${results.length - fails}/${results.length} controls PASS`);
process.exit(fails ? 1 : 0);
