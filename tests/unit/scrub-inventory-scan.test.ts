import { describe, expect, it } from 'vitest';
import {
  buildStoreZip, classifyPath, extractBuffer, laneCasefold, laneCharset,
  laneConcatStatic, laneEncodedBase64, laneEscapeDecode, laneUnicodeNfkc,
  laneWsComments, loadSuppressions, run, scanFile, type CoverageGap, type ExtractedFile
} from '../../scripts/scrub-inventory-scan';

function textFile(p: string, content: string): ExtractedFile {
  return { path: p, buffer: Buffer.from(content, 'utf8'), text: content, charset: 'utf-8', layer: 'text', classification: classifyPath(p) };
}

function scan(p: string, content: string) {
  const gaps: CoverageGap[] = [];
  const { findings } = scanFile(textFile(p, content), { watchlist: [], suppressions: [], gaps });
  return { findings, gaps };
}

describe('scrub-inventory rules', () => {
  it('detects AWS-shaped keys and private key blocks on the raw lane', () => {
    expect(scan('a.ts', 'const k = "AKIA' + '0'.repeat(12) + 'CTRL"').findings.map((f) => f.rule_id)).toContain('secrets.aws-access-key');
    expect(scan('a.txt', '-----BEGIN\x20PRIVATE\x20KEY-----').findings.map((f) => f.rule_id)).toContain('secrets.private-key-block');
  });

  it('detects non-local database connection strings but not localhost', () => {
    expect(scan('a.env', 'postgresql://u:p@db.prod.internal:5432/app').findings.map((f) => f.rule_id)).toContain('secrets.db-connection-string');
    expect(scan('a.env', 'postgresql://u:p@localhost:5432/app').findings.filter((f) => f.rule_id === 'secrets.db-connection-string')).toEqual([]);
  });

  it('flags sensitive filenames', () => {
    const gaps: CoverageGap[] = [];
    const { findings } = scanFile(
      { path: 'config/.env.production', buffer: Buffer.from('x'), text: 'x', charset: 'utf-8', layer: 'text', classification: 'authoritative-source' },
      { watchlist: [], suppressions: [], gaps }
    );
    expect(findings.map((f) => f.rule_id)).toContain('secrets.sensitive-filename');
  });
});

describe('normalization lanes', () => {
  it('folds fullwidth and zero-width characters in unicode.nfkc', () => {
    const lane = laneUnicodeNfkc('ＡＫＩＡ\u200B000000000000CTRL');
    expect(lane.text).toBe('AKIA' + '0'.repeat(12) + 'CTRL');
    const res = scan('a.txt', 'ＡＫＩＡ\u200B000000000000CTRL');
    expect(res.findings.some((f) => f.rule_id === 'secrets.aws-access-key' && f.lane === 'unicode.nfkc')).toBe(true);
  });

  it('preserves raw position mapping through unicode folding', () => {
    const lane = laneUnicodeNfkc('xx Ａ yy');
    expect(lane.text).toBe('xx A yy');
    expect(lane.map[3]).toBe(3);
  });

  it('casefolds in a separate lane while preserving raw', () => {
    const lane = laneCasefold('ABCdef');
    expect(lane.text).toBe('abcdef');
    expect(lane.lane).toBe('unicode.casefold');
  });

  it('strips comments per grammar and preserves a whitespace boundary', () => {
    const lane = laneWsComments('a /* comment */ b // tail\n c', 'ts');
    expect(lane).not.toBeNull();
    expect(lane!.text.replace(/\s+/g, ' ').trim()).toBe('a b c');
    expect(laneWsComments('a b', 'csv')).toBeNull();
  });

  it('decodes hex, unicode, percent and entity escapes at depth 1', () => {
    const slash = String.fromCharCode(92);
    const lane = laneEscapeDecode(`${slash}x41${slash}u0042%43&#68;&#x45;&amp;`);
    expect(lane.text).toBe('ABCDE&');
    const res = scan('a.txt', '%41KIA' + '0'.repeat(12) + 'CTRL');
    expect(res.findings.some((f) => f.rule_id === 'secrets.aws-access-key' && f.lane === 'escape.depth1')).toBe(true);
  });

  it('decodes base64 payloads in a separate lane', () => {
    const inner = `key AKIA${'0'.repeat(12)}CTRL`;
    const res = scan('a.txt', Buffer.from(inner).toString('base64'));
    expect(res.findings.some((f) => f.rule_id === 'secrets.aws-access-key' && f.lane === 'encoded.base64')).toBe(true);
    expect(laneEncodedBase64('not encoded text').text).toBe('');
  });

  it('resolves static string concatenation and flags dynamic templates unresolved', () => {
    const { laneText, unresolved } = laneConcatStatic(`const a='sensi'+'tive'; const b=\`x-\${y}\`;`);
    expect(laneText.text).toContain('sensitive');
    expect(unresolved.length).toBe(1);
    const res = scan('a.ts', `const s='AKIA' + '${'0'.repeat(12)}CTRL'`);
    expect(res.findings.some((f) => f.rule_id === 'secrets.aws-access-key' && f.lane === 'concat-static')).toBe(true);
  });

  it('decodes UTF-16 with BOM and records charset', () => {
    const buf = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from('hello', 'utf16le')]);
    const res = laneCharset(buf, 'a.txt');
    expect('text' in res && res.text).toBe('hello');
    expect('charset' in res && res.charset).toBe('utf-16le');
  });
});

describe('extraction', () => {
  it('extracts DOCX document.xml text from a stored zip', () => {
    const docx = buildStoreZip({ 'word/document.xml': '<w:t>AKIA' + '0'.repeat(12) + 'CTRL</w:t>' });
    expect(docx).not.toBeNull();
    const gaps: CoverageGap[] = [];
    const files = extractBuffer('a.docx', docx!, 'generated-legal-rendition', gaps);
    expect(files.some((f) => f.text?.includes('AKIA'))).toBe(true);
  });

  it('emits a coverage gap for PDFs (metadata+hash only)', () => {
    const gaps: CoverageGap[] = [];
    extractBuffer('a.pdf', Buffer.from('%PDF-1.4 fake'), 'binary', gaps);
    expect(gaps.some((g) => g.kind === 'coverage_gap' && g.path === 'a.pdf')).toBe(true);
  });

  // Viktor S-1: a single NUL byte must not silently skip scanning.
  it('scans text containing a single NUL byte (Viktor S-1 reproduction)', () => {
    const gaps: CoverageGap[] = [];
    const buf = Buffer.concat([Buffer.from('key = "AKIA' + '0'.repeat(12) + 'CTRL"'), Buffer.from([0]), Buffer.from('trailer')]);
    const files = extractBuffer('evil.txt', buf, 'authoritative-source', gaps);
    expect(files[0]?.layer).toBe('text');
    const { findings } = scanFile(files[0]!, { watchlist: [], suppressions: [], gaps });
    expect(findings.map((f) => f.rule_id)).toContain('secrets.aws-access-key');
    expect(gaps.some((g) => g.kind === 'coverage_gap')).toBe(true);
  });

  it('scans text with NUL at offset 0, at end, and sparse NULs', () => {
    const key = 'AKIA' + '0'.repeat(12) + 'CTRL';
    for (const buf of [
      Buffer.concat([Buffer.from([0]), Buffer.from(key)]),
      Buffer.concat([Buffer.from(key), Buffer.from([0])]),
      Buffer.concat([Buffer.from([0]), Buffer.from('pad '), Buffer.from(key), Buffer.from(' pad'), Buffer.from([0]), Buffer.from('tail'), Buffer.from([0])]),
    ]) {
      const gaps: CoverageGap[] = [];
      const files = extractBuffer('e.txt', buf, 'authoritative-source', gaps);
      expect(files[0]?.layer).toBe('text');
      const { findings } = scanFile(files[0]!, { watchlist: [], suppressions: [], gaps });
      expect(findings.map((f) => f.rule_id)).toContain('secrets.aws-access-key');
    }
  });

  it('classifies NUL-dense buffers as binary but always records a coverage gap', () => {
    const buf = Buffer.alloc(4096);
    for (let i = 0; i < buf.length; i += 2) buf[i] = 0x41; // ~50% NUL
    const gaps: CoverageGap[] = [];
    const files = extractBuffer('blob.dat', buf, 'unknown', gaps);
    expect(files[0]?.layer).toBe('metadata');
    expect(gaps.some((g) => g.kind === 'coverage_gap' && g.severity === 'medium')).toBe(true);
  });

  it('records a coverage gap for known-binary extensions', () => {
    const gaps: CoverageGap[] = [];
    extractBuffer('logo.png', Buffer.from([0x89, 0x50, 0x4e, 0x47]), 'binary', gaps);
    expect(gaps.some((g) => g.kind === 'coverage_gap' && g.path === 'logo.png')).toBe(true);
  });

  // Spec clause 6: binary/not-extracted coverage records carry size + hash + rationale.
  it('binary coverage records carry path, size, hash, and rationale', () => {
    const gaps: CoverageGap[] = [];
    const buf = Buffer.from('%PDF-1.4 fake');
    extractBuffer('doc.pdf', buf, 'binary', gaps);
    const g = gaps.find((x) => x.path === 'doc.pdf')!;
    expect(g.size).toBe(buf.length);
    expect(g.hash).toMatch(/^[0-9a-f]{64}$/);
    expect(g.rationale).toBe('pdf-extraction-unavailable');
    for (const [path, b, cls] of [
      ['logo.png', Buffer.from([0x89, 0x50]), 'binary'],
      ['bin.dat', Buffer.alloc(4096).fill(0), 'unknown'],
    ] as const) {
      const gs: CoverageGap[] = [];
      extractBuffer(path, b, cls as 'binary', gs);
      const rec = gs.find((x) => x.path === path)!;
      expect(rec.size).toBe(b.length);
      expect(rec.hash).toMatch(/^[0-9a-f]{64}$/);
      expect(rec.rationale).toBeTruthy();
    }
  });
});

describe('suppresssion registry', () => {
  it('rejects expired and malformed entries', () => {
    // loadSuppressions reads a path — validate via temp file semantics in run() instead;
    // here assert the validator flags missing fields via a minimal fixture.
    const fs = require('node:fs');
    const p = 'test-suppressions.tmp.json';
    fs.writeFileSync(p, JSON.stringify({ entries: [{ id: 's1', rule_id: 'pii.ssn', path: 'x.ts', content_sha256: 'abc', export_effect: 'allow-public', expires_at: '2000-01-01' }] }));
    const res = loadSuppressions(p, new Date('2030-01-01'));
    expect(res.errors.some((e) => e.includes('expired'))).toBe(true);
    expect(res.errors.some((e) => e.includes('missing'))).toBe(true);
    fs.unlinkSync(p);
  });
});

describe('run() output contract', () => {
  it('runs same-run positive controls and emits a verdict in export mode', () => {
    const res = run({ mode: 'export', root: process.cwd(), paths: ['package.json'], watchlistPath: 'nonexistent-watchlist.json' });
    expect(res.controls.total).toBeGreaterThan(15);
    expect(res.controls.failed).toEqual([]);
    // Spec clause 6: reconciliation invariant — every enumerated file accounted for.
    const r = res.reconciliation;
    expect(r.files_enumerated).toBe(res.file_count);
    expect(r.files_unaccounted).toEqual([]);
    // pc.nul-binary-coverage is registered and exercised in the verdict path.
    expect(res.controls.total).toBeGreaterThanOrEqual(34);
    // Missing watchlist in export mode must fail closed.
    expect(res.export_verdict).toBe('FAIL');
  });
});
