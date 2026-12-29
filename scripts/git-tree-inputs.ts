import { execFileSync } from 'node:child_process';

// Generic git-tree input machinery — the H-1 hermeticity pattern generalized for any scan.
// CTO SH-2 binding doctrine: scans measure the canon tree, never the working tree.
// Inputs are enumerated via git ls-tree at the scanned ref and content-read from git
// blobs through a single cat-file --batch process. Fail-loud at every boundary:
// enumeration failure, vacuous input surface, truncated or missing batch content all
// throw rather than scan a partial surface. Working-tree scanning is not a ratified
// gating mode.

export type GitTreeFileInputs = {
  ref: string;
  files: string[];
  contents: Map<string, string>;
  blobShas: Map<string, string>;
};

function gitOutput(root: string, args: string[]): Buffer {
  return execFileSync('git', ['-C', root, ...args], { maxBuffer: 512 * 1024 * 1024 }) as unknown as Buffer;
}

export function readGitTreeFiles(root: string, options: { ref?: string; pathspec?: string[]; filter?: (file: string) => boolean } = {}): GitTreeFileInputs {
  const ref = options.ref ?? 'HEAD';
  const pathspec = options.pathspec ?? [];
  const args = ['ls-tree', '-r', ref, ...(pathspec.length ? ['--', ...pathspec] : [])];
  let listing: string;
  try {
    listing = gitOutput(root, args).toString('utf8');
  } catch (error) {
    throw new Error(`git-tree input enumeration failed at ${ref} — scan requires a git tree (fail-loud; working-tree scanning is not a ratified gating mode). (${String((error as Error)?.message ?? error).slice(0, 200)})`);
  }
  const entries = listing.split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => {
      const tab = line.indexOf('\t');
      const meta = line.slice(0, tab).split(' ');
      return { blobSha: meta[2]!, file: line.slice(tab + 1), type: meta[1]! };
    })
    .filter((entry) => entry.type === 'blob')
    .filter((entry) => (options.filter ? options.filter(entry.file) : true))
    .sort((left, right) => left.file.localeCompare(right.file));
  if (!entries.length) {
    throw new Error(`git-tree input enumeration at ${ref} yielded zero inputs — refusing to scan a vacuous input surface (fail-loud; a silent empty scan would fabricate green)`);
  }
  const uniqueShas = [...new Set(entries.map((entry) => entry.blobSha))];
  let batchOut: Buffer;
  try {
    batchOut = execFileSync('git', ['-C', root, 'cat-file', '--batch'], {
      input: Buffer.from(`${uniqueShas.join('\n')}\n`, 'utf8'),
      maxBuffer: 512 * 1024 * 1024
    }) as unknown as Buffer;
  } catch (error) {
    throw new Error(`git-tree input read failed: cat-file --batch errored at ${ref} — refusing partial input surface (fail-loud). (${String((error as Error)?.message ?? error).slice(0, 200)})`);
  }
  const blobs = new Map<string, string>();
  let offset = 0;
  for (const sha of uniqueShas) {
    const headerEnd = batchOut.indexOf(0x0a, offset);
    if (headerEnd === -1) throw new Error(`git-tree input read failed: truncated batch header for ${sha} — refusing partial input surface`);
    const parts = batchOut.slice(offset, headerEnd).toString('utf8').split(' ');
    if (parts[1] !== 'blob') throw new Error(`git-tree input read failed: ${sha} not a blob — refusing partial input surface`);
    const size = Number.parseInt(parts[2]!, 10);
    const contentStart = headerEnd + 1;
    if (contentStart + size > batchOut.length) throw new Error(`git-tree input read failed: truncated batch content for ${sha} — refusing partial input surface`);
    blobs.set(sha, batchOut.slice(contentStart, contentStart + size).toString('utf8'));
    offset = contentStart + size + 1;
  }
  const files: string[] = [];
  const contents = new Map<string, string>();
  const blobShas = new Map<string, string>();
  for (const entry of entries) {
    const text = blobs.get(entry.blobSha);
    if (text === undefined) throw new Error(`git-tree input read failed: blob for ${entry.file} absent from batch output — refusing partial input surface`);
    files.push(entry.file);
    contents.set(entry.file, text);
    blobShas.set(entry.file, entry.blobSha);
  }
  return { ref, files, contents, blobShas };
}

export type GitTreeListingEntry = {
  file: string;
  blobSha: string;
  sizeBytes: number;
};

// Listing-with-sizes variant for scans that prefilter by size and read content only
// for a small candidate set (e.g. artifact-size scans). One ls-tree spawn total —
// replaces per-file cat-file stat spawns. Same fail-loud doctrine: enumeration
// failure or vacuous surface throws.
export function readGitTreeListing(root: string, options: { ref?: string; pathspec?: string[]; filter?: (file: string) => boolean } = {}): { ref: string; entries: GitTreeListingEntry[] } {
  const ref = options.ref ?? 'HEAD';
  const pathspec = options.pathspec ?? [];
  const args = ['ls-tree', '-r', '-l', ref, ...(pathspec.length ? ['--', ...pathspec] : [])];
  let listing: string;
  try {
    listing = gitOutput(root, args).toString('utf8');
  } catch (error) {
    throw new Error(`git-tree listing enumeration failed at ${ref} — scan requires a git tree (fail-loud; working-tree scanning is not a ratified gating mode). (${String((error as Error)?.message ?? error).slice(0, 200)})`);
  }
  const entries = listing.split('\n')
    .map((line) => line.trimEnd())
    .filter((line) => line.length > 0)
    .map((line) => {
      const tab = line.indexOf('\t');
      // ls-tree -l right-aligns the size column with space padding — split on
      // whitespace runs, not single spaces, or padded entries misalign.
      const meta = line.slice(0, tab).trim().split(/\s+/);
      return { blobSha: meta[2]!, sizeBytes: Number.parseInt(meta[3]!, 10), file: line.slice(tab + 1), type: meta[1]! };
    })
    .filter((entry) => entry.type === 'blob')
    .filter((entry) => Number.isFinite(entry.sizeBytes))
    .filter((entry) => (options.filter ? options.filter(entry.file) : true))
    .map((entry) => ({ file: entry.file, blobSha: entry.blobSha, sizeBytes: entry.sizeBytes }))
    .sort((left, right) => left.file.localeCompare(right.file));
  if (!entries.length) {
    throw new Error(`git-tree listing enumeration at ${ref} yielded zero inputs — refusing to scan a vacuous input surface (fail-loud; a silent empty scan would fabricate green)`);
  }
  return { ref, entries };
}

// Binary blob read by object sha — fail-loud: any read failure throws rather than
// silently skipping the object (a skipped object is an unscanned input surface).
export function readGitBlob(root: string, blobSha: string, maxBytes: number): Buffer {
  try {
    return execFileSync('git', ['-C', root, 'cat-file', 'blob', blobSha], { encoding: 'buffer', maxBuffer: maxBytes + 1024 }) as unknown as Buffer;
  } catch (error) {
    throw new Error(`git-tree blob read failed for ${blobSha} — refusing partial input surface (fail-loud). (${String((error as Error)?.message ?? error).slice(0, 200)})`);
  }
}
