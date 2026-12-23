import io

p = 'lane-evidence/anomaly-watcher/run-scan.mjs'
s = io.open(p, encoding='utf-8').read()

# 1. Insert blob-index infrastructure before readFileAt definition.
needle = 'function readFileAt(ref, file) {'
assert needle in s

infra = '''// Blob-keyed content cache: post-reset the index exactly matches the working tree, so
// `git ls-files --stage` yields every tracked file's blob sha in ONE spawn without reading
// any file content. Content is then cached by blob sha across scans — unchanged canon files
// are never re-read from disk. This attacks the canon-content treadmill at the fastpath,
// which previously re-read ~8.7k working-tree files every scan. Safety: if the tree is dirty
// (reset failed or mid-scan mutation), blob fastpath is disabled and behavior reverts to
// plain disk reads, because index shas can diverge from working-tree content when dirty.
let worktreeBlobMap = null;
let blobFastpathEnabled = false;
function initWorktreeBlobIndex() {
  worktreeBlobMap = new Map();
  blobFastpathEnabled = false;
  try {
    const ls = git(['ls-files', '--stage'], { allowFailure: true, timeout: 60000 });
    if (!ls.ok) return;
    for (const line of lines(ls.stdout)) {
      const match = line.match(/^\\d+\\s+([0-9a-f]{40})\\s+\\d+\\t(.+)$/);
      if (match) worktreeBlobMap.set(match[2], match[1]);
    }
    const dirty = git(['diff', '--quiet', 'HEAD', '--'], { allowFailure: true, timeout: 30000 });
    blobFastpathEnabled = dirty.ok && dirty.status === 0;
  } catch { /* blob fastpath simply stays disabled */ }
}

'''
s = s.replace(needle, infra + needle, 1)

# 2. Wire blob cache into the fastpath inside readFileAt.
old_fastpath = '''  if (ref === scanHeadSha() && !file.includes('..')) {
    try {
      const fp = path.join(process.cwd(), file);
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        rfStats.fastpath++;
        const v = fs.readFileSync(fp, 'utf8');
        readFileAtCache.set(key, v);
        return v;
      }
      readFileAtCache.set(key, null);
      return null;
    } catch (e) { /* fall through to git path */ }
  }'''
assert old_fastpath in s
new_fastpath = '''  if (ref === scanHeadSha() && !file.includes('..')) {
    try {
      const fp = path.join(process.cwd(), file);
      if (blobFastpathEnabled && worktreeBlobMap) {
        const blobSha = worktreeBlobMap.get(file);
        if (blobSha) {
          const blobHit = diskCacheGet('blob', blobSha);
          if (blobHit.hit) {
            rfStats.diskHit++;
            readFileAtCache.set(key, blobHit.value);
            return blobHit.value;
          }
        }
      }
      if (fs.existsSync(fp) && fs.statSync(fp).isFile()) {
        rfStats.fastpath++;
        const v = fs.readFileSync(fp, 'utf8');
        readFileAtCache.set(key, v);
        if (blobFastpathEnabled && worktreeBlobMap) {
          const blobSha = worktreeBlobMap.get(file);
          if (blobSha) diskCacheSet('blob', blobSha, v);
        }
        return v;
      }
      readFileAtCache.set(key, null);
      return null;
    } catch (e) { /* fall through to git path */ }
  }'''
s = s.replace(old_fastpath, new_fastpath, 1)

# 3. Invoke init after the anchor reset. Find the reset/fetch sequence near scan start.
anchor = "if (!fetch.ok) scanErrors.push({ scan: 'fetch', error: fetch.stderr || 'fetch failed' });"
assert anchor in s
s = s.replace(anchor, anchor + '\ninitWorktreeBlobIndex();', 1)

io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('blob cache wired')
