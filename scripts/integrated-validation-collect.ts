// Integrated exact-commit validation — collector CLI.
//
// Executes the canonical probe inventory at the exact externally designated
// candidate and emits the pack artifact plus hash-bound probe artifacts.
// Refuses emission (non-zero exit) unless the checkout IS the designated
// candidate with a clean worktree and the authority designation artifact
// agrees. Probes without executors emit explicit inconclusive — unexecuted
// evidence is non-evidence and certification fails closed downstream.
//
// Usage:
//   tsx scripts/integrated-validation-collect.ts \
//     --candidate-sha <40hex> \
//     --authority-designation <path> \
//     --matrix <path> \
//     --output-dir <path> \
//     [--dispositions <path>] [--surface host|cloud] [--probes id1,id2]
//
// Exit codes: 0 pack emitted; 2 binding refusal; 1 usage/io error.
// Synthetic certification machinery only; no production authorization.

import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import {
  verifyCollectorBinding,
  reconcileRegistryMatrix,
  executeProbeInventory,
  assemblePack,
  sha256Hex,
  COLLECTOR_VERSION,
  type CollectorGitEvidence
} from '../lib/integrated-validation-collector';
import { createHostSurfaceExecutors, type ExecutorGitRunner } from '../lib/integrated-validation-executors';

function parseArgs(argv: string[]): Record<string, string> {
  const args: Record<string, string> = {};
  for (let index = 0; index < argv.length; index += 1) {
    const token = argv[index];
    if (token !== undefined && token.startsWith('--')) {
      args[token.slice(2)] = argv[index + 1] ?? '';
      index += 1;
    }
  }
  return args;
}

function git(args: string[]): string {
  // stderr captured/ignored so non-fatal probe noise (e.g. detached HEAD
  // symbolic-ref failure) never masquerades as a fatal certification log line.
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim();
}

function collectGitEvidence(): CollectorGitEvidence {
  const headSha = git(['rev-parse', 'HEAD']);
  const headTreeHash = git(['rev-parse', 'HEAD^{tree}']);
  let refIdentity = 'detached HEAD';
  try {
    refIdentity = git(['symbolic-ref', '--short', 'HEAD']);
  } catch {
    // detached at exact candidate — lawful for certification execution
  }
  const worktreeDirty = git(['status', '--porcelain']).length > 0;
  const shallowHistory = git(['rev-parse', '--is-shallow-repository']) === 'true';
  let fetchProvenance = 'unrecorded';
  try {
    fetchProvenance = `origin tip at collection time: ${git(['rev-parse', 'origin/HEAD'])}`;
  } catch {
    fetchProvenance = 'origin/HEAD unresolvable';
  }
  const evidence: CollectorGitEvidence = {
    headSha,
    headTreeHash,
    refIdentity,
    worktreeDirty,
    shallowHistory,
    fetchProvenance
  };
  const parents = git(['rev-list', '--parents', '-n', '1', 'HEAD']).split(' ').slice(1);
  if (parents.length > 1) {
    evidence.mergeParentAncestryAttestation = `merge commit with parents: ${parents.join(', ')}`;
  }
  return evidence;
}

function loadHashBoundInput(inputPath: string): { path: string; sha256: string; byteLength: number; raw: unknown; bytes: Buffer } {
  const bytes = fs.readFileSync(inputPath);
  return {
    path: inputPath,
    sha256: sha256Hex(bytes),
    byteLength: bytes.byteLength,
    raw: JSON.parse(bytes.toString('utf8')),
    bytes
  };
}

async function main(): Promise<number> {
  const args = parseArgs(process.argv.slice(2));
  const candidateSha = args['candidate-sha'];
  const authorityPath = args['authority-designation'];
  const matrixPath = args.matrix;
  const outputDir = args['output-dir'];
  const surface = (args.surface === 'cloud' ? 'cloud' : 'host') as 'host' | 'cloud';
  const startedAt = new Date().toISOString();

  const expectedAuthoritySha256 = args['expected-authority-sha256'];
  const expectedMatrixSha256 = args['expected-matrix-sha256'];
  if (!candidateSha || !authorityPath || !matrixPath || !outputDir || !expectedAuthoritySha256 || !expectedMatrixSha256) {
    console.error(
      'usage: --candidate-sha --authority-designation --matrix --output-dir --expected-authority-sha256 --expected-matrix-sha256 are required'
    );
    return 1;
  }

  const authorityLoaded = loadHashBoundInput(authorityPath);
  const authorityRaw = authorityLoaded.raw as { designatedSha?: unknown; authority?: unknown };
  const authority = {
    ...authorityLoaded,
    designatedSha: typeof authorityRaw.designatedSha === 'string' ? authorityRaw.designatedSha : null,
    authority: typeof authorityRaw.authority === 'string' ? authorityRaw.authority : null
  };

  const matrixLoaded = loadHashBoundInput(matrixPath);
  const matrixRawObj = matrixLoaded.raw as { probes?: unknown[] };
  const matrix = {
    ...matrixLoaded,
    probeCount: Array.isArray(matrixRawObj.probes) ? matrixRawObj.probes.length : null
  };


  // Fail-closed drift reconciliation against the hash-bound matrix input —
  // no skip-if-missing, no manual-only enforcement.
  const driftFindings = reconcileRegistryMatrix(matrixLoaded.raw);
  if (driftFindings.length > 0) {
    console.error(JSON.stringify({ refusal: 'registry-matrix-drift', findings: driftFindings }, null, 2));
    return 2;
  }

  let gitEvidence: CollectorGitEvidence;
  try {
    gitEvidence = collectGitEvidence();
  } catch (error) {
    console.error(`git evidence collection failed: ${error instanceof Error ? error.message : 'unknown'}`);
    return 1;
  }

  const binding = verifyCollectorBinding({
    expectedCandidateSha: candidateSha,
    gitEvidence,
    authority,
    matrix,
    expectedAuthoritySha256,
    expectedMatrixSha256
  });
  if (!binding.ok) {
    console.error(JSON.stringify({ refusal: 'exact-commit-binding-failed', failures: binding.failures }, null, 2));
    return 2;
  }

  const candidateTreeHash = gitEvidence.headTreeHash;
  let dispositions: unknown[] = [];
  if (args.dispositions) {
    const loaded = loadHashBoundInput(args.dispositions);
    dispositions = Array.isArray(loaded.raw) ? loaded.raw : (loaded.raw as { dispositions?: unknown[] }).dispositions ?? [];
  }

  const context = {
    candidateSha,
    candidateTreeHash,
    executionSurface: surface,
    startedAt
  };
  // Certification mode refuses subset execution — incomplete inventory is
  // non-evidence. Subset execution exists only for machinery development and
  // requires the explicit development-mode flag.
  if (args.probes && args['development-mode'] !== 'true') {
    console.error('refusal: --probes subset execution requires --development-mode true; certification mode requires the full canonical inventory');
    return 2;
  }
  const probeSubset = args.probes ? args.probes.split(',').map((entry) => entry.trim()) : undefined;
  // Host-surface executors wired to the real checkout; DB-backed cross-domain
  // probes have no host executor and emit honest inconclusive (cloud surface).
  const gitRunner: ExecutorGitRunner = {
    lsTreePaths: () => git(['ls-tree', '-r', '--name-only', 'HEAD']).split('\n').filter((entry) => entry.length > 0),
    revParseHead: () => git(['rev-parse', 'HEAD']),
    revParseTreeHash: () => git(['rev-parse', 'HEAD^{tree}']),
    statusPorcelainEmpty: () => git(['status', '--porcelain']).length === 0
  };
  const executors = createHostSurfaceExecutors(gitRunner);
  const { results, artifactFiles } = await executeProbeInventory({
    context,
    executors,
    ...(probeSubset ? { probeSubset } : {})
  });

  // IVC-R4: output contamination boundary — emission must not dirty the
  // attested-clean checkout. Output inside the repository is refused unless
  // every emitted path is git-ignored (controlled artifact area).
  const repoRoot = git(['rev-parse', '--show-toplevel']);
  const resolvedOutput = path.resolve(outputDir);
  const insideRepo = resolvedOutput === repoRoot || resolvedOutput.startsWith(repoRoot + path.sep);
  if (insideRepo) {
    const probeFile = path.join(resolvedOutput, 'artifacts', '_boundary-probe');
    const relProbe = path.relative(repoRoot, probeFile).split(path.sep).join('/');
    let ignored = false;
    try {
      execFileSync('git', ['check-ignore', relProbe], { encoding: 'utf8' });
      ignored = true;
    } catch {
      ignored = false;
    }
    if (!ignored) {
      console.error(`refusal: output-dir ${resolvedOutput} is inside the checkout and not git-ignored — emission would contaminate the attested-clean worktree`);
      return 2;
    }
  }

  // Atomic staged emission (residual closure): zero bytes are written before
  // binding/boundary acceptance; a pre-existing nonempty output directory is
  // refused so evidence can never merge or overwrite; all bytes are staged in
  // a sibling staging directory and renamed into place exactly once. Any
  // failure before the rename leaves no output evidence behind.
  if (fs.existsSync(resolvedOutput) && fs.readdirSync(resolvedOutput).length > 0) {
    console.error(`refusal: output-dir ${resolvedOutput} already exists and is nonempty — evidence merging/overwrite prohibited`);
    return 2;
  }
  // IVC-R7: run-unique, guaranteed-empty staging — mkdtemp fails rather than
  // colliding with preexisting debris or reused-PID residue.
  const stagingParent = path.dirname(resolvedOutput);
  fs.mkdirSync(stagingParent, { recursive: true });
  const stagingDir = fs.mkdtempSync(path.join(stagingParent, `.ivc-staging-${process.pid}-`));
  // IVC-R10: cleanup is exception-safe across EVERY pre-commit failure path.
  // All operations after staging creation and before the commit rename run
  // inside one try/finally — a throw in assemblePack, pack serialization, the
  // pre-commit git status call, or any write still removes staging debris.
  let emissionCommitted = false;
  // Pluto final-hardening amendment: cleanup failure is never silent. It is
  // captured and surfaced explicitly as non-certifying-debris operator
  // evidence — the run already fails closed, but operators must not rely on
  // manual inspection to discover stranded staging debris.
  let cleanupFailureEvidence: string | null = null;
  const cleanupStaging = () => {
    if (emissionCommitted) return;
    try {
      fs.rmSync(stagingDir, { recursive: true, force: true });
    } catch (error) {
      cleanupFailureEvidence = `staging cleanup FAILED — debris at ${stagingDir} is INVALID non-certifying, must never be consumed as evidence, and requires manual removal: ${
        error instanceof Error ? error.message : 'unknown'
      }`;
    }
  };
  let pack: ReturnType<typeof assemblePack>;
  const packRelPath = 'integrated-validation-pack.json';
  try {
    // IVC-R2 closure shape: authority/matrix input bytes are copied INTO the
    // artifact bundle so provenance paths are bundle-contained and the
    // independent validator recomputes them uniformly with probe artifacts.
    const authorityBundlePath = 'artifacts/_inputs/authority-designation.json';
    const matrixBundlePath = 'artifacts/_inputs/matrix.json';
    fs.mkdirSync(path.join(stagingDir, 'artifacts', '_inputs'), { recursive: true });
    // IVC-R6: copy the exact byte buffers already trust-verified at load time —
    // re-reading the mutable source paths here would be a TOCTOU input race.
    fs.writeFileSync(path.join(stagingDir, authorityBundlePath), authorityLoaded.bytes);
    fs.writeFileSync(path.join(stagingDir, matrixBundlePath), matrixLoaded.bytes);
    authority.path = authorityBundlePath;
    matrix.path = matrixBundlePath;

    // Duplicate artifact targets must never silently overwrite — the library
    // enforces batch-wide uniqueness before emission (IVC-R9); this write-loop
    // guard is defense-in-depth failing the run rather than destroying bytes.
    const writtenPaths = new Set<string>();
    for (const artifact of artifactFiles) {
      if (writtenPaths.has(artifact.path)) {
        throw new Error(`duplicate artifact target in write loop: ${artifact.path}`);
      }
      writtenPaths.add(artifact.path);
      const target = path.join(stagingDir, artifact.path);
      fs.mkdirSync(path.dirname(target), { recursive: true });
      fs.writeFileSync(target, artifact.bytes);
    }

    pack = assemblePack({
      candidateSha,
      candidateTreeHash,
      probeResults: results,
      gitEvidence,
      authority,
      matrix,
      executionSurface: surface,
      commandInventory: [`tsx scripts/integrated-validation-collect.ts ${process.argv.slice(2).join(' ')}`],
      startedAt,
      machineryDefectDispositions: dispositions,
      environmentFingerprint: `${process.platform}-${process.arch}-node${process.version}-surface:${surface}`
    });
    fs.writeFileSync(path.join(stagingDir, packRelPath), JSON.stringify(pack, null, 2));

    // Pre-commit cleanliness verification on the staging state, then exactly
    // one rename commits the bundle. Post-rename verification is recorded in
    // the emission evidence.
    const preCommitDirty = git(['status', '--porcelain']).length > 0;
    if (preCommitDirty) {
      console.error('refusal: worktree contaminated before emission commit — output boundary violated');
      return 2;
    }
    if (fs.existsSync(resolvedOutput)) {
      fs.rmdirSync(resolvedOutput);
    }
    fs.renameSync(stagingDir, resolvedOutput);
    emissionCommitted = true;
  } catch (error) {
    console.error(`emission failed: ${error instanceof Error ? error.message : 'unknown'}`);
    return 1;
  } finally {
    cleanupStaging();
    if (cleanupFailureEvidence) {
      console.error(cleanupFailureEvidence);
    }
  }
  const packPath = path.join(resolvedOutput, packRelPath);
  const postEmissionDirty = git(['status', '--porcelain']).length > 0;
  if (postEmissionDirty) {
    // IVC-R8: post-rename contamination should be impossible after boundary
    // checks. If it occurs, the emitted bundle is invalid non-certifying
    // debris and is quarantined aside — it must never be consumed as evidence.
    try {
      // IVC-R11: quarantine identity is run-unique and unpredictable — a
      // PID-derived path can collide across runs or be pre-created by an
      // attacker anticipating the quarantine target.
      const quarantine = `${resolvedOutput}.invalid-noncertifying-debris-${randomUUID()}`;
      fs.renameSync(resolvedOutput, quarantine);
      console.error(
        `refusal: worktree contaminated after emission — bundle quarantined as invalid non-certifying debris at ${quarantine}`
      );
    } catch {
      console.error('refusal: worktree contaminated after emission — quarantine failed, bundle at output-dir is INVALID non-certifying debris');
    }
    return 2;
  }
  const emission = {
    schema: 'integrated-validation-emission/v1',
    collectorVersion: COLLECTOR_VERSION,
    postEmissionWorktreeClean: true,
    packPath,
    packSha256: sha256Hex(fs.readFileSync(packPath)),
    probeCount: results.length,
    inconclusiveCount: results.filter((result) => result.status === 'inconclusive').length,
    passCount: results.filter((result) => result.status === 'pass').length,
    failCount: results.filter((result) => result.status === 'fail').length,
    emittedAt: new Date().toISOString()
  };
  console.log(JSON.stringify(emission, null, 2));
  return 0;
}

main()
  .then((code) => process.exit(code))
  .catch((error) => {
    console.error(`collector error: ${error instanceof Error ? error.message : 'unknown'}`);
    process.exit(1);
  });
