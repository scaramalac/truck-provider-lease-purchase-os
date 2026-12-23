import io
p = 'lane-evidence/anomaly-watcher/run-scan.mjs'
src = io.open(p, encoding='utf8').read()

helper = '''
// End-of-scan self-sweep: every git spawn in this scan is synchronous (execFileSync), so when
// execution reaches this point no scan child can still be running. Any *.lock in THIS worktree's
// own gitdir is therefore litter by construction — no age filter needed, unlike the cross-lane
// sweep where foreign live operations must be respected. This closes the blind spot found
// 2026-12-23: scan-spawned index refreshes died mid-write, littered index.lock, and blocked the
// lane's own publish for a full cycle because the start-of-scan sweep cannot see the future.
function sweepOwnWorktreeLocks() {
  try {
    const gitDirRaw = execFileSync('git', ['rev-parse', '--git-dir'], { cwd: repo, encoding: 'utf8', timeout: 10000 }).trim();
    const dir = path.resolve(repo, gitDirRaw);
    const candidates = [];
    try {
      for (const entry of fs.readdirSync(dir)) if (entry.endsWith('.lock')) candidates.push(path.join(dir, entry));
    } catch { /* unreadable — nothing to sweep */ }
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
        fs.unlinkSync(lockPath);
        scanErrors.push({
          scan: 'lock-hygiene-self',
          error: `removed own-scan git lock litter ${lockPath} — synchronous-spawn invariant proves no live holder; loud disclosure because lock deletion mutates shared state`
        });
      } catch { /* vanished — fine */ }
    }
  } catch { /* git-dir resolution failed — nothing to sweep */ }
}

'''
anchor = 'const severityCounts = findings.reduce('
assert anchor in src, 'anchor missing'
assert 'sweepOwnWorktreeLocks' not in src, 'already applied'
src = src.replace(anchor, helper + 'sweepOwnWorktreeLocks();\n\n' + anchor, 1)
io.open(p, 'w', encoding='utf8', newline='').write(src)
print('patched')
