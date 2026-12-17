#!/usr/bin/env node
// assemble-freeze-package.mjs — freeze package builder: assembles the canon
// package layout (blueprint section 1) from driver run outputs, emitted
// per-script evidence files, artifact bytes, and execution member records.
//
// Layout produced:
//   <pkg>/provisioning-transcript.json   (from --members dir or generated stubs)
//   <pkg>/migration-db-rows.json
//   <pkg>/seed-summary.json
//   <pkg>/harness-provenance.json
//   <pkg>/environment-attestation.json
//   <pkg>/ci-gate-evidence.json
//   <pkg>/runs/<driver>/se-*.json        (per-script evidence outputs)
//   <pkg>/runs/<driver>/export-artifacts/<report>.<format>  (g12 export bytes)
//   <pkg>/runs/<driver>/artifacts/<shots> (hash-bound screenshot/probe artifacts)
//   <pkg>/scans/*.json                   (boundary scan reports)
//
// Doctrine: this tool copies bytes and computes nothing evidentiary itself —
// the assembler recomputes every hash from bytes on disk. At binding
// execution the member records MUST be the real execution transcripts; the
// --fixture-members mode exists only for machinery validation and writes
// honest FIXTURE labels into every member so a fixture package can never be
// mistaken for binding evidence.
//
// Usage:
//   node assemble-freeze-package.mjs --se-dir <emitted evidence dir> \
//     --output-root <uat-output root> --out <package dir> \
//     [--members <dir with real member jsons>] [--fixture-members]
// Synthetic development evidence tooling only — authorizes nothing.

import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

function sha256File(file) {
  return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');
}

function parseArgs(argv) {
  const args = {};
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i].startsWith('--')) { args[argv[i].slice(2).replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = argv[i + 1]; i += 1; }
  }
  return args;
}

function copyIn(root, rel, bytes) {
  const target = path.join(root, ...rel.split('/'));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, bytes);
  return target;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (!args.seDir || !args.out) {
    console.error('usage: --se-dir <dir> --output-root <dir> --out <pkg> [--members dir] [--fixture-members yes]');
    process.exit(2);
  }
  const pkg = path.resolve(args.out);
  fs.mkdirSync(pkg, { recursive: true });

  // ---- per-script evidence files -> runs/<driver>/ ----
  const seFiles = fs.readdirSync(args.seDir).filter((f) => /^se-.*\.json$/.test(f));
  let copied = 0;
  const driverDirs = new Set();
  for (const f of seFiles) {
    const parsed = JSON.parse(fs.readFileSync(path.join(args.seDir, f), 'utf8'));
    const driver = parsed.driver || 'unknown-driver';
    driverDirs.add(driver);
    copyIn(pkg, `runs/${driver}/${f}`, fs.readFileSync(path.join(args.seDir, f)));
    copied += 1;
  }

  // ---- artifact bytes referenced by evidenceFiles / g12 export artifacts ----
  // resolution order: exact path under output root, then basename search in the
  // run directory named by the artifact path prefix.
  const outputRoot = args.outputRoot ? path.resolve(args.outputRoot) : null;
  let artifactsCopied = 0;
  const missingArtifacts = [];
  if (outputRoot) {
    const exportShaByName = {};
    for (const f of seFiles) {
      const parsed0 = JSON.parse(fs.readFileSync(path.join(args.seDir, f), 'utf8'));
      const driver0 = parsed0.driver || 'unknown-driver';
      if (parsed0.g12Evidence && Array.isArray(parsed0.g12Evidence.combinations)) {
        for (const combo of parsed0.g12Evidence.combinations) {
          if (combo.responseSha256) exportShaByName[`${driver0}:${combo.report}.${combo.format}`] = combo.responseSha256;
        }
      }
    }
    for (const f of seFiles) {
      const parsed = JSON.parse(fs.readFileSync(path.join(args.seDir, f), 'utf8'));
      const driver = parsed.driver || 'unknown-driver';
      const refs = new Set();
      for (const ef of parsed.scriptEvidence?.evidenceFiles || []) refs.add(ef);
      // g12 export bytes: combos artifacts live at <runDir>/export-artifacts/*
      if (parsed.g12Evidence && Array.isArray(parsed.g12Evidence.combinations)) {
        for (const combo of parsed.g12Evidence.combinations) {
          if (combo.response && typeof combo.response.path === 'string') {
            const artifactName = `${combo.report}.${combo.format}`;
            refs.add(`export-artifacts/${artifactName}`);
          }
        }
      }
      for (const ref of refs) {
        // locate bytes: exact output-root-relative path first; otherwise search
        // run dirs for the basename. export artifacts are hash-verified against the
        // combo responseSha256 — rehearsal roots accumulate same-named artifacts
        // across runs and an unverified basename match binds wrong bytes.
        let source = null;
        const direct = path.join(outputRoot, ...ref.split('/'));
        if (fs.existsSync(direct)) {
          source = direct;
        } else {
          const base = ref.split('/').pop();
          const candidates = [];
          for (const runDir of fs.readdirSync(outputRoot)) {
            for (const candidate of [path.join(outputRoot, runDir, base), path.join(outputRoot, runDir, 'export-artifacts', base)]) {
              if (fs.existsSync(candidate)) candidates.push(candidate);
            }
          }
          const wantSha = exportShaByName[`${driver}:${base}`];
          if (wantSha) {
            source = candidates.find((cand) => sha256File(cand) === wantSha) || null;
          } else if (candidates.length > 0) {
            // newest-first ordering for unhashbound refs (freeze-time roots have exactly one)
            candidates.sort((a, b2) => fs.statSync(b2).mtimeMs - fs.statSync(a).mtimeMs);
            source = candidates[0];
          }
        }
        if (!source) { missingArtifacts.push(ref); continue; }
        const base = path.basename(source);
        const isExport = source.includes('export-artifacts');
        const rel = isExport ? `runs/${driver}/export-artifacts/${base}` : `runs/${driver}/artifacts/${base}`;
        copyIn(pkg, rel, fs.readFileSync(source));
        artifactsCopied += 1;
      }
    }
  }

  // ---- member records ----
  const memberNames = [
    'provisioning-transcript.json',
    'migration-db-rows.json',
    'seed-summary.json',
    'harness-provenance.json',
    'environment-attestation.json',
    'ci-gate-evidence.json'
  ];
  const members = {};
  for (const name of memberNames) {
    const supplied = args.members ? path.join(args.members, name) : null;
    if (supplied && fs.existsSync(supplied)) {
      fs.copyFileSync(supplied, path.join(pkg, name));
      members[name] = 'real-supplied';
    } else if (args.fixtureMembers) {
      // FIXTURE member: honest label, structurally shaped so the assembler can
      // parse — machinery validation only, never binding evidence.
      const fixture = fixtureMember(name);
      fs.writeFileSync(path.join(pkg, name), JSON.stringify(fixture, null, 1));
      members[name] = 'FIXTURE-nonbinding';
    } else {
      members[name] = 'MISSING';
    }
  }

  console.log(`package assembled at ${pkg}`);
  console.log(`script-evidence files: ${copied}; artifacts copied: ${artifactsCopied}; missing artifact refs: ${missingArtifacts.length}`);
  for (const [name, state] of Object.entries(members)) console.log(`  member ${name}: ${state}`);
  if (missingArtifacts.length > 0) {
    console.log('  missing artifacts (first 5): ' + missingArtifacts.slice(0, 5).join(', '));
  }
}

function fixtureMember(name) {
  const common = { fixtureNonBinding: true, label: 'FIXTURE member for machinery validation only — never binding evidence', generatedAt: new Date().toISOString() };
  switch (name) {
    case 'provisioning-transcript.json':
      return { ...common, dbName: 'FIXTURE_db', freshDisposable: true, priorLifecycle: 'fixture', migrationCommandFamily: 'fixture', seedCommandFamily: 'fixture', migrationStartedAt: common.generatedAt, migrationFinishedAt: common.generatedAt, seedFinishedAt: common.generatedAt, startedAt: common.generatedAt, canaries: {}, disposal: { quarantinedForReview: true, destroyedAt: null } };
    case 'migration-db-rows.json':
      return { ...common, manifest: {}, rows: [], comparison: {} };
    case 'seed-summary.json':
      return { ...common, requiredCounts: {}, counts: {} };
    case 'harness-provenance.json':
      return { ...common, checkout: { sha: '', cleanAtStart: false, shallowRepository: false }, files: {}, scans: {} };
    case 'environment-attestation.json':
      return { ...common, baseUrl: 'http://127.0.0.1:0/fixture', nodeVersion: process.version, platform: process.platform, buildId: null, serverStartedAt: common.generatedAt, readinessStatus: 0, controlledCredentialsPresent: {}, negativeStartupProbesPassed: false };
    case 'ci-gate-evidence.json':
      return { ...common, rcCommitSha: '', verdict: 'fail', mechanism: 'fixture-no-ci-binding', qualifyingRunIds: [], runEvidence: [], chainEvidenceComplete: false, chainTermination: { status: 'depth_exhausted_before_heavy_baseline' }, harnessProvenance: null };
    default:
      return common;
  }
}

main();
