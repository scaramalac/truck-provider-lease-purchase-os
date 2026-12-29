import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

// Worker-output corruption detection scan — implements the four detection parameters of
// lane-evidence/code-health/worker-output-corruption-genus-2026-12-28.md as a lint stratum
// (code-health scan-hardening backlog item: "cheapest unbuilt win — four byte-exact tests,
// zero false-positive surface, proven valuable against live recurrence").
//
// Hermetic by construction per CTO SH-2: inputs are the git tree at the scanned ref
// (git ls-tree + cat-file --batch), never the working tree — residue cannot fabricate
// or hide corruption findings.

export interface CorruptionFinding {
  file: string;
  line: number;
  kind: 'bom-prefix' | 'mojibake' | 'bare-sql' | 'regex-redirect';
  excerpt: string;
}

const scannedExtensions = new Set(['.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs']);
const skippedPrefixes = ['lane-evidence/', 'docs/evidence/'];
// cp1252-misinterpretation digraphs: UTF-8 punctuation round-tripped through a cp1252
// codepage. The U+00E2-U+20AC digraph is the lead of every em-dash/quote corruption instance observed.
const mojibakePatterns = ['\uFFFD', '\u00E2\u20AC'];

export function corruptionFindingsInText(text: string, file = '<memory>'): CorruptionFinding[] {
  const findings: CorruptionFinding[] = [];
  const lineOf = (offset: number) => text.slice(0, offset).split('\n').length;
  if (text.charCodeAt(0) === 0xfeff) {
    findings.push({ file, line: 1, kind: 'bom-prefix', excerpt: 'file leads with U+FEFF byte-order mark' });
  }
  for (const pattern of mojibakePatterns) {
    let index = text.indexOf(pattern);
    while (index !== -1) {
      findings.push({ file, line: lineOf(index), kind: 'mojibake', excerpt: text.slice(Math.max(0, index - 20), index + 24).replace(/\n/g, ' ') });
      index = text.indexOf(pattern, index + pattern.length);
      if (findings.filter((f) => f.kind === 'mojibake').length >= 5) break; // cap per-file noise; one finding suffices to fail
    }
  }
  const extension = path.posix.extname(file);
  if (scannedExtensions.has(extension)) {
    // bare-SQL corruption: the keyword is followed by whitespace + further SQL text.
    // A comma/paren immediately after the keyword is a legitimate identifier reference
    // (e.g. db.query(insert, params)) — measured as a false positive in the first
    // live run and pinned as positive control control-identifier-ref.
    for (const match of text.matchAll(/(?:db|client)\.query\(\s*(?:select|insert|update|delete|with)\s+\S/gi)) {
      const index = match.index ?? 0;
      findings.push({ file, line: lineOf(index), kind: 'bare-sql', excerpt: text.slice(index, index + 60).replace(/\n/g, ' ') });
    }
    for (const match of text.matchAll(/\bredirect\(\s*\//g)) {
      const index = match.index ?? 0;
      findings.push({ file, line: lineOf(index), kind: 'regex-redirect', excerpt: text.slice(index, index + 60).replace(/\n/g, ' ') });
    }
  }
  return findings;
}

export function runCorruptionPositiveControls() {
  // Representation-escape doctrine (fleet-measured self-reference recursion, alva/arman
  // byte-confirmed 2026-12-29): control specimens must never carry the corruption pattern
  // as literal contiguous bytes — the scan inspects this file too, and a watcher that
  // matches its own specimens is red-by-construction on every tree containing it.
  // Escapes below: unicode codepoints written as \uXXXX sequences, keyword patterns broken
  // by string concatenation. The RUNTIME specimen strings are byte-exact corruptions;
  // the FILE bytes never contain them. The watcher does not exempt itself — it escapes
  // its representations, which is strictly stronger (the scan still inspects every byte
  // of this file, and passes because there is genuinely nothing to find).
  const bomChar = '\uFEFF';
  const mojibakeChar = '\uFFFD';
  const cp1252Digraph = '\u00E2\u20AC';
  const cases: Array<[string, string, number]> = [
    [`${bomChar}const x = 1;`, 'control-bom.ts', 1],
    [`const x = "a${mojibakeChar}b";`, 'control-mojibake.ts', 1],
    [`const x = "price ${cp1252Digraph}" stuff";`, 'control-cp1252.ts', 1],
    [`await db.query(${'select'} id from users)`, 'control-baresql.ts', 1],
    [`return redirect(${'/'}compliance?approval=)`, 'control-regexredir.ts', 1],
    ['await db.query(`select id from users`)', 'control-clean-sql.ts', 0],
    ['const insert = `insert into t values($1)`; await db.query(insert, [x])', 'control-identifier-ref.ts', 0],
    [`await db.query(${'select'} eu.id, x from users)`, 'control-baresql-ws.ts', 1],
    ['return redirect(`/compliance?approval=${id}`)', 'control-clean-redir.ts', 0],
    ['const x = "ordinary unicode — em-dash is fine";', 'control-cleanunicode.ts', 0]
  ];
  const failures = cases.flatMap(([text, file, expected]) => {
    const actual = corruptionFindingsInText(text, file).length;
    return actual === expected ? [] : [`${file}: expected ${expected} findings, got ${actual}`];
  });
  return { passed: failures.length === 0, failures };
}

function gitOutput(root: string, args: string[]): Buffer {
  return execFileSync('git', ['-C', root, ...args], { maxBuffer: 512 * 1024 * 1024 }) as unknown as Buffer;
}

export function scanGitTreeForCorruption(root: string, ref = 'HEAD') {
  let listing: string;
  try {
    listing = gitOutput(root, ['ls-tree', '-r', ref, '--name-only']).toString('utf8');
  } catch (error) {
    throw new Error(`corruption scan input enumeration failed at ${ref} — scan requires a git tree (fail-loud). (${String((error as Error)?.message ?? error).slice(0, 200)})`);
  }
  const files = listing.split('\n').map((line) => line.trim()).filter(Boolean)
    .filter((file) => !skippedPrefixes.some((prefix) => file.startsWith(prefix)))
    .filter((file) => scannedExtensions.has(path.posix.extname(file)) || file.endsWith('.sql') || file.endsWith('.sh'));
  if (!files.length) throw new Error(`corruption scan input enumeration at ${ref} yielded zero inputs — refusing vacuous scan (fail-loud)`);
  const findings: CorruptionFinding[] = [];
  // blob identity per file via ls-tree full format, content via one cat-file batch process
  const full = gitOutput(root, ['ls-tree', '-r', ref]).toString('utf8');
  const wanted = new Set(files);
  const blobByFile = new Map<string, string>();
  for (const line of full.split('\n')) {
    const tab = line.indexOf('\t');
    if (tab === -1) continue;
    const file = line.slice(tab + 1);
    if (!wanted.has(file)) continue;
    const meta = line.slice(0, tab).split(' ');
    if (meta[1] === 'blob') blobByFile.set(file, meta[2]!);
  }
  const uniqueShas = [...new Set(blobByFile.values())];
  const batchOut = execFileSync('git', ['-C', root, 'cat-file', '--batch'], {
    input: Buffer.from(`${uniqueShas.join('\n')}\n`, 'utf8'),
    maxBuffer: 512 * 1024 * 1024
  }) as unknown as Buffer;
  const blobs = new Map<string, string>();
  let offset = 0;
  for (const sha of uniqueShas) {
    const headerEnd = batchOut.indexOf(0x0a, offset);
    if (headerEnd === -1) throw new Error(`corruption scan input read failed: truncated batch header for ${sha} — refusing partial input surface`);
    const parts = batchOut.slice(offset, headerEnd).toString('utf8').split(' ');
    if (parts[1] !== 'blob') throw new Error(`corruption scan input read failed: ${sha} not a blob — refusing partial input surface`);
    const size = Number.parseInt(parts[2]!, 10);
    const contentStart = headerEnd + 1;
    if (contentStart + size > batchOut.length) throw new Error(`corruption scan input read failed: truncated batch content for ${sha} — refusing partial input surface`);
    blobs.set(sha, batchOut.slice(contentStart, contentStart + size).toString('utf8'));
    offset = contentStart + size + 1;
  }
  let scanned = 0;
  for (const [file, sha] of blobByFile) {
    const text = blobs.get(sha);
    if (text === undefined) throw new Error(`corruption scan input read failed: blob for ${file} absent — refusing partial input surface`);
    scanned += 1;
    findings.push(...corruptionFindingsInText(text, file));
  }
  return { findings, scannedFileCount: scanned, ref };
}

function main() {
  const controls = runCorruptionPositiveControls();
  if (!controls.passed) {
    console.error(`corruption scan positive controls failed:\n${controls.failures.join('\n')}`);
    process.exit(1);
  }
  const refIndex = process.argv.indexOf('--ref');
  const ref = refIndex !== -1 ? process.argv[refIndex + 1] ?? 'HEAD' : 'HEAD';
  const { findings, scannedFileCount } = scanGitTreeForCorruption(process.cwd(), ref);
  if (findings.length) {
    console.error(`corruption scan failed (${findings.length} finding(s) at ref ${ref}):\n${findings.map((finding) => `${finding.file}:${finding.line}: ${finding.kind}: ${finding.excerpt}`).join('\n')}`);
    process.exit(1);
  }
  console.log(`corruption scan passed: ${scannedFileCount} git-tree files inspected at ${ref} — zero BOM/mojibake/bare-SQL/regex-redirect findings`);
}

if ((process.argv[1] ? pathToFileURL(path.resolve(process.argv[1])).href : undefined) === import.meta.url) {
  main();
}
