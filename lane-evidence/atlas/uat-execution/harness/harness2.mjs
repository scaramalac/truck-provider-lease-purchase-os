// UAT harness v2 - canon-runnable reproduction infrastructure for RC-freeze re-execution.
// Hardened per pluto uat-harness-v2-wiring-blueprint (shared-file patch plan section 2/3).
//
// Synthetic/nonproduction use only. Hard requirements enforced at runtime:
//  - no credentials in source: all secrets injected via environment variables
//  - database host must be loopback; mutating runs require a fresh rc-named disposable database
//  - beginUatRun() is the ONLY canonical entrypoint: it hard-requires commit/build/migration/
//    server-boundary proofs before any browser mutation, export probe, or committed SQL write
//  - MFA ciphertext never appears on a command line; TOTP is computed in-process
//  - no import-time configuration: utility imports never require browser-login secrets
// Probe-authoring rules (run-3 instrument repair, ariel cross-review observations):
//  - psqlProbe/psqlProbeAs execute via stdin pipeline: stdout-on-error may be PARTIAL
//    (statements preceding the failure). Treat stdout on error paths as diagnostic-only;
//    assertion extraction must prefer stderr.
//  - transaction control must be explicit (begin/rollback) or single-statement:
//    stdin-mode statements outside explicit transaction control commit individually.
import { chromium } from 'playwright';
import { execFileSync, execSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ---------- strict input helpers (blueprint section 2 item 4) ----------
export function assertUuid(value, label = 'value') {
  if (typeof value !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)) {
    throw new Error(`${label} is not a uuid: ${String(value).slice(0, 64)}`);
  }
  return value;
}
export function assertRunToken(value, label = 'token') {
  if (typeof value !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(value)) {
    throw new Error(`${label} is not a safe run token: ${String(value).slice(0, 64)}`);
  }
  return value;
}
// single-quote escaping for unavoidable SQL string literals
// REPO_ROOT is anchored to this script's location, never the caller cwd: harness2.mjs lives
// at lane-evidence/atlas/uat-execution/harness/ exactly four levels below the repository root
// of the checkout it belongs to. A cwd-dependent git rev-parse can silently anchor to a
// DIFFERENT checkout of the same project when invoked from the wrong working directory,
// which would measure provenance for a tree other than the one executing.
export const REPO_ROOT = (() => {
  const anchored = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', '..', '..');
  try {
    const verified = execFileSync('git', ['-C', anchored, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim().replace(/\//g, path.sep);
    if (path.resolve(verified) !== path.resolve(anchored)) {
      throw new Error(`script-anchored path ${anchored} is not the git toplevel ${verified} - harness must run from its own checkout`);
    }
    return anchored;
  } catch (e) {
    if (String(e && e.message || e).includes('not the git toplevel')) throw e;
    return anchored;
  }
})();

export function sqlLiteral(value) {
  return "'" + String(value).replace(/'/g, "''") + "'";
}

export function portableEvidencePath(filePath) {
  const resolved = path.resolve(filePath);
  const rel = path.relative(REPO_ROOT, resolved);
  if (rel && rel !== '..' && !rel.startsWith('..' + path.sep) && !path.isAbsolute(rel)) {
    return rel.split(path.sep).join('/');
  }
  return '[host-local-file:' + path.basename(resolved) + ']';
}

// ---------- configuration (blueprint item 14: parameterize everything) ----------
export function config() {
  const e = process.env;
  const errors = [];
  const cfg = {
    baseUrl: e.UAT_BASE_URL || 'http://127.0.0.1:3110',
    dbName: e.UAT_DB_NAME || '',
    dbHost: e.UAT_DB_HOST || 'localhost',
    dbUser: e.UAT_DB_USER || 'lpos',
    psqlBin: e.UAT_PSQL_BIN || 'psql',
    pgPassword: e.PGPASSWORD || '',
    contractorDatabaseUrl: e.UAT_CONTRACTOR_DATABASE_URL || e.DATABASE_URL_CONTRACTOR || '',
    authSecret: e.AUTH_SECRET || '',
    outputDir: e.UAT_OUTPUT_DIR,
    shotsDir: e.UAT_SHOTS_DIR || '',
    ownerEmail: e.UAT_OWNER_EMAIL || 'info@truckprovider.com',
    contractorEmail: e.UAT_CONTRACTOR_EMAIL || 'synthetic.contractor1@example.invalid',
    controllerEmail: e.UAT_CONTROLLER_EMAIL || 'synthetic.controller@example.invalid',
    rcSha: e.UAT_RC_SHA || '',
    attestationPath: e.REQUEST_ENV_ATTESTATION_OUTPUT || path.join(REPO_ROOT, '.deployment-attestation/request-server-environment.json'),
  };
  cfg.ownerPw = e.UAT_OWNER_PW || (e.UAT_OWNER_PW_FILE ? fs.readFileSync(e.UAT_OWNER_PW_FILE, 'utf8').trim() : '');
  cfg.contractorPw = e.UAT_CONTRACTOR_PW || (e.UAT_CONTRACTOR_PW_FILE ? fs.readFileSync(e.UAT_CONTRACTOR_PW_FILE, 'utf8').trim() : '');
  cfg.controllerPw = e.UAT_CONTROLLER_PW || (e.UAT_CONTROLLER_PW_FILE ? fs.readFileSync(e.UAT_CONTROLLER_PW_FILE, 'utf8').trim() : '');
  if (!cfg.dbName) errors.push('UAT_DB_NAME is required (no default - forces explicit target selection)');
  if (!cfg.pgPassword) errors.push('PGPASSWORD environment variable is required');
  if (!/^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?/.test(cfg.baseUrl)) errors.push('UAT_BASE_URL must be loopback');
  if (!/^(localhost|127\.0\.0\.1)$/.test(cfg.dbHost)) errors.push('UAT_DB_HOST must be loopback');
  if (errors.length) throw new Error('UAT harness configuration invalid:\n - ' + errors.join('\n - '));
  return cfg;
}

let CFG = null;
export function cfg() { if (!CFG) CFG = config(); return CFG; }

// ---------- db helpers (blueprint: execFileSync, no shell interpolation) ----------
export function psql(sql, db) {
  const c = cfg();
  const target = db || c.dbName;
  const out = execFileSync(c.psqlBin, ['-h', c.dbHost, '-U', c.dbUser, '-d', target, '-At', '-c', sql], {
    env: { ...process.env, PGPASSWORD: c.pgPassword },
    maxBuffer: 32 * 1024 * 1024,
  });
  return out.toString().trim();
}

// system-actor RLS context query; returns data rows only (strips BEGIN/set_config noise)
// psqlProbe: non-throwing psql execution for negative-path probes. Returns exit status and
// separated stdout/stderr so drivers can assert exact rejection semantics instead of crashing.
export function psqlProbe(sqlText) {
  const c = cfg();
  try {
    // RUN-3 instrument repair (G14 vacuity class, run-2 attribution): SQL is piped via
    // stdin, never `-c`. `psql -c` sends multi-statement input as ONE simple-query
    // message — only the LAST statement's result reaches stdout, so any probe relying
    // on mid-transaction SELECT visibility measured vacuously (incapable of passing
    // regardless of product behavior — byte-exact-confirmed in run-2 attribution).
    // Stdin execution evaluates statements individually in one session: every result
    // reaches stdout, and transaction scoping (begin/rollback) is preserved.
    // ON_ERROR_STOP=1 restores `-c`-equivalent abort semantics: first error terminates
    // the session nonzero instead of silently continuing past a failed statement.
    const stdout = execFileSync(c.psqlBin, ['-h', c.dbHost, '-U', c.dbUser, '-d', c.dbName, '-At', '-v', 'ON_ERROR_STOP=1'], { encoding: 'utf8', input: sqlText, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PGPASSWORD: c.pgPassword } });
    return { ok: true, status: 0, stdout, stderr: '' };
  } catch (e) {
    return { ok: false, status: e.status == null ? -1 : e.status, stdout: (e.stdout || '').toString(), stderr: (e.stderr || '').toString() };
  }
}

// Lane-specific connection helpers for fixture arrangement that must execute under a
// registered runtime actor role after migration 0223. The database name is always rebound
// to the disposable UAT database; credentials stay in the child-process environment and
// are never printed or written to evidence.
export function databaseUrlForTarget(databaseUrl, dbName) {
  const url = new URL(databaseUrl);
  url.pathname = '/' + dbName;
  return url.toString();
}
function laneConnection(databaseUrl, db) {
  const c = cfg();
  const url = new URL(databaseUrl);
  if (!/^(localhost|127\.0\.0\.1)$/.test(url.hostname)) throw new Error('lane database URL host must be loopback');
  const target = db || c.dbName;
  const args = ['-h', url.hostname, '-U', decodeURIComponent(url.username), '-d', target];
  if (url.port) args.push('-p', url.port);
  args.push('-At');
  return { args, password: decodeURIComponent(url.password || '') };
}
export function psqlAs(sql, databaseUrl, db) {
  const c = cfg();
  const conn = laneConnection(databaseUrl, db);
  const out = execFileSync(c.psqlBin, [...conn.args, '-c', sql], {
    env: { ...process.env, PGPASSWORD: conn.password },
    maxBuffer: 32 * 1024 * 1024,
  });
  return out.toString().trim();
}
export function psqlProbeAs(sqlText, databaseUrl, db) {
  const c = cfg();
  const conn = laneConnection(databaseUrl, db);
  try {
    // RUN-3 instrument repair: stdin pipeline, never `-c` — same vacuity class as
    // psqlProbe (multi-statement simple-query returns only the last result).
    const stdout = execFileSync(c.psqlBin, [...conn.args, '-v', 'ON_ERROR_STOP=1'], { encoding: 'utf8', input: sqlText, stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, PGPASSWORD: conn.password } });
    return { ok: true, status: 0, stdout, stderr: '' };
  } catch (e) {
    return { ok: false, status: e.status == null ? -1 : e.status, stdout: (e.stdout || '').toString(), stderr: (e.stderr || '').toString() };
  }
}

export function sysq(sql) {
  const raw = psql(`begin; select set_config('app.actor_type','system',true); ${sql}`);
  return raw.split(/\r?\n/).filter(l => {
    const t = l.trim();
    return t && t !== 'BEGIN' && t !== 'system' && !t.startsWith('set_config');
  });
}

function sha256Utf8(text) {
  return crypto.createHash('sha256').update(text, 'utf8').digest('hex');
}
function sha256File(filePath) {
  return sha256Utf8(fs.readFileSync(filePath, 'utf8'));
}

// ---------- migration manifest verification (blueprint section 3) ----------
// Exact one-to-one filename + sha256 comparison using the same UTF-8 semantics as scripts/migrate.ts.
export function verifyMigrationManifest() {
  const migrationDir = path.join(REPO_ROOT, 'db', 'migrations');
  const files = fs.readdirSync(migrationDir).filter(f => f.endsWith('.sql')).sort();
  const planned = files.map(f => ({ filename: f, sha256: sha256File(path.join(migrationDir, f)) }));
  const appliedRows = sysq('select filename, sha256 from schema_migrations order by filename;')
    .map(r => r.split('|')).filter(parts => parts.length === 2)
    .map(([filename, sha256]) => ({ filename: filename.trim(), sha256: sha256.trim() }));
  const mismatches = [];
  const plannedByName = new Map(planned.map(m => [m.filename, m.sha256]));
  const appliedByName = new Map();
  for (const row of appliedRows) {
    if (appliedByName.has(row.filename)) mismatches.push(`duplicate applied filename ${row.filename}`);
    appliedByName.set(row.filename, row.sha256);
  }
  for (const p of planned) {
    if (!appliedByName.has(p.filename)) mismatches.push(`planned migration not applied: ${p.filename}`);
    else if (appliedByName.get(p.filename) !== p.sha256) mismatches.push(`hash mismatch: ${p.filename}`);
  }
  for (const a of appliedRows) {
    if (!plannedByName.has(a.filename)) mismatches.push(`applied migration missing from canon: ${a.filename}`);
  }
  const manifestSha256 = sha256Utf8(planned.map(m => `${m.filename}:${m.sha256}`).join('\n'));
  return {
    plannedCount: planned.length,
    appliedCount: appliedRows.length,
    exactMatch: mismatches.length === 0,
    mismatches,
    migrationHead: planned.length ? planned[planned.length - 1].filename : '',
    manifestSha256,
  };
}

// ---------- measured environment metadata ----------
export function measureEnvironment(extra = {}) {
  const c = cfg();
  let commit = '';
  try { commit = execSync('git -C ' + JSON.stringify(REPO_ROOT) + ' rev-parse HEAD').toString().trim(); } catch {}
  let dirty = '';
  try { dirty = execSync('git -C ' + JSON.stringify(REPO_ROOT) + ' status --porcelain').toString().trim() ? 'dirty' : 'clean'; } catch {}
  let branch = '';
  try { branch = execSync('git -C ' + JSON.stringify(REPO_ROOT) + ' rev-parse --abbrev-ref HEAD').toString().trim(); } catch {}
  let buildId = '';
  try { buildId = fs.readFileSync(path.join(REPO_ROOT, '.next', 'BUILD_ID'), 'utf8').trim(); } catch {}
  let playwrightVersion = '';
  try { playwrightVersion = JSON.parse(fs.readFileSync(path.join(REPO_ROOT, 'node_modules', 'playwright', 'package.json'), 'utf8')).version || ''; } catch {}
  return {
    commit,
    treeState: dirty,
    branch,
    nodeVersion: process.version,
    platform: process.platform + '/' + process.arch,
    baseUrl: c.baseUrl,
    dbName: c.dbName,
    buildId,
    playwrightVersion,
    measuredAt: new Date().toISOString(),
    ...extra,
  };
}

// ---------- certified-unit overlay measurement (branch-(c) owner decision 2026-12-19) ----------
// The certified unit is pin tree + hash-bound declared overlay. The declaration's proper home is
// the freeze journal's hash-chained declaredOverlayManifest fact — never an env var (operator-
// mutable). This measurement independently recomputes porcelain state and file bytes: it measures
// reality against the declaration; it never trusts the declaration.
// Fail-closed everywhere: absent journal => null (legacy literal-clean semantics apply); present
// journal with absent/malformed manifest => verified:false with reason (never default-permissive).
export function measureCertifiedUnitOverlay() {
  const journalPath = path.join(REPO_ROOT, 'scratch', 'freeze-journal.json');
  if (!fs.existsSync(journalPath)) return null;
  const out = {
    journalPath,
    present: true,
    verified: false,
    membershipExact: false,
    hashesExact: false,
    declaredCount: 0,
    measuredNonScratchCount: 0,
    scratchEntriesExcluded: 0,
    membershipMissing: [],
    membershipExtra: [],
    hashMismatches: [],
    reason: '',
  };
  let manifest = null;
  try {
    const journal = JSON.parse(fs.readFileSync(journalPath, 'utf8'));
    const entries = Array.isArray(journal.entries) ? journal.entries : [];
    const manifestEntries = entries.filter(e => e && e.key === 'declaredOverlayManifest');
    if (manifestEntries.length === 0) {
      out.reason = 'journal present but declaredOverlayManifest fact absent — no certified-unit declaration exists to measure against';
      return out;
    }
    // most recent declaration is the current one; the hash chain makes every entry immutable,
    // and post-execution oracle comparison consumes this same journal.
    manifest = manifestEntries[manifestEntries.length - 1].value;
    if (!Array.isArray(manifest) || manifest.length === 0
        || !manifest.every(m => m && typeof m.path === 'string' && typeof m.sha256 === 'string' && /^[0-9a-f]{64}$/.test(m.sha256))) {
      out.reason = 'declaredOverlayManifest malformed — fail-closed';
      return out;
    }
  } catch (e) {
    out.reason = 'journal unreadable/unparseable: ' + String(e && e.message || e).slice(0, 120) + ' — fail-closed';
    return out;
  }
  out.declaredCount = manifest.length;
  // full untracked enumeration: -uall expands untracked directories (default porcelain collapses
  // them — a directory of hostile content would read as one entry).
  let porcelain = '';
  try {
    porcelain = execSync('git -C ' + JSON.stringify(REPO_ROOT) + ' status --porcelain --untracked-files=all').toString();
  } catch (e) {
    out.reason = 'git status enumeration failed: ' + String(e && e.message || e).slice(0, 120) + ' — fail-closed';
    return out;
  }
  const measured = [];
  for (const line of porcelain.split('\n')) {
    if (!line.trim()) continue;
    let p = line.slice(3);
    const arrow = p.indexOf(' -> ');
    if (arrow !== -1) p = p.slice(arrow + 4);
    p = p.trim();
    if (p.startsWith('"') && p.endsWith('"')) p = p.slice(1, -1);
    if (!p) continue;
    if (p === 'scratch' || p.startsWith('scratch/')) { out.scratchEntriesExcluded++; continue; }
    measured.push(p);
  }
  out.measuredNonScratchCount = measured.length;
  const declaredPaths = manifest.map(m => m.path).sort();
  const measuredSorted = [...measured].sort();
  out.membershipMissing = declaredPaths.filter(p => !measuredSorted.includes(p));
  out.membershipExtra = measuredSorted.filter(p => !declaredPaths.includes(p));
  out.membershipExact = out.membershipMissing.length === 0 && out.membershipExtra.length === 0;
  // per-file content verification — byte-exact hashing, independent of git's view
  let allHash = true;
  for (const m of manifest) {
    let actual = '';
    try {
      actual = crypto.createHash('sha256').update(fs.readFileSync(path.join(REPO_ROOT, m.path))).digest('hex');
    } catch (e) {
      actual = 'UNREADABLE:' + String(e && e.message || e).slice(0, 60);
    }
    if (actual !== m.sha256) {
      allHash = false;
      out.hashMismatches.push({ path: m.path, declared: m.sha256, measured: actual });
    }
  }
  out.hashesExact = allHash;
  out.verified = out.membershipExact && out.hashesExact;
  if (!out.verified) out.reason = 'certified-unit mismatch — membership or content divergence from the declared overlay';
  return out;
}

// ---------- beginUatRun: the ONLY canonical driver entrypoint (blueprint section 2 item 5 / section 3) ----------
// ARMAN-CI-CN-1: rc-database-name validation is compositional, never shape-only.
// Two admitted forms, each validated for what it claims:
//   compositional (binding executions): lease_purchase_os_rc_<pin8>_<runtag12>
//     — pin8 must equal rcSha.slice(0,8); runtag12 must equal the first 12
//     hex of the hyphen-stripped runId. anything less lets a database pose as
//     belonging to an execution it has no relationship with.
//   legacy (pre-binding rehearsal): lease_purchase_os_rc_<hex8-40>
//     — the hex portion must be a genuine prefix of rcSha (the original
//     shape-only regex never even checked that).
// exported pure so positive controls exercise the exact production logic.
export function validateRcDbName(dbName, rcSha, runId) {
  const comp = /^lease_purchase_os_rc_([0-9a-f]{8})_([0-9a-f]{12})$/.exec(dbName);
  if (comp) {
    if (!rcSha || comp[1] !== rcSha.slice(0, 8)) {
      return `compositional db name pin component '${comp[1]}' does not match UAT_RC_SHA prefix '${(rcSha || '').slice(0, 8)}' — database does not belong to this commit`;
    }
    if (!runId || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(runId)) {
      return 'compositional db name requires UAT_RUN_ID set (lowercase uuid) — the runtag must derive from the single execution identity';
    }
    const expected = runId.replace(/-/g, '').slice(0, 12);
    if (comp[2] !== expected) {
      return `compositional db name runtag '${comp[2]}' does not derive from UAT_RUN_ID (expected '${expected}') — database identity and execution identity are not the same run`;
    }
    return null;
  }
  const legacy = /^lease_purchase_os_rc_([0-9a-f]{8,40})$/.exec(dbName);
  if (legacy) {
    if (!rcSha || rcSha.slice(0, legacy[1].length) !== legacy[1]) {
      return `legacy db name hex '${legacy[1]}' is not a prefix of UAT_RC_SHA — database does not belong to this commit`;
    }
    return null;
  }
  return `mutating runs require a fresh disposable database named lease_purchase_os_rc_<pin8>_<runtag12> (binding) or lease_purchase_os_rc_<sha8+> (legacy rehearsal); got '${dbName}'`;
}

// mutating:true hard-requires exact commit match, clean tree, fresh rc-named database, exact
// migration-manifest hash equality, synthetic canaries, build provenance, server-environment
// attestation, loopback readiness, and an outside-repository output directory.
// mutating:false records the same facts for evidence without enforcing freshness proofs.
export async function beginUatRun({ name, mutating, mode = '' }) {
  const startedAt = new Date().toISOString();
  assertRunToken(name, 'driver name');
  if (mode) assertRunToken(mode, 'mode');
  const c = cfg();
  // freeze orchestration: UAT_RUN_ID injects one shared run identity across every
  // driver of a single freeze execution (the validator requires all script records
  // to carry the rollup run identity). absent the override, each run self-mints.
  const runId = process.env.UAT_RUN_ID || crypto.randomUUID();
  const failures = [];
  const facts = { mutating, checkedAt: new Date().toISOString() };

  // --- commit/build freshness ---
  const env = measureEnvironment();
  facts.commit = env.commit; facts.treeState = env.treeState; facts.buildId = env.buildId;
  if (mutating) {
    if (!c.rcSha) failures.push('UAT_RC_SHA is required for mutating runs');
    else if (c.rcSha !== env.commit) failures.push(`UAT_RC_SHA ${c.rcSha} != HEAD ${env.commit}`);
    // branch-(c) certified-unit semantics: when a freeze journal carries a declared overlay,
    // the overlay-verification result is the ONLY cleanliness criterion (a literally clean tree
    // would mean the certified unit is absent). Absent a declaration, legacy literal-clean applies.
    // env.treeState stays literal in the evidence record — it never claims the tree is clean when
    // it carries the certified composition; certifiedUnitOverlay carries the oracle result.
    const cuo = measureCertifiedUnitOverlay();
    if (cuo) {
      facts.certifiedUnitOverlay = cuo;
      if (!cuo.verified) failures.push('certified-unit overlay verification failed: ' + (cuo.reason || 'unverified') + ` (membershipExact=${cuo.membershipExact} hashesExact=${cuo.hashesExact} missing=${cuo.membershipMissing.length} extra=${cuo.membershipExtra.length} hashMismatches=${cuo.hashMismatches.length})`);
    } else if (env.treeState !== 'clean') {
      failures.push('working tree is not clean - RC evidence requires exact committed state');
    }
    if (!env.buildId) failures.push('.next/BUILD_ID missing - no build provenance');
    const dbNameError = validateRcDbName(c.dbName, c.rcSha, process.env.UAT_RUN_ID || '');
    if (dbNameError) failures.push(dbNameError);
    if (c.dbName === 'lease_purchase_os_atlas') failures.push('lease_purchase_os_atlas is explicitly forbidden for mutating RC runs');
  }
  if (!c.outputDir) failures.push('UAT_OUTPUT_DIR is required for every canonical run, mutating or not');
  else {
    const repoRoot = REPO_ROOT;
    const outAbs = path.resolve(c.outputDir);
    if (outAbs === repoRoot || outAbs.startsWith(repoRoot + path.sep) || outAbs.startsWith(repoRoot + '/')) {
      failures.push('UAT_OUTPUT_DIR must be outside the repository');
    }
  }

  // --- synthetic boundary canaries (always enforced, both modes) ---
  if (!/^(localhost|127\.0\.0\.1)$/.test(c.dbHost)) failures.push('db host not loopback');
  try {
    const nonSynthetic = psql('select count(*) from contractors where coalesce(synthetic,false) is not true;');
    if (nonSynthetic !== '0') failures.push(`non-synthetic contractor rows present: ${nonSynthetic}`);
    facts.syntheticCanary = 'pass';
  } catch (e) {
    try {
      const realDomains = psql("select count(*) from contractors where email not like '%example.invalid' and email not like '%example.com';");
      if (realDomains !== '0') failures.push(`contractor rows with non-synthetic email domains: ${realDomains}`);
      else facts.syntheticCanary = 'pass-email-fallback';
    } catch (e2) {
      failures.push('synthetic canary query failed: ' + e2.message.slice(0, 120));
    }
  }
  try {
    const orgs = psql('select count(*) from organizations;');
    if (orgs === '0' || orgs === '') failures.push('no organizations present - database not seeded');
    else facts.organizationCanary = 'pass';
  } catch (e) { failures.push('organization canary failed: ' + e.message.slice(0, 120)); }
  if (process.env.APP_ENV === 'production') failures.push('APP_ENV=production in harness environment');

  // --- migration manifest truth ---
  try {
    const manifest = verifyMigrationManifest();
    facts.migrationManifest = manifest;
    if (mutating && !manifest.exactMatch) {
      failures.push(`migration manifest mismatch (${manifest.mismatches.length}): ${manifest.mismatches.slice(0, 4).join('; ')}`);
    }
  } catch (e) {
    failures.push('migration manifest verification failed: ' + e.message.slice(0, 160));
  }

  // --- request-server environment attestation (mutating only) ---
  if (mutating) {
    try {
      const artifactText = fs.readFileSync(c.attestationPath, 'utf8');
      const artifact = JSON.parse(artifactText);
      facts.attestation = { path: portableEvidencePath(c.attestationPath), sha256: sha256Utf8(artifactText) };
      if (artifact.artifactType !== 'request-server-environment-attestation') failures.push('attestation artifactType mismatch');
      if (artifact.schemaVersion !== 1) failures.push('attestation schemaVersion mismatch');
      if (artifact.commitSha !== env.commit) failures.push(`attestation commit ${artifact.commitSha} != HEAD ${env.commit}`);
      if (artifact.buildId !== env.buildId) failures.push('attestation buildId != .next/BUILD_ID');
      if (!artifact.server || !artifact.server.readiness || artifact.server.readiness.observed !== true || artifact.server.readiness.status !== 200) {
        failures.push('attestation readiness not observed at 200');
      }
      const cce = artifact.controlledCredentialEvidence || {};
      // proc readback is Linux-only; when the artifact declares the alternative proof path
      // (spawn-env construction + readiness guard), null proc presence is expected and valid -
      // the attestation script itself already enforced the alternative proof before writing.
      const alternativeProof = cce.procEnvironmentReadbackAvailable === false && cce.absenceProofPath === 'spawn-env-construction-plus-readiness-guard';
      for (const group of ['parentEnvironmentPresence', 'spawnEnvironmentPresence', 'procEnvironmentPresence']) {
        const presence = cce[group] || {};
        for (const [k, v] of Object.entries(presence)) {
          if (group === 'procEnvironmentPresence' && alternativeProof && v === null) continue;
          if (v !== false) failures.push(`attestation ${group}.${k} is not false`);
        }
      }
      facts.attestationProofPath = cce.absenceProofPath || 'proc-environ-readback';
      if (cce.nonemptyControlledValueLeakInOutput !== false) failures.push('attestation reports controlled-value leak');
      // source evidence hashes must match the live files - proves the attestation ran against current sources
      const se = artifact.sourceEvidenceSha256 || {};
      const live = {
        instrumentation: sha256File(path.join(REPO_ROOT, 'instrumentation.ts')),
        requestServerEnvironmentGuard: sha256File(path.join(REPO_ROOT, 'lib/request-server-environment.ts')),
        negativeProbeScript: sha256File(path.join(REPO_ROOT, 'scripts/check-request-server-env.ts')),
        attestationScript: sha256File(path.join(REPO_ROOT, 'scripts/attest-request-server-environment.ts')),
      };
      for (const [k, v] of Object.entries(live)) {
        if (se[k] !== v) failures.push(`attestation source hash mismatch: ${k}`);
      }
    } catch (e) {
      failures.push('request-server attestation unreadable/invalid: ' + e.message.slice(0, 140));
    }
    // --- server loopback readiness ---
    try {
      const res = await fetch(`${c.baseUrl}/login`, { redirect: 'manual' });
      facts.serverLoginStatus = res.status;
      if (![200, 307, 308].includes(res.status)) failures.push(`/login readiness status ${res.status}`);
    } catch (e) {
      failures.push('server not reachable at loopback base URL: ' + e.message.slice(0, 100));
    }
  }

  facts.failures = failures;
  facts.passed = failures.length === 0;
  if (!facts.passed) {
    const err = new Error('beginUatRun preflight FAILED - refusing to proceed:\n - ' + failures.join('\n - '));
    err.facts = facts;
    throw err;
  }
  // R1: exactly one run-scoped package directory per run; no scratch fallback anywhere.
  const runDir = path.join(path.resolve(c.outputDir), runId);
  fs.mkdirSync(runDir, { recursive: true });
  return {
    runId,
    name,
    mode,
    startedAt,
    config: c,
    environment: env,
    preflight: facts,
    baseUrl: c.baseUrl,
    outputDir: path.resolve(c.outputDir),
    runDir,
    artifacts: [],
  };
}

// R1: package-relative artifact identity. Every artifact reference in machine output is
// relative to the run package root (UAT_OUTPUT_DIR), never a raw host path, and carries
// sha256 + byteLength + kind + producing driver.
export function packageArtifact(run, filePath, kind, extra = {}) {
  const bytes = fs.readFileSync(filePath);
  const rel = path.relative(run.outputDir, filePath).replace(/\\/g, '/');
  if (rel.startsWith('..')) throw new Error('artifact escapes run package root: ' + filePath);
  return {
    artifactPath: rel,
    sha256: crypto.createHash('sha256').update(bytes).digest('hex'),
    byteLength: bytes.length,
    kind,
    driver: run.name,
    ...extra,
  };
}

// ---------- output/evidence contract (blueprint section 4) ----------
// artifactRecord delegates to packageArtifact: rollup-consumed references are package-relative
// with sha256/byteLength binding and NEVER raw host paths (R5 item 5 negative control).
export function artifactRecord(filePath, run, kind = 'artifact', extra = {}) {
  if (!run || !run.outputDir) throw new Error('artifactRecord requires the beginUatRun run object for package-relative normalization');
  return packageArtifact(run, filePath, kind, extra);
}

export function writeResult(run, obj, suffix = '') {
  const dir = run.runDir;
  fs.mkdirSync(dir, { recursive: true });
  const modePart = run.mode ? `-${run.mode}` : '';
  const suffixPart = suffix ? `-${assertRunToken(suffix)}` : '';
  const fileName = `out-${run.name}${modePart}${suffixPart}-${run.runId}.json`;
  const filePath = path.join(dir, fileName);
  const envelope = {
    schemaVersion: 'uat-harness-v2-run/1',
    runId: run.runId,
    driver: run.name,
    mode: run.mode || null,
    commitSha: run.environment.commit,
    environment: run.environment,
    preflight: run.preflight,
    artifactInventory: run.artifacts || [],
    // execution timestamps are machine-captured at the shared abstraction so every
    // driver — present and future — emits them; a driver may still override with
    // its own finer-grained measurement through obj (spread last).
    started: run.startedAt || null,
    finished: new Date().toISOString(),
    ...obj,
  };
  const serialized = JSON.stringify(envelope, null, 2);
  const tmpPath = filePath + '.tmp';
  fs.writeFileSync(tmpPath, serialized);
  fs.renameSync(tmpPath, filePath);
  const rec = packageArtifact(run, filePath, 'result-json');
  return { ...rec, fileName };
}

// ---------- in-process TOTP (no ciphertext on command lines) ----------
function base32Decode(str) {
  const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  let bits = '';
  for (const ch of str.toUpperCase().replace(/=+$/, '')) bits += alphabet.indexOf(ch).toString(2).padStart(5, '0');
  const bytes = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return Buffer.from(bytes);
}

export function totpFromBase32(secret) {
  const keyBytes = base32Decode(secret);
  const step = Math.floor(Date.now() / 1000 / 30);
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(step));
  const hmac = crypto.createHmac('sha1', keyBytes).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0xf;
  const code = ((hmac[offset] & 0x7f) << 24 | hmac[offset + 1] << 16 | hmac[offset + 2] << 8 | hmac[offset + 3]) % 1000000;
  return String(code).padStart(6, '0');
}

// decrypt AES-256-GCM mfa ciphertext in-process using injected AUTH_SECRET; never leaves memory
export function totpFromCiphertext(secretCiphertext) {
  const c = cfg();
  if (!c.authSecret) throw new Error('AUTH_SECRET env required for MFA ciphertext decryption');
  const [ivText, tagText, encryptedText] = secretCiphertext.split('.');
  const key = crypto.createHash('sha256').update(c.authSecret).digest();
  const decipher = crypto.createDecipheriv('aes-256-gcm', key, Buffer.from(ivText, 'base64url'));
  decipher.setAuthTag(Buffer.from(tagText, 'base64url'));
  const secret = Buffer.concat([decipher.update(Buffer.from(encryptedText, 'base64url')), decipher.final()]).toString('utf8');
  return totpFromBase32(secret);
}

// ---------- browser helpers ----------
export async function browser() {
  return chromium.launch({ headless: true });
}

const shotCounters = new Map();
export async function shot(page, run, name) {
  assertRunToken(name, 'screenshot name');
  if (!run || !run.runDir) throw new Error('shot() requires the beginUatRun run object - screenshots are run-scoped per R1');
  // collision-unique within the run: a repeated name gets a numeric suffix rather than overwrite
  const key = run.runId + '|' + name;
  const n = (shotCounters.get(key) || 0) + 1;
  shotCounters.set(key, n);
  const finalName = n === 1 ? name : `${name}-${n}`;
  const filePath = path.join(run.runDir, `${finalName}.png`);
  await page.screenshot({ path: filePath, fullPage: true });
  const rec = packageArtifact(run, filePath, 'screenshot');
  // every screenshot is automatically registered on the run so writeResult emits a complete
  // artifact inventory without each driver remembering to collect references (R1 item 5)
  run.artifacts.push(rec);
  return rec;
}

export async function waitBodyChange(page, before, timeout = 15000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const now = await page.innerText('body').catch(() => '');
    if (now !== before) return now;
    await page.waitForTimeout(400);
  }
  return page.innerText('body').catch(() => '');
}

// ---------- dynamic subject discovery (no hardcoded UUIDs) ----------
export function discoverOwnerOrganization() {
  const rows = sysq('select id::text, legal_name from organizations order by created_at asc limit 5;');
  if (!rows.length) throw new Error('no organizations discoverable');
  const [id, name] = rows[0].split('|');
  return { id, name };
}

export function discoverPortalContractor() {
  // contractors with a portal user login; semantic selection is the driver's responsibility
  // harness-fixture contractors (legal_name in the reserved 'UAT-' namespace, e.g. G14 probe
  // fixtures) are excluded: they are bare arrangements without seed realism, and selecting one
  // as a semantic subject produces structurally meaningless evidence (zero generated documents).
  const rows = sysq(`select c.id::text, c.email, c.legal_name from contractors c join contractor_users cu on cu.contractor_id=c.id join users u on u.id=cu.user_id where u.status='active' and c.legal_name not like 'UAT-%' order by c.created_at asc limit 10;`);
  if (!rows.length) throw new Error('no portal contractors discoverable - check seed');
  return rows.map(r => { const [id, email, legalName] = r.split('|'); return { id, email, legalName }; });
}

export function findReusableContractChain(contractorId) {
  assertUuid(contractorId, 'contractorId');
  const rows = sysq(`select ci.id::text, ci.status from contract_instances ci where ci.contractor_id=${sqlLiteral(contractorId)} order by ci.created_at desc limit 5;`);
  return rows.map(r => { const [id, status] = r.split('|'); return { id, status }; });
}

// ---------- login flows (config read inside functions; nothing at import time) ----------
async function mfaEnrollOrVerify(page, body, email, pw) {
  const uriArea = await page.$('textarea[aria-label="Authenticator setup URI"]');
  const codeField = await page.$('input[name=code]');
  if (uriArea && codeField) {
    const uri = await uriArea.inputValue();
    const secret = uri.match(/secret=([A-Z2-7]+)/i)[1];
    const before = body;
    await codeField.fill(totpFromBase32(secret));
    await page.click('button[type=submit]:has-text("Confirm MFA")');
    await waitBodyChange(page, before);
    return true;
  }
  if (/Multifactor authentication setup/.test(body)) {
    if (/No authenticator secret has been created yet/.test(body) || /cannot be read/.test(body)) {
      const pwf = await page.$('input[name=password]');
      if (pwf) {
        const before = body;
        await pwf.fill(pw);
        const genBtn = await page.$('button[type=submit]:has-text("Generate setup secret")');
        const altBtn = await page.$('button[type=submit]:has-text("Generate a different setup secret")');
        const btn = genBtn || altBtn;
        if (btn) { await btn.click(); await waitBodyChange(page, before); return true; }
      }
    }
    if (codeField) {
      const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=${sqlLiteral(email)} order by me.created_at desc limit 1`) || '';
      if (ct) {
        const before = body;
        await codeField.fill(totpFromCiphertext(ct));
        await page.click('button[type=submit]:has-text("Verify this session")');
        await waitBodyChange(page, before);
        return true;
      }
    }
  }
  return false;
}

async function submitLoginForm(page, email, pw) {
  const ct = psql(`select secret_ciphertext from mfa_enrollments me join users u on u.id=me.user_id where u.email=${sqlLiteral(email)} and me.confirmed_at is not null order by me.created_at desc limit 1`) || '';
  let otp = '';
  if (ct) { try { otp = totpFromCiphertext(ct); } catch { otp = ''; } }
  await page.waitForSelector('input[name=email]', { state: 'attached', timeout: 90000 });
  const before = await page.innerText('body').catch(() => '');
  await page.evaluate(({ email, pw, otp }) => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    setVal(document.querySelector('input[name=email]'), email);
    setVal(document.querySelector('input[name=password]'), pw);
    const otpEl = document.querySelector('input[name=otp]');
    if (otpEl && otp) setVal(otpEl, otp);
    document.querySelector('input[name=email]').closest('form').requestSubmit();
  }, { email, pw, otp });
  await waitBodyChange(page, before);
}

// login as a management user with MFA; email/password explicit (no import-time constants)
export async function loginOwnerAs(page, email, pw) {
  page.setDefaultTimeout(90000);
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${cfg().baseUrl}/login`, { waitUntil: 'domcontentloaded', timeout: 30000 });
  for (let attempt = 0; attempt < 14; attempt++) {
    await page.waitForTimeout(700);
    const body = await page.innerText('body').catch(() => '');
    const emailField = await page.$('input[name=email]');
    if (await mfaEnrollOrVerify(page, body, email, pw)) continue;
    if (emailField) { await submitLoginForm(page, email, pw); continue; }
    if (!/Multifactor authentication setup/.test(body)) {
      return body.slice(0, 100).split(String.fromCharCode(10)).join(' ');
    }
  }
  throw new Error('loginOwnerAs exhausted attempts');
}

export async function loginOwner(page) {
  const c = cfg();
  if (!c.ownerPw) throw new Error('UAT_OWNER_PW or UAT_OWNER_PW_FILE is required for owner login');
  return loginOwnerAs(page, c.ownerEmail, c.ownerPw);
}

// authenticated-context helper: performs owner login once, persists storage state in the
// (outside-repo) output dir, reuses afterward. RC drivers must pass forceFresh=true.
export async function ownerContext(b, forceFresh = false) {
  const c = cfg();
  if (!c.outputDir) throw new Error('UAT_OUTPUT_DIR is required - storage state may not fall back to in-repo scratch');
  const statePath = path.join(path.resolve(c.outputDir), 'storage-state.json');
  if (!forceFresh && fs.existsSync(statePath)) {
    try {
      const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 }, storageState: statePath });
      const probe = await ctx.newPage();
      probe.setDefaultTimeout(90000);
      probe.setDefaultNavigationTimeout(120000);
      await probe.goto(`${cfg().baseUrl}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 120000 });
      const emailInput = await probe.$('input[name=email]');
      if (!emailInput) return { ctx, firstPage: probe, fresh: false };
      await ctx.close();
    } catch { /* fall through */ }
  }
  const ctx = await b.newContext({ viewport: { width: 1600, height: 1000 } });
  const page = await ctx.newPage();
  await loginOwner(page);
  await ctx.storageState({ path: statePath });
  return { ctx, firstPage: page, fresh: true };
}

// login as contractor portal user (no MFA) — DOM-level to survive starved hydration
export async function loginContractor(page, email) {
  const c = cfg();
  const targetEmail = email || c.contractorEmail;
  if (!c.contractorPw) throw new Error('UAT_CONTRACTOR_PW or UAT_CONTRACTOR_PW_FILE is required for contractor login');
  page.setDefaultTimeout(90000);
  page.setDefaultNavigationTimeout(120000);
  await page.goto(`${c.baseUrl}/login`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await page.waitForSelector('input[name=email]', { state: 'attached', timeout: 90000 });
  const before = await page.innerText('body').catch(() => '');
  await page.evaluate(({ email, pw }) => {
    const setVal = (el, v) => { const s = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set; s.call(el, v); el.dispatchEvent(new Event('input', { bubbles: true })); };
    setVal(document.querySelector('input[name=email]'), email);
    setVal(document.querySelector('input[name=password]'), pw);
    document.querySelector('input[name=email]').closest('form').requestSubmit();
  }, { email: targetEmail, pw: c.contractorPw });
  await waitBodyChange(page, before, 60000);
  for (let i = 0; i < 20; i++) {
    await page.waitForTimeout(1500);
    const stillLogin = await page.$('input[name=email]');
    if (!stillLogin) return page.url();
  }
  if (await page.$('input[name=email]')) throw new Error('contractor login failed - still on login page');
  return page.url();
}
