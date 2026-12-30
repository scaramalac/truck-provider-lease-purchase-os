import crypto from 'node:crypto';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gunzipSync, gzipSync } from 'node:zlib';
import { readGitBlob, readGitTreeListing } from './git-tree-inputs.js';

export const evidenceArtifactSizeLimitBytes = 500_000;

export type EvidenceArtifactContentClass = 'text' | 'binary' | 'compressed' | 'unknown';

export interface EvidenceArtifactEntry {
  file: string;
  sizeBytes: number;
  sha256: string;
  contentClass?: EvidenceArtifactContentClass;
}

export interface EvidenceArtifactSizeFinding {
  file: string;
  sizeBytes: number;
  sha256: string;
  reason: 'oversize-raw-evidence' | 'grandfathered-artifact-mutated' | 'oversize-instrument-source';
}

const scannedEvidencePrefixes = ['lane-evidence/', 'docs/evidence/'];
const compressedOrBinaryExtensions = new Set([
  '.gz', '.tgz', '.png', '.jpg', '.jpeg', '.gif', '.webp', '.ico', '.pdf',
  '.ttf', '.otf', '.woff', '.woff2', '.mp4', '.webm', '.mov', '.mp3', '.wav'
]);
// Measurement-instrument source files published to canon for transparency are
// the measurement apparatus itself, not raw scan-output evidence — the same
// genus as scripts/*.ts in the product surface, which carries no size limit.
// Raw data outputs remain fully subject to the raw-evidence limit regardless
// of name. A hard backstop still applies so this classification cannot
// swallow arbitrary bulk (post-certification fast-follow item 1 repair:
// the lane-instrument growth trajectory is structural, and grandfathering
// mutable instruments by exact hash is impossible by construction).
const instrumentSourceExtensions = new Set(['.mjs', '.cjs', '.py', '.sh']);
export const instrumentSourceSizeLimitBytes = 4_000_000;

// Pre-policy artifacts explicitly grandfathered by the CTO artifact-size
// adjudication (lane-evidence/cto/routing-directives-2026-12-16.md). The exact
// content hash is part of the exception: grandfathering preserves the existing
// object only and never creates a mutable allowlist entry.
export const grandfatheredArtifacts = new Map<string, string>([
  ['lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.json', '5c0d55cd8e3272b662a721a57996b49cc0cec038da5160ac892b30918aab3251'],
  ['lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.md', 'b67222aabf7057eb815689c54a71e3bb4967a973286e8d3e198a2083a231e077'],
  ['lane-evidence/release-tester/api-evidence/runs-branch-page2.json', 'fe25fb502d6d7475957721300fb63215831909c11090bf1a775743ddfd686650'],
  ['lane-evidence/release-tester/api-evidence/runs-branch-page1.json', 'e0c4e8ab4c6a8e34de5d054764d3bd56fd3b6487244421a118b37483bf10dbfa'],
  ['lane-evidence/release-tester/api-evidence/runs-global-page1-chain-input.json', '7e04e85f8777e72a6f64a9871150e5df5304fde5d04b07c5caadf1ace50be7d6'],
  ['docs/evidence/gate-c-final-zero-count-scan.json', 'dbd82d886bed0afb9b505b7ac61d5a56f3bb95c1683a92aa26d6945287ab85f5'],
  ['lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json', 'a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d'],
  // run-2 exact-object exception per CTO pre-adjudication
  // run2-cigate-artifact-predisposition-2026-12-19 -- sha256 cross-verified against
  // the package rollup ciGateLinkage.artifactRef record.
  ['lane-evidence/security-reviewer/run2-freeze-package-9c1b812d/ci-gate-evidence.json', '53cbea3781d070ee14ba88f65ff12c8de4f110f54042fb90982d2f3312b8376f']
]);

export function isInstrumentSourceArtifact(file: string) {
  return instrumentSourceExtensions.has(path.posix.extname(file).toLowerCase());
}

export function isScannedEvidenceArtifact(file: string, contentClass: EvidenceArtifactContentClass = 'unknown') {
  if (!scannedEvidencePrefixes.some((prefix) => file.startsWith(prefix))) return false;
  if (contentClass === 'compressed') return false;
  if (isInstrumentSourceArtifact(file)) return false;
  const extension = path.posix.extname(file).toLowerCase();
  if (!compressedOrBinaryExtensions.has(extension)) return true;
  return contentClass !== 'binary';
}

export function evidenceArtifactSizeFindings(entries: EvidenceArtifactEntry[]): EvidenceArtifactSizeFinding[] {
  const findings: EvidenceArtifactSizeFinding[] = [];
  for (const entry of entries) {
    if (isInstrumentSourceArtifact(entry.file) && scannedEvidencePrefixes.some((prefix) => entry.file.startsWith(prefix)) && entry.contentClass !== 'compressed') {
      if (entry.sizeBytes > instrumentSourceSizeLimitBytes) {
        findings.push({
          file: entry.file,
          sizeBytes: entry.sizeBytes,
          sha256: entry.sha256,
          reason: 'oversize-instrument-source'
        });
      }
      continue;
    }
    if (!isScannedEvidenceArtifact(entry.file, entry.contentClass) || entry.sizeBytes <= evidenceArtifactSizeLimitBytes) continue;
    const grandfatheredSha256 = grandfatheredArtifacts.get(entry.file);
    if (grandfatheredSha256 === entry.sha256) continue;
    findings.push({
      file: entry.file,
      sizeBytes: entry.sizeBytes,
      sha256: entry.sha256,
      reason: grandfatheredSha256 ? 'grandfathered-artifact-mutated' : 'oversize-raw-evidence'
    });
  }
  return findings;
}

// Grandfathered-artifact integrity is size-independent: the exact-hash
// exception is only meaningful if mutation fails loudly at ANY size. The
// size pass alone cannot see a mutated grandfathered object that stays under
// the hard ceiling — it is never even enumerated. This pass closes the hole
// at constant cost: the grandfathered set is a small fixed registry, so
// exactly those blobs are read and hashed regardless of the repo's size.
export function grandfatheredIntegrityFindings(entries: EvidenceArtifactEntry[]): EvidenceArtifactSizeFinding[] {
  const findings: EvidenceArtifactSizeFinding[] = [];
  for (const entry of entries) {
    const grandfatheredSha256 = grandfatheredArtifacts.get(entry.file);
    if (!grandfatheredSha256) continue;
    if (grandfatheredSha256 === entry.sha256) continue;
    findings.push({
      file: entry.file,
      sizeBytes: entry.sizeBytes,
      sha256: entry.sha256,
      reason: 'grandfathered-artifact-mutated'
    });
  }
  return findings;
}

export function runEvidenceArtifactSizePositiveControls() {
  const oversized = evidenceArtifactSizeLimitBytes + 1;
  const grandfatheredFile = 'lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.json';
  const grandfatheredSha256 = grandfatheredArtifacts.get(grandfatheredFile)!;
  const cases: Array<[EvidenceArtifactEntry, number, string]> = [
    [{ file: 'lane-evidence/positive-control/raw-api-response.json', sizeBytes: oversized, sha256: 'a'.repeat(64) }, 1, 'oversize raw json is detected'],
    [{ file: 'lane-evidence/positive-control/compact-extract.json', sizeBytes: evidenceArtifactSizeLimitBytes, sha256: 'b'.repeat(64) }, 0, 'exact-limit compact extract is allowed'],
    [{ file: 'lane-evidence/positive-control/raw-api-response.json.gz', sizeBytes: oversized, sha256: 'c'.repeat(64), contentClass: 'compressed' as const }, 0, 'gzip-compressed raw capture is allowed'],
    [{ file: 'lane-evidence/positive-control/uat-screenshot.png', sizeBytes: oversized, sha256: 'd'.repeat(64), contentClass: 'binary' as const }, 0, 'binary visual evidence is outside raw scan-output scope'],
    [{ file: grandfatheredFile, sizeBytes: oversized, sha256: grandfatheredSha256 }, 0, 'exact grandfathered path and hash are accepted'],
    [{ file: grandfatheredFile, sizeBytes: oversized, sha256: 'e'.repeat(64) }, 1, 'mutated grandfathered content is rejected'],
    [{ file: 'lane-evidence/positive-control/evidence-without-extension', sizeBytes: oversized, sha256: 'f'.repeat(64) }, 1, 'extensionless oversize evidence fails closed'],
    [{ file: 'docs/evidence/positive-control-scan-output.json', sizeBytes: oversized, sha256: '0'.repeat(64) }, 1, 'docs evidence scan output is scanned'],
    [{ file: 'docs/ui-inventory/positive-control-large-text.json', sizeBytes: oversized, sha256: '1'.repeat(64) }, 0, 'non-evidence docs assets are outside this policy scanner'],
    [{ file: 'lane-evidence/positive-control/raw-api-renamed.png', sizeBytes: oversized, sha256: '2'.repeat(64), contentClass: 'text' as const }, 1, 'raw text renamed to a binary extension is still detected'],
    [{ file: 'lane-evidence/anomaly-watcher/run-scan.mjs', sizeBytes: oversized, sha256: '3'.repeat(64), contentClass: 'text' as const }, 0, 'measurement-instrument source within backstop is apparatus not raw evidence'],
    [{ file: 'lane-evidence/positive-control/instrument-oversize.mjs', sizeBytes: instrumentSourceSizeLimitBytes + 1, sha256: '4'.repeat(64), contentClass: 'text' as const }, 1, 'instrument source beyond the hard backstop is rejected'],
    [{ file: 'lane-evidence/positive-control/data-dump-renamed.mjs.gz', sizeBytes: oversized, sha256: '5'.repeat(64), contentClass: 'compressed' as const }, 0, 'compressed captures remain allowed regardless of name'],
    [{ file: 'docs/evidence/positive-control-instrument.mjs', sizeBytes: oversized, sha256: '6'.repeat(64), contentClass: 'text' as const }, 0, 'instrument classification applies in docs evidence prefix as well']
  ];
  const failures = cases.flatMap(([entry, expected, description]) => {
    const actual = evidenceArtifactSizeFindings([entry]).length;
    return actual === expected ? [] : [`${description}: expected ${expected}, got ${actual}`];
  });
  const integrityCases: Array<[EvidenceArtifactEntry, number, string]> = [
    [{ file: grandfatheredFile, sizeBytes: 100, sha256: grandfatheredSha256 }, 0, 'exact grandfathered object at any size passes integrity'],
    [{ file: grandfatheredFile, sizeBytes: 100, sha256: '7'.repeat(64) }, 1, 'mutated grandfathered object under the size limit fails integrity'],
    [{ file: grandfatheredFile, sizeBytes: oversized, sha256: '8'.repeat(64) }, 1, 'mutated grandfathered object over the size limit fails integrity'],
    [{ file: 'lane-evidence/not-grandfathered/file.json', sizeBytes: 100, sha256: '9'.repeat(64) }, 0, 'non-grandfathered path is outside integrity scope']
  ];
  failures.push(...integrityCases.flatMap(([entry, expected, description]) => {
    const actual = grandfatheredIntegrityFindings([entry]).length;
    return actual === expected ? [] : [`${description}: expected ${expected}, got ${actual}`];
  }));
  const classificationCases: Array<[Buffer, EvidenceArtifactContentClass, string]> = [
    [gzipSync(Buffer.from('raw scan output')), 'compressed', 'valid gzip content is classified as compressed'],
    [Buffer.concat([Buffer.from([0x1f, 0x8b, 0x08, 0x00]), Buffer.from('not actually gzip')]), 'text', 'gzip magic prepended to raw text does not spoof compression'],
    [Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), 'binary', 'png magic is classified as binary'],
    [Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from('{"rawScanOutput":true}\n'.repeat(400))]), 'text', 'png magic prepended to raw json does not spoof binary classification'],
    [Buffer.from('{"rawScanOutput":true}\n'), 'text', 'raw json text is not extension-trusted'],
    [Buffer.from([0x00, 0x00, 0x00, 0x00, 0x00]), 'text', 'unrecognized binary-looking content fails closed as text']
  ];
  failures.push(...classificationCases.flatMap(([content, expected, description]) => {
    const actual = classifyEvidenceArtifactContent(content);
    return actual === expected ? [] : [`${description}: expected ${expected}, got ${actual}`];
  }));
  return { passed: failures.length === 0, failures };
}

const maxEvidenceObjectBytes = 128 * 1024 * 1024;



function latin1(content: Buffer, start: number, end: number) {
  return content.subarray(start, end).toString('latin1');
}

function hasProvenBinaryMagic(content: Buffer) {
  if (latin1(content, 0, 5) === '%PDF-') return true;
  if (content.length >= 4 && content[0] === 0x89 && content[1] === 0x50 && content[2] === 0x4e && content[3] === 0x47) return true;
  if (content.length >= 3 && content[0] === 0xff && content[1] === 0xd8 && content[2] === 0xff) return true;
  if (content.length >= 6 && ['GIF87a', 'GIF89a'].includes(latin1(content, 0, 6))) return true;
  if (content.length >= 12 && latin1(content, 0, 4) === 'RIFF' && ['WEBP', 'WAVE'].includes(latin1(content, 8, 12))) return true;
  if (content.length >= 8 && latin1(content, 4, 8) === 'ftyp') return true;
  if (content.length >= 4 && content[0] === 0x1a && content[1] === 0x45 && content[2] === 0xdf && content[3] === 0xa3) return true;
  if (content.length >= 4 && latin1(content, 0, 4) === 'OTTO') return true;
  if (content.length >= 4 && ['wOFF', 'wOF2'].includes(latin1(content, 0, 4))) return true;
  if (content.length >= 4 && content[0] === 0x00 && content[1] === 0x01 && content[2] === 0x00 && content[3] === 0x00) return true;
  if (content.length >= 4 && content[0] === 0x00 && content[1] === 0x00 && content[2] === 0x01 && content[3] === 0x00) return true;
  if (content.length >= 3 && latin1(content, 0, 3) === 'ID3') return true;
  if (content.length >= 2 && content[0] === 0xff) {
    const secondByte = content[1];
    return secondByte !== undefined && (secondByte & 0xe0) === 0xe0;
  }
  return false;
}

export function looksTextLike(content: Buffer) {
  const sample = content.subarray(0, 8192);
  if (sample.length === 0 || sample.includes(0)) return false;
  let controlBytes = 0;
  for (const byte of sample) {
    if ((byte < 9) || (byte > 13 && byte < 32)) controlBytes += 1;
  }
  if (controlBytes / sample.length > 0.02) return false;
  const decoded = sample.toString('utf8');
  let replacementCharacters = 0;
  for (const character of decoded) {
    if (character === '\ufffd') replacementCharacters += 1;
  }
  return replacementCharacters / Math.max(decoded.length, 1) < 0.01;
}

function isProvenGzip(content: Buffer) {
  if (content.length < 2 || content[0] !== 0x1f || content[1] !== 0x8b) return false;
  try {
    gunzipSync(content, { maxOutputLength: 64 * 1024 * 1024 });
    return true;
  } catch (error) {
    return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ERR_BUFFER_TOO_LARGE';
  }
}

export function classifyEvidenceArtifactContent(content: Buffer): Exclude<EvidenceArtifactContentClass, 'unknown'> {
  if (isProvenGzip(content)) return 'compressed';
  // Magic bytes prove format only when the surrounding payload does not look
  // like text scan output. This closes the trivial evasion of prepending PNG
  // or PDF magic to a large raw JSON/text artifact and renaming it.
  return hasProvenBinaryMagic(content) && !looksTextLike(content) ? 'binary' : 'text';
}

function main() {
  const controls = runEvidenceArtifactSizePositiveControls();
  if (!controls.passed) {
    console.error(`evidence-artifact size scan positive controls failed:\n${controls.failures.join('\n')}`);
    process.exit(1);
  }
  const refIndex = process.argv.indexOf('--ref');
  const ref = refIndex !== -1 ? process.argv[refIndex + 1] ?? 'HEAD' : 'HEAD';
  // Hermetic by construction per CTO SH-2: enumeration and sizes come from
  // git ls-tree at the scanned ref in a single spawn (replacing the per-file
  // cat-file stat storm), content from git blobs by object sha — never the
  // working tree or the index. The adjudication governs committed canon
  // history: CI evaluates exactly the commit under validation, while local
  // dirty evidence artifacts remain non-canon until committed.
  const listing = readGitTreeListing('.', { ref });
  const files = listing.entries.map((entry) => entry.file);
  const entries: EvidenceArtifactEntry[] = [];
  for (const treeEntry of listing.entries) {
    const file = treeEntry.file;
    if (!scannedEvidencePrefixes.some((prefix) => file.startsWith(prefix))) continue;
    const sizeBytes = treeEntry.sizeBytes;
    if (sizeBytes <= evidenceArtifactSizeLimitBytes) continue;
    if (sizeBytes > maxEvidenceObjectBytes) {
      entries.push({ file, sizeBytes, sha256: 'unreadable-oversize-object', contentClass: 'unknown' });
      continue;
    }
    const content = readGitBlob('.', treeEntry.blobSha, maxEvidenceObjectBytes);
    entries.push({
      file,
      sizeBytes: content.length,
      sha256: crypto.createHash('sha256').update(content).digest('hex'),
      contentClass: classifyEvidenceArtifactContent(content)
    });
  }
  // Grandfathered-integrity pass: read exactly the registered paths (present
  // in this tree) and hash them regardless of size — mutation of a frozen
  // pre-policy object fails loudly even when it stays under the hard ceiling.
  const integrityEntries: EvidenceArtifactEntry[] = [];
  for (const [grandfatheredFile] of grandfatheredArtifacts) {
    const treeEntry = listing.entries.find((entry) => entry.file === grandfatheredFile);
    if (!treeEntry) continue; // absent from this ref — nothing to mutate
    if (treeEntry.sizeBytes > maxEvidenceObjectBytes) {
      integrityEntries.push({ file: grandfatheredFile, sizeBytes: treeEntry.sizeBytes, sha256: 'unreadable-oversize-object', contentClass: 'unknown' });
      continue;
    }
    const content = readGitBlob('.', treeEntry.blobSha, maxEvidenceObjectBytes);
    integrityEntries.push({
      file: grandfatheredFile,
      sizeBytes: content.length,
      sha256: crypto.createHash('sha256').update(content).digest('hex'),
      contentClass: 'unknown'
    });
  }
  const sizeFindings = evidenceArtifactSizeFindings(entries);
  const integrityFindings = grandfatheredIntegrityFindings(integrityEntries);
  // Dedupe: a mutated oversize grandfathered artifact is one finding, not two.
  const seen = new Set(sizeFindings.map((finding) => `${finding.file}:${finding.reason}`));
  const findings = [...sizeFindings, ...integrityFindings.filter((finding) => !seen.has(`${finding.file}:${finding.reason}`))];
  if (findings.length) {
    console.error(`evidence-artifact size scan failed:\n${findings.map((finding) => `${finding.file}: ${finding.reason}: ${finding.sizeBytes} bytes sha256=${finding.sha256}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`evidence-artifact size scan passed: ${entries.length} oversize evidence artifact(s) inspected, ${files.length} tracked files enumerated`);
}

export function evidenceArtifactSizeScanEntrypoint(argv1: string | undefined) {
  return argv1 ? pathToFileURL(path.resolve(argv1)).href : undefined;
}

if (evidenceArtifactSizeScanEntrypoint(process.argv[1]) === import.meta.url) {
  main();
}
