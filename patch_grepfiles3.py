import io
p = 'lane-evidence/anomaly-watcher/run-scan.mjs'
src = io.open(p, encoding='utf8').read()
old = """scanBatchCandidateState(tips.integration, {
  git,
  lines,
  short,
  readFileAt,
  listFilesAt,
  isAncestor,
  commitParents,
  diffFileListBetween,
  diffFileListExcludingLaneEvidence,
  upsertFinding,
  positive,
  gitGrepAt,"""
new = """scanBatchCandidateState(tips.integration, {
  git,
  lines,
  short,
  readFileAt,
  listFilesAt,
  isAncestor,
  commitParents,
  diffFileListBetween,
  diffFileListExcludingLaneEvidence,
  upsertFinding,
  positive,
  gitGrepAt,
  gitGrepFilesAt,"""
assert old in src, 'invocation anchor missing'
assert src.count(old) == 1
src = src.replace(old, new, 1)
io.open(p, 'w', encoding='utf8', newline='').write(src)

# destructure in module
p2 = 'lane-evidence/anomaly-watcher/scan-batch-candidate-state.mjs'
s2 = io.open(p2, encoding='utf8').read()
old2 = """    upsertFinding,
    positive,
    gitGrepAt,
    parseNullSeparatedLog,"""
new2 = """    upsertFinding,
    positive,
    gitGrepAt,
    gitGrepFilesAt,
    parseNullSeparatedLog,"""
assert old2 in s2, 'destructure anchor missing'
s2 = s2.replace(old2, new2, 1)
io.open(p2, 'w', encoding='utf8', newline='').write(s2)
print('plumbing complete')
