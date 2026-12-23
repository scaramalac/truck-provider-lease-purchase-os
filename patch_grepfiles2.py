import io
# pass gitGrepFilesAt into batch-candidate context
p = 'lane-evidence/anomaly-watcher/run-scan.mjs'
src = io.open(p, encoding='utf8').read()
old = """scanBatchCandidateState(tips.integration, {"""
assert old in src
# find the context block — insert gitGrepFilesAt right after the opening
seg_start = src.index(old)
seg = src[seg_start:seg_start+400]
print('context head:', seg[:200])
