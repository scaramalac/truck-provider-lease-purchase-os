// lane-log-growth-scan — the R-3 monitor-gap closure. The 500KB
// evidence-artifact gate is the hard ceiling; this scan is the early-warning
// floor. Three append-only lane artifacts crossed ceilings within 24h
// (swarm-bot early-warnings-log.md 2026-12-29; qa-engineer heartbeats.md and
// arman heartbeats.md 2026-12-30 — arman's crossing was silent inside the qa
// incident response) and in every case the 400KB crossing fired nothing: the
// monitor-of-the-control gap ci-doctor registered in canon. Failing loudly
// while an actively growing artifact is in the warning band buys the owning
// lane most of the remaining growth budget to rotate before the hard gate.
//
// Doctrine:
// - hermetic by construction per CTO SH-2: enumeration/sizes/content come
//   from git objects at --ref and its first-parent window ancestor, never the
//   working tree or index
// - GROWTH semantics, not size semantics: an artifact fires only when it is
//   over its applicable warning floor AND strictly larger than its size at
//   the window ancestor. Static evidence objects — one-shot measurements,
//   content-addressed captures — are under the ceiling but not approaching
//   it, and a scan that reds permanently on immutable artifacts trains the
//   fleet to ignore red (the exact failure this scan exists to close).
//   Newly created artifacts do not count as growth: creation is not
//   approach. Rotated artifacts shrink and go silent immediately.
// - warning floors are proportional to the applicable hard ceiling: raw
//   evidence warns at 400KB of the 500KB ceiling; instrument sources warn at
//   3.2MB of the 4MB backstop — 80% in both cases, so every artifact class
//   gets the same fraction of its growth budget as warning time
// - same scoping as the hard scan: scanned evidence prefixes, content-class
//   classification, exact-hash grandfathering (frozen pre-policy objects
//   cannot grow by construction and never fire)
// - requires history depth beyond the window: CI checkout carries
//   fetch-depth 60 for this reason. An unresolvable window ancestor fails
//   loud rather than degrading to vacuous green.

import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { readGitBlob, readGitTreeListing } from './git-tree-inputs.js';
import {
  classifyEvidenceArtifactContent,
  grandfatheredArtifacts,
  instrumentSourceSizeLimitBytes,
  isInstrumentSourceArtifact,
  isScannedEvidenceArtifact,
  type EvidenceArtifactEntry
} from './evidence-artifact-size-scan.js';

export const laneLogGrowthWarningBytes = 400_000;
export const instrumentSourceGrowthWarningBytes = Math.floor(instrumentSourceSizeLimitBytes * 0.8);
export const defaultGrowthWindowCommits = 30;

const scannedEvidencePrefixes = ['lane-evidence/', 'docs/evidence/'];
const maxEvidenceObjectBytes = 128 * 1024 * 1024;

export interface LaneLogGrowthCandidate extends EvidenceArtifactEntry {
  priorSizeBytes: number | null;
}

export interface LaneLogGrowthFinding {
  file: string;
  sizeBytes: number;
  priorSizeBytes: number;
  sha256: string;
  reason: 'growth-warning-raw-evidence' | 'growth-warning-instrument-source';
}

export function laneLogGrowthFindings(candidates: LaneLogGrowthCandidate[]): LaneLogGrowthFinding[] {
  const findings: LaneLogGrowthFinding[] = [];
  for (const entry of candidates) {
    const instrument = isInstrumentSourceArtifact(entry.file) && entry.contentClass !== 'compressed';
    const floor = instrument ? instrumentSourceGrowthWarningBytes : laneLogGrowthWarningBytes;
    if (entry.sizeBytes <= floor) continue;
    if (entry.contentClass === 'compressed') continue;
    if (!instrument && !isScannedEvidenceArtifact(entry.file, entry.contentClass)) continue;
    const grandfatheredSha256 = grandfatheredArtifacts.get(entry.file);
    if (grandfatheredSha256 === entry.sha256) continue;
    // Growth test: the artifact must exist at the window ancestor and be
    // strictly larger now. Absent at the ancestor = creation, not growth.
    // Same size = static. Smaller now = rotated or edited down — silent.
    if (entry.priorSizeBytes === null || entry.sizeBytes <= entry.priorSizeBytes) continue;
    findings.push({
      file: entry.file,
      sizeBytes: entry.sizeBytes,
      priorSizeBytes: entry.priorSizeBytes,
      sha256: entry.sha256,
      reason: instrument ? 'growth-warning-instrument-source' : 'growth-warning-raw-evidence'
    });
  }
  return findings;
}

export function runLaneLogGrowthPositiveControls() {
  const over = laneLogGrowthWarningBytes + 1;
  const grandfatheredFile = 'lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.json';
  const grandfatheredSha256 = grandfatheredArtifacts.get(grandfatheredFile)!;
  const cases: Array<[LaneLogGrowthCandidate, number, string]> = [
    [{ file: 'lane-evidence/qa-engineer/h.md', sizeBytes: over, priorSizeBytes: over - 5000, sha256: 'a'.repeat(64) }, 1, 'growing artifact over floor fires'],
    [{ file: 'lane-evidence/qa-engineer/h.md', sizeBytes: over, priorSizeBytes: over, sha256: 'b'.repeat(64) }, 0, 'static artifact over floor is silent'],
    [{ file: 'lane-evidence/qa-engineer/h.md', sizeBytes: over, priorSizeBytes: null, sha256: 'c'.repeat(64) }, 0, 'newly created artifact is creation not growth'],
    [{ file: 'lane-evidence/qa-engineer/h.md', sizeBytes: over, priorSizeBytes: over + 100000, sha256: 'd'.repeat(64) }, 0, 'shrinking artifact (post-rotation) is silent'],
    [{ file: 'lane-evidence/qa-engineer/h.md', sizeBytes: laneLogGrowthWarningBytes, priorSizeBytes: laneLogGrowthWarningBytes - 5000, sha256: 'e'.repeat(64) }, 0, 'growing artifact exactly at floor is not yet a finding'],
    [{ file: 'lane-evidence/qa-engineer/h.md', sizeBytes: 500_001, priorSizeBytes: 499_000, sha256: 'f'.repeat(64) }, 1, 'growth past the hard ceiling still fires (no discontinuity)'],
    [{ file: 'lane-evidence/qa-engineer/capture.json.gz', sizeBytes: over, priorSizeBytes: over - 5000, sha256: '0'.repeat(64), contentClass: 'compressed' as const }, 0, 'growing compressed capture is outside scope'],
    [{ file: 'lane-evidence/qa-engineer/shot.png', sizeBytes: over, priorSizeBytes: over - 5000, sha256: '1'.repeat(64), contentClass: 'binary' as const }, 0, 'growing binary is outside scope'],
    [{ file: grandfatheredFile, sizeBytes: over, priorSizeBytes: over - 100, sha256: grandfatheredSha256 }, 0, 'exact grandfathered object is frozen (cannot grow in practice; never fires)'],
    [{ file: 'lane-evidence/anomaly-watcher/scan.mjs', sizeBytes: instrumentSourceGrowthWarningBytes + 1, priorSizeBytes: instrumentSourceGrowthWarningBytes - 5000, sha256: '2'.repeat(64), contentClass: 'text' as const }, 1, 'instrument source growing past its proportional floor fires'],
    [{ file: 'lane-evidence/anomaly-watcher/scan.mjs', sizeBytes: laneLogGrowthWarningBytes + 1, priorSizeBytes: laneLogGrowthWarningBytes - 5000, sha256: '3'.repeat(64), contentClass: 'text' as const }, 0, 'instrument source below its own floor does not fire at the raw-evidence floor'],
    [{ file: 'scripts/product.ts', sizeBytes: over, priorSizeBytes: over - 5000, sha256: '4'.repeat(64) }, 0, 'product surface is outside evidence scope']
  ];
  const failures = cases.flatMap(([entry, expected, description]) => {
    const actual = laneLogGrowthFindings([entry]).length;
    return actual === expected ? [] : [`${description}: expected ${expected}, got ${actual}`];
  });
  return { passed: failures.length === 0, failures };
}

function main() {
  const controls = runLaneLogGrowthPositiveControls();
  if (!controls.passed) {
    console.error(`lane-log growth scan positive controls failed:\n${controls.failures.join('\n')}`);
    process.exit(1);
  }
  const refIndex = process.argv.indexOf('--ref');
  const ref = refIndex !== -1 ? process.argv[refIndex + 1] ?? 'HEAD' : 'HEAD';
  const windowIndex = process.argv.indexOf('--window');
  const window = windowIndex !== -1 ? Number(process.argv[windowIndex + 1]) : defaultGrowthWindowCommits;
  // Hermetic by construction: enumeration, sizes and content come from git
  // objects at the scanned ref and its first-parent window ancestor. The
  // window ancestor must resolve — a checkout too shallow to measure growth
  // fails loud rather than reporting vacuous green.
  const windowRef = `${ref}~${window}`;
  let priorListing;
  try {
    priorListing = readGitTreeListing('.', { ref: windowRef });
  } catch (error) {
    console.error(`lane-log growth scan failed loud: window ancestor ${windowRef} unresolvable — history too shallow to measure growth (CI requires fetch-depth > window): ${String((error as Error)?.message ?? error).slice(0, 200)}`);
    process.exit(1);
  }
  const priorSizes = new Map(priorListing.entries.map((entry) => [entry.file, entry.sizeBytes]));
  const listing = readGitTreeListing('.', { ref });
  const files = listing.entries.map((entry) => entry.file);
  const candidates: LaneLogGrowthCandidate[] = [];
  for (const treeEntry of listing.entries) {
    const file = treeEntry.file;
    if (!scannedEvidencePrefixes.some((prefix) => file.startsWith(prefix))) continue;
    if (treeEntry.sizeBytes <= laneLogGrowthWarningBytes) continue;
    const priorSizeBytes = priorSizes.get(file) ?? null;
    // Growth prefilter: static or shrinking artifacts never need content
    // reads — classification only matters for artifacts that can fire.
    if (priorSizeBytes === null || treeEntry.sizeBytes <= priorSizeBytes) {
      candidates.push({ file, sizeBytes: treeEntry.sizeBytes, sha256: 'not-growing-unread', contentClass: 'text', priorSizeBytes });
      continue;
    }
    if (treeEntry.sizeBytes > maxEvidenceObjectBytes) {
      candidates.push({ file, sizeBytes: treeEntry.sizeBytes, sha256: 'unreadable-oversize-object', contentClass: 'unknown', priorSizeBytes });
      continue;
    }
    const content = readGitBlob('.', treeEntry.blobSha, maxEvidenceObjectBytes);
    candidates.push({
      file,
      sizeBytes: content.length,
      sha256: crypto.createHash('sha256').update(content).digest('hex'),
      contentClass: classifyEvidenceArtifactContent(content),
      priorSizeBytes
    });
  }
  const findings = laneLogGrowthFindings(candidates);
  if (findings.length) {
    console.error(`lane-log growth scan failed (actively growing evidence artifacts over warning floor — rotate before the hard ceiling):\n${findings.map((finding) => `${finding.file}: ${finding.reason}: ${finding.priorSizeBytes} -> ${finding.sizeBytes} bytes (+${finding.sizeBytes - finding.priorSizeBytes} in ${window} commits) sha256=${finding.sha256}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`lane-log growth scan passed: ${candidates.length} over-floor evidence artifact(s) inspected for growth across ${window} first-parent commits, ${files.length} tracked files enumerated`);
}

export function laneLogGrowthScanEntrypoint(argv1: string | undefined) {
  return argv1 ? pathToFileURL(path.resolve(argv1)).href : undefined;
}

if (laneLogGrowthScanEntrypoint(process.argv[1]) === import.meta.url) {
  main();
}
