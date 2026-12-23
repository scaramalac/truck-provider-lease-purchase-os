import io, re

src_path = 'lane-evidence/anomaly-watcher/run-scan.mjs'
s = io.open(src_path, encoding='utf-8').read()
lines = s.split('\n')

def extract_fn(src, name):
    m = re.search(r'^function ' + name + r'\(', src, re.M)
    assert m, name + ' not found'
    start = m.start()
    # find closing '\n}\n' at column 0 after start
    end = src.index('\n}\n', start) + 3
    return src[start:end], start, end

bodies = {}
order = ['scanForbiddenPatterns', 'scanSecurityAdjudicationState', 'scanSharedWorktreeObservation']
# extract in reverse document order so offsets stay valid
spans = []
for name in order:
    body, start, end = extract_fn(s, name)
    bodies[name] = body
    spans.append((start, end, name))
spans.sort(reverse=True)
for start, end, name in spans:
    s = s[:start] + s[end:]

# build the module
header = '''// Extracted from run-scan.mjs — extraction step 7 (final scan functions).
// scanForbiddenPatterns + scanSecurityAdjudicationState + scanSharedWorktreeObservation.

'''
mod = header
mod += bodies['scanForbiddenPatterns'].replace(
    'function scanForbiddenPatterns(ref) {',
    'export function scanForbiddenPatterns(ref, { gitGrepAt, positive, upsertFinding }) {')
mod += '\n\n'
mod += bodies['scanSecurityAdjudicationState'].replace(
    'function scanSecurityAdjudicationState(ref) {',
    'export function scanSecurityAdjudicationState(ref, { readFileAt, positive, upsertFinding }) {')
mod += '\n\n'
mod += bodies['scanSharedWorktreeObservation'].replace(
    'function scanSharedWorktreeObservation() {',
    'export function scanSharedWorktreeObservation({ git, lines, positive }) {')

io.open('lane-evidence/anomaly-watcher/scan-forensic-state.mjs', 'w', encoding='utf-8', newline='').write(mod)

# wire into monolith: import + call-site conversion
import_anchor = "import { scanValidationState } from './scan-validation-state.mjs';"
assert import_anchor in s
s = s.replace(import_anchor, import_anchor + "\nimport { scanForbiddenPatterns, scanSecurityAdjudicationState, scanSharedWorktreeObservation } from './scan-forensic-state.mjs';", 1)

call1 = 'scanForbiddenPatterns(tips.integration);'
assert call1 in s
s = s.replace(call1, 'scanForbiddenPatterns(tips.integration, { gitGrepAt, positive, upsertFinding });', 1)
call2 = 'scanSecurityAdjudicationState(tips.integration);'
assert call2 in s
s = s.replace(call2, 'scanSecurityAdjudicationState(tips.integration, { readFileAt, positive, upsertFinding });', 1)
# find the shared-worktree call site
m = re.search(r'^scanSharedWorktreeObservation\(\);', s, re.M)
assert m, 'worktree call site missing'
s = s[:m.start()] + 'scanSharedWorktreeObservation({ git, lines, positive });' + s[m.end():]

io.open(src_path, 'w', encoding='utf-8', newline='').write(s)
print('extracted; monolith lines now:', len(s.split('\n')))
