import io

p = 'lane-evidence/anomaly-watcher/run-scan.mjs'
s = io.open(p, encoding='utf-8').read()

# 1. Insert the sweep function before "function git(args, options = {}) {"
needle = 'function git(args, options = {}) {'
assert needle in s

sweep = r'''// Lock hygiene: timeout-killed git processes leave *.lock files in the gitdir, and in a
// linked-worktree arrangement (shared object store across lanes) one lane's timeout becomes
// every lane's outage. After any spawn timeout, sweep locks that are verifiably stale
// (age > 10 minutes — live git operations hold locks for seconds). Every removal is logged
// loudly into scanErrors because deleting locks is a mutation of shared state.
let lockSweepDone = false;
const lockHygieneEvents = [];
function sweepStaleGitLocks() {
  if (lockSweepDone) return;
  lockSweepDone = true;
  const minAgeMs = 10 * 60 * 1000;
  const nowMs = Date.now();
  const removed = [];
  try {
    const gitDirRaw = execFileSync('git', ['rev-parse', '--git-dir'], { cwd: repo, encoding: 'utf8', timeout: 10000 }).trim();
    const commonRaw = execFileSync('git', ['rev-parse', '--git-common-dir'], { cwd: repo, encoding: 'utf8', timeout: 10000 }).trim();
    const dirs = new Set([path.resolve(repo, gitDirRaw), path.resolve(repo, commonRaw)]);
    for (const dir of dirs) {
      const candidates = [];
      try {
        for (const entry of fs.readdirSync(dir)) if (entry.endsWith('.lock')) candidates.push(path.join(dir, entry));
      } catch { /* unreadable dir — nothing to sweep */ }
      const refsRoot = path.join(dir, 'refs');
      try {
        const walk = (d) => {
          for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
            const full = path.join(d, entry.name);
            if (entry.isDirectory()) walk(full);
            else if (entry.name.endsWith('.lock')) candidates.push(full);
          }
        };
        walk(refsRoot);
      } catch { /* no refs dir — fine */ }
      for (const lockPath of candidates) {
        try {
          const st = fs.statSync(lockPath);
          const ageMs = nowMs - st.mtimeMs;
          if (ageMs > minAgeMs) {
            fs.unlinkSync(lockPath);
            removed.push({ lock: lockPath, ageMinutes: Math.round(ageMs / 60000) });
          }
        } catch { /* vanished or unreadable — fine */ }
      }
    }
  } catch { /* git-dir resolution failed — nothing to sweep */ }
  for (const event of removed) {
    lockHygieneEvents.push(event);
    scanErrors.push({
      scan: 'lock-hygiene',
      error: `removed stale git lock ${event.lock} (age ${event.ageMinutes}m) — creator process timeout-killed; loud disclosure because lock deletion mutates shared state`
    });
  }
}

'''
s = s.replace(needle, sweep + needle, 1)

# 2. Wire the sweep into git()'s catch path — detect timeout-ish failures.
old_catch = '''  } catch (error) {
    if (traceGit) console.error(`[git:fail:${Date.now() - started}ms] ${args.join(' ')}`);
    const result = {
      ok: false,
      status: typeof error.status === 'number' ? error.status : -1,
      stdout: error.stdout ? String(error.stdout) : '',
      stderr: error.stderr ? String(error.stderr) : String(error.message || error)
    };
    if (!options.allowFailure) throw new Error(`git ${args.join(' ')} failed: ${result.stderr || result.stdout}`);
    return result;
  }'''
assert old_catch in s
new_catch = '''  } catch (error) {
    if (traceGit) console.error(`[git:fail:${Date.now() - started}ms] ${args.join(' ')}`);
    const result = {
      ok: false,
      status: typeof error.status === 'number' ? error.status : -1,
      stdout: error.stdout ? String(error.stdout) : '',
      stderr: error.stderr ? String(error.stderr) : String(error.message || error)
    };
    const timedOut = Boolean(error.killed) || /ETIMEDOUT|timed out/i.test(String(error.message || '')) || /ETIMEDOUT/i.test(result.stderr);
    if (timedOut) sweepStaleGitLocks();
    if (!options.allowFailure) throw new Error(`git ${args.join(' ')} failed: ${result.stderr || result.stdout}`);
    return result;
  }'''
s = s.replace(old_catch, new_catch, 1)

io.open(p, 'w', encoding='utf-8', newline='').write(s)
print('lock hygiene wired')
