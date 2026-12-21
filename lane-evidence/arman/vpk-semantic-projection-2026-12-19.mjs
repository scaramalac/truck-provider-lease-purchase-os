#!/usr/bin/env node
// Arman analysis utility: project raw VPK transport stdout/transcript files onto a
// canonical semantic comparison surface. This is an adjudication input, not a repair
// to the frozen probe pack and not a certification verdict.
import fs from 'node:fs';
import path from 'node:path';

const bundle = process.argv[2];
if (!bundle) {
  console.error('usage: node vpk-semantic-projection-2026-12-19.mjs <transport-bundle-dir>');
  process.exit(2);
}

const EMPTY_SHA256 = 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855';

function canonicalStdout(stdout) {
  const lines = [];
  for (const raw of stdout.split(/\r?\n/)) {
    const line = raw.trimEnd();
    if (!line.trim()) continue;
    if (/^(PASS|FAIL|INFO) /.test(line)) {
      // Stable semantic atom: assertion/control identifier and authored label. Dynamic
      // measurements, paths, pids, timestamps, hashes, and error tails are excluded,
      // while decisive nested control IDs and readiness status are retained explicitly.
      let atom = line.split(/ — | :: /)[0].trim().replace(/\s+/g, ' ');
      const nested = [...line.matchAll(/FAIL ([A-Z]+-C\d+)/g)].map((m) => `FAIL ${m[1]}`);
      if (nested.length) atom += ` [nested:${[...new Set(nested)].join(',')}]`;
      const readiness = line.match(/\breadiness (\d{3})\b/);
      if (readiness) atom += ` [readiness=${readiness[1]}]`;
      lines.push(atom);
    } else if (/^VPK-\d+: /.test(line)) {
      lines.push(line.trim().replace(/\s+/g, ' '));
    } else if (/^VPK-\d+ artifacts retained at /.test(line)) {
      lines.push(line.replace(/ at \S+/, ' at <EPHEMERAL_ARTIFACT_DIR>'));
    } else if (/^VPK-\d+ artifacts at /.test(line)) {
      lines.push(line.replace(/ at \S+/, ' at <PUBLISHED_ARTIFACT_DIR>'));
    } else if (/^[\{\}\[\],]*$/.test(line.trim()) || /^\s*"[^"]+"\s*:/.test(line)) {
      // Continuation lines from nested JSON already gated by the preceding PASS/FAIL
      // assertion; they are formatting detail rather than independent oracle atoms.
      continue;
    } else {
      // Host-dependent absolute paths inside unstructured lines are normalized to
      // stable atoms; semantic content (rc values, refusal basis, booleans) is retained.
      // v4.1-r1: the race-results rc array is spawn-order indexed — winner/loser spawn
      // assignment is arbitrary across transports, so the multiset is the semantic atom.
      const norm = line
        .replace(/\/home\/[^\s/]+\/[\w./-]*vpk[\w./-]*/g, '<HOST_VPK_PATH>')
        .replace(/\/tmp\/vpk[\w-]+[\w./-]*/g, '<EPHEMERAL_PATH>')
        .replace(/rc=\[([\d,]+)\]/g, (m, g) => `rc=[${g.split(',').map(Number).sort((a, b) => a - b).join(',')}]`);
      lines.push(`UNEXPECTED:${norm}`);
    }
  }
  return lines;
}

function parseTranscript(text) {
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const idx = line.indexOf(':');
    if (idx <= 0) continue;
    out[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
  }
  // v2 schema: tolerate both transcript dialects (hyphenated primary / underscored
  // corroborating machine-generated). Parenthetical transport notes after the env
  // tokens are stripped. VPK_ARTIFACT_DIR is transport plumbing, not a measurement
  // input — excluded from the shape atom and disclosed in analyst reports instead.
  const envLine = (out['env-contract'] || '').replace(/\(.*\)/g, ' ');
  const env = {};
  for (const token of envLine.split(/\s+/).filter(Boolean)) {
    const eq = token.indexOf('=');
    if (eq > 0) env[token.slice(0, eq)] = token.slice(eq + 1);
  }
  delete env.VPK_ARTIFACT_DIR;
  const envShape = {};
  for (const key of Object.keys(env).sort()) {
    if (key === 'VPK_PIN' || key === 'VPK_PORT') envShape[key] = env[key];
    else if (key === 'VPK_REPO') envShape[key] = '<ABSOLUTE_REPO_PATH>';
    else if (key.startsWith('VPK_')) envShape[key] = path.isAbsolute(env[key]) ? '<ABSOLUTE_EXECUTABLE_PATH>' : '<NONABSOLUTE_EXECUTABLE_PATH>';
  }
  const uname = out['transport-host-uname'] || out['uname'] || '';
  const exitRaw = out['exit-code'] != null ? out['exit-code'] : out['exit_code'];
  return {
    probeFileSha256: out['probe-sha256'] || out['probe_sha256'] || null,
    vpkRepoHead: out['vpk-repo-head'] || out['vpk-repo-head-measured'] || null,
    exitCode: exitRaw == null ? null : Number(exitRaw),
    // stderr emptiness is measured from the raw stderr FILE, not transcript claims —
    // direct evidence, dialect-independent. Injected by the caller.
    stderrEmpty: null,
    platformClass: `${uname.includes('Linux') ? 'Linux' : 'non-Linux'}/${uname.includes('x86_64') ? 'x86_64' : 'non-x86_64'}`,
    nodeMajor: (out['node-version'] || out['node'] || '').replace(/^v(\d+).*$/, '$1'),
    envShape
  };
}

const transcripts = fs.readdirSync(bundle).filter((f) => f.endsWith('.transcript.txt')).sort();
const projection = {
  schema: 'arman-vpk-semantic-projection/v3',
  sourceBundle: path.basename(bundle),
  generatedAt: new Date().toISOString(),
  comparisonPolicy: {
    exact: ['probeFileSha256', 'vpkRepoHead', 'exitCode', 'stderrEmpty', 'platformClass', 'nodeMajor', 'envShape', 'stdoutProjection', 'vpk20Atoms', 'vpk19Atoms', 'vpk21Atoms.provenance'],
    excludedBecauseHostOrTimeDependent: ['wall-clock-ms', 'start-utc', 'end-utc', 'host-dependent executable sha256 values', 'pids', 'ephemeral paths', 'server start timestamps', 'readiness measurement timestamps'],
    note: 'Assertion labels are compared exactly through stable prefixes. Dynamic measurement tails remain analyst evidence but are not cross-transport equality atoms.'
  },
  probes: {}
};

for (const transcriptFile of transcripts) {
  const probe = transcriptFile.replace(/\.transcript\.txt$/, '');
  const stdoutFile = `${probe}.stdout.txt`;
  const transcript = fs.readFileSync(path.join(bundle, transcriptFile), 'utf8');
  const stdout = fs.existsSync(path.join(bundle, stdoutFile)) ? fs.readFileSync(path.join(bundle, stdoutFile), 'utf8') : '';
  const stderrFile = `${probe}.stderr.txt`;
  const stderr = fs.existsSync(path.join(bundle, stderrFile)) ? fs.readFileSync(path.join(bundle, stderrFile), 'utf8') : '';
  const base = {
    ...parseTranscript(transcript),
    stderrEmpty: stderr.trim() === '',
    stdoutProjection: canonicalStdout(stdout)
  };
  // v4.1 first-class atoms (pre-registered in arman v41r1 verification): extracted as
  // dedicated comparison fields rather than relying on line-level projection alone.
  const layerM = stdout.match(/refusal-layer atom: loserLayer=(\w+) overlap=(\w+)/);
  const raceM = stdout.match(/raceWindowEntered=(\w+)/);
  if (layerM || raceM) {
    base.vpk20Atoms = {
      loserLayer: layerM ? layerM[1] : null,
      overlap: layerM ? layerM[2] : null,
      raceWindowEntered: raceM ? raceM[1] : null
    };
  }
  const harvestM = stdout.match(/harvest classes: serverLogs=(\d+) launcherAttestations=(\d+) emittedJson=(\d+)/);
  if (harvestM) {
    base.vpk19Atoms = { serverLogs: Number(harvestM[1]), launcherAttestations: Number(harvestM[2]), emittedJson: Number(harvestM[3]) };
  }
  const provM = stdout.match(/set-env provenance: (\{.*\})/);
  if (provM) {
    try { base.vpk21Atoms = { provenance: JSON.parse(provM[1]) }; } catch { base.vpk21Atoms = { provenanceUnparseable: true }; }
  }
  projection.probes[probe] = base;
}

console.log(JSON.stringify(projection, null, 2));
