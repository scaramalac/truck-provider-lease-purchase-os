import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { describe, expect, it } from 'vitest';
import { gzipSync } from 'node:zlib';
import { classifyEvidenceArtifactContent, evidenceArtifactSizeFindings, evidenceArtifactSizeLimitBytes, evidenceArtifactSizeScanEntrypoint, isScannedEvidenceArtifact, runEvidenceArtifactSizePositiveControls } from '@/scripts/evidence-artifact-size-scan';

const oversized = evidenceArtifactSizeLimitBytes + 1;

describe('evidence artifact size scanner', () => {
  it('rejects oversize raw evidence artifacts and accepts compact extracts', () => {
    const findings = evidenceArtifactSizeFindings([
      { file: 'lane-evidence/test/raw-api.json', sizeBytes: oversized, sha256: 'a'.repeat(64) },
      { file: 'lane-evidence/test/compact-extract.json', sizeBytes: evidenceArtifactSizeLimitBytes, sha256: 'b'.repeat(64) }
    ]);
    expect(findings).toHaveLength(1);
    expect(findings[0]).toMatchObject({ file: 'lane-evidence/test/raw-api.json', reason: 'oversize-raw-evidence' });
  });

  it('accepts gzip compression and binary visual evidence while failing extensionless evidence closed', () => {
    const findings = evidenceArtifactSizeFindings([
      { file: 'lane-evidence/test/raw-api.json.gz', sizeBytes: oversized, sha256: 'a'.repeat(64), contentClass: 'compressed' as const },
      { file: 'lane-evidence/test/uat.png', sizeBytes: oversized, sha256: 'b'.repeat(64), contentClass: 'binary' as const },
      { file: 'lane-evidence/test/raw-api-no-extension', sizeBytes: oversized, sha256: 'c'.repeat(64) }
    ]);
    expect(findings).toHaveLength(1);
    expect(findings[0]?.file).toBe('lane-evidence/test/raw-api-no-extension');
  });

  it('pins grandfathered artifacts by exact path and hash', () => {
    const file = 'lane-evidence/avatar/scrub-scan-smoke/scrub-inventory-report.json';
    const grandfatheredSha256 = '5c0d55cd8e3272b662a721a57996b49cc0cec038da5160ac892b30918aab3251';
    expect(evidenceArtifactSizeFindings([{ file, sizeBytes: oversized, sha256: grandfatheredSha256 }])).toEqual([]);
    const mutated = evidenceArtifactSizeFindings([{ file, sizeBytes: oversized, sha256: 'f'.repeat(64) }]);
    expect(mutated).toHaveLength(1);
    expect(mutated[0]?.reason).toBe('grandfathered-artifact-mutated');
  });

  it('scopes the ratchet to canon evidence roots', () => {
    expect(isScannedEvidenceArtifact('lane-evidence/pluto/evidence.md')).toBe(true);
    expect(isScannedEvidenceArtifact('docs/evidence/scan-output.json')).toBe(true);
    expect(isScannedEvidenceArtifact('docs/ui-inventory/screenshot.png')).toBe(false);
    expect(isScannedEvidenceArtifact('assets/fonts/DejaVuSans.ttf')).toBe(false);
  });

  it('normalizes relative invocation paths for the CLI entry gate', () => {
    const script = 'scripts/evidence-artifact-size-scan.ts';
    expect(evidenceArtifactSizeScanEntrypoint(script)).toBe(pathToFileURL(path.resolve(script)).href);
    expect(evidenceArtifactSizeScanEntrypoint(undefined)).toBeUndefined();
  });


  it('rejects magic-byte spoofing while accepting valid compression and binary magic', () => {
    const pngMagic = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    const rawText = Buffer.from('{"rawScanOutput":true}\n'.repeat(400));
    expect(classifyEvidenceArtifactContent(Buffer.concat([pngMagic, rawText]))).toBe('text');
    expect(classifyEvidenceArtifactContent(Buffer.concat([Buffer.from([0x1f, 0x8b, 0x08, 0x00]), rawText]))).toBe('text');
    expect(classifyEvidenceArtifactContent(gzipSync(rawText))).toBe('compressed');
    expect(classifyEvidenceArtifactContent(pngMagic)).toBe('binary');
  });

  it('passes committed non-vacuity positive controls', () => {
    expect(runEvidenceArtifactSizePositiveControls()).toEqual({ passed: true, failures: [] });
  });
});
