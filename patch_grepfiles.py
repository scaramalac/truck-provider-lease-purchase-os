import io

# 1. run-scan.mjs: add gitGrepFilesAt helper after gitGrepAt
p = 'lane-evidence/anomaly-watcher/run-scan.mjs'
src = io.open(p, encoding='utf8').read()
anchor = "  if (cacheable && (result.ok || result.status === 1)) diskCacheSet('git', key, value);\n  return value;\n}"
assert anchor in src, 'gitGrepAt tail anchor missing'
helper = anchor + '''

// Files-only variant: git grep -l emits one <rev>:<path> line per matching file instead of one
// line per matching line. For sha-reference probes over lane-evidence (canon cites shas densely),
// line-mode output exceeded the 64MB spawn buffer and the probe failed ENOBUFS for three consecutive
// scans — a standing detection blind spot. Path-only consumers get identical path sets from -l at
// a tiny fraction of the output volume. Returns deduped repo-relative paths.
function gitGrepFilesAt(ref, pattern, roots) {
  const key = `grepfiles:${ref}:${pattern}:${roots.join('|')}`;
  const cacheable = immutableShaRef(ref);
  if (cacheable) {
    const cached = diskCacheGet('git', key);
    if (cached.hit) return cached.value;
    const reuse = reusableTipSources.get(ref);
    if (reuse && ![...reuse.changedFiles].some((file) => roots.some((root) => file === root || file.startsWith(`${root}/`)))) {
      const reused = diskCacheGet('git', `grepfiles:${reuse.prior}:${pattern}:${roots.join('|')}`);
      if (reused.hit) {
        diskCacheSet('git', key, reused.value);
        return reused.value;
      }
    }
  }
  const result = git(['grep', '-l', '-E', pattern, ref, '--', ...roots], { allowFailure: true });
  let value;
  if (result.ok) {
    const prefix = `${ref}:`;
    value = [...new Set(lines(result.stdout).map((line) => line.startsWith(prefix) ? line.slice(prefix.length) : line.replace(/^[^:]+:/, '')).filter(Boolean))];
  }
  else if (result.status === 1) value = [];
  else {
    scanErrors.push({ scan: `git-grep-files:${pattern}`, error: result.stderr || `status ${result.status}` });
    value = [];
  }
  if (cacheable && (result.ok || result.status === 1)) diskCacheSet('git', key, value);
  return value;
}'''
src = src.replace(anchor, helper, 1)
io.open(p, 'w', encoding='utf8', newline='').write(src)
print('run-scan patched')

# 2. scan-batch-candidate-state.mjs: convert 4 path-only callsites
p2 = 'lane-evidence/anomaly-watcher/scan-batch-candidate-state.mjs'
s2 = io.open(p2, encoding='utf8').read()

# callsite 1: syntheticSweepReferencePathsBatch (regex-extraction form)
old1 = """const syntheticSweepReferencePathsBatch = syntheticSweepShaBatch ? Array.from(new Set(gitGrepAt(ref, syntheticSweepShaBatch, ['lane-evidence']).map((line) => {
    const match = line.match(/^[^:]+:([^:]+):\d+:/);
    return match ? match[1] : null;
  }).filter(Boolean))) : [];"""
new1 = "const syntheticSweepReferencePathsBatch = syntheticSweepShaBatch ? gitGrepFilesAt(ref, syntheticSweepShaBatch, ['lane-evidence']) : [];"
assert old1 in s2, 'callsite1 missing'
s2 = s2.replace(old1, new1, 1)

# callsite 2: batchV2ReferencePaths (split form)
old2 = "const batchV2ReferencePaths = Array.from(new Set(gitGrepAt(ref, batchV2Short, ['lane-evidence']).map((line) => line.split(':')[1]).filter((file) => file && file.endsWith('.md'))));"
new2 = "const batchV2ReferencePaths = gitGrepFilesAt(ref, batchV2Short, ['lane-evidence']).filter((file) => file.endsWith('.md'));"
assert old2 in s2, 'callsite2 missing'
s2 = s2.replace(old2, new2, 1)

# callsite 3: heavyReferencePaths (split form)
old3 = "const heavyReferencePaths = Array.from(new Set(gitGrepAt(ref, short(batchV2LandedMergeSha), ['lane-evidence']).map((line) => line.split(':')[1]).filter((file) => file && file.endsWith('.md'))));"
new3 = "const heavyReferencePaths = gitGrepFilesAt(ref, short(batchV2LandedMergeSha), ['lane-evidence']).filter((file) => file.endsWith('.md'));"
assert old3 in s2, 'callsite3 missing'
s2 = s2.replace(old3, new3, 1)

# callsite 4: emitterReferenceFiles (regex-extraction form)
old4 = """const emitterReferenceFiles = emitterSha256 ? Array.from(new Set(gitGrepAt(ref, emitterSha256.slice(0, 16), ['lane-evidence']).map((line) => {
        const match = line.match(/^[^:]+:([^:]+):\d+:/);
        return match ? match[1] : null;
      }).filter(Boolean))) : [];"""
new4 = "const emitterReferenceFiles = emitterSha256 ? gitGrepFilesAt(ref, emitterSha256.slice(0, 16), ['lane-evidence']) : [];"
assert old4 in s2, 'callsite4 missing'
s2 = s2.replace(old4, new4, 1)

# ensure gitGrepFilesAt is destructured/available — check how gitGrepAt arrives
assert 'gitGrepAt,' in s2 or 'gitGrepAt}' in s2 or 'gitGrepAt\n' in s2, 'gitGrepAt destructure not found'
io.open(p2, 'w', encoding='utf8', newline='').write(s2)
print('batch-candidate patched')
