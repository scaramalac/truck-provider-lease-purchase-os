# ARMAN witness-hardening patch generator (2026-12-17).
# Builds patchwork modifications from canonical harness bytes copied into
# C:/Users/scara/lane-work/arman-patchwork/{a,b}; the shell driver emits the diff.
from pathlib import Path

patchwork = Path(r'C:/Users/scara/lane-work/arman-patchwork')
base = patchwork / 'b/lane-evidence/atlas/uat-execution/harness'
abase = patchwork / 'a/lane-evidence/atlas/uat-execution/harness'

def replace_one(path, old, new):
    p = base / path
    s = p.read_text(encoding='utf-8')
    if old not in s:
        raise SystemExit(f'missing pattern in {path}: {old[:120]!r}')
    p.write_text(s.replace(old, new, 1), encoding='utf-8')

# 1. freeze-journal: lifecycle marks are machine-captured only.
replace_one('freeze-journal.mjs', """if (command === 'mark') {
  if (!args.key) die('mark requires --key');
  const value = args.value || new Date().toISOString();
  if (!isRfc3339(value)) die(`mark value '${value}' is not valid RFC3339 — timestamps are machine-format, never free text`);
  const key = args.key.endsWith('At') ? args.key : `${args.key}At`;
  appendEntry(key, value, { type: 'operator-annotation', note: 'timestamp fact — corroborated by artifact timestamps downstream, not self-certifying' });
  process.exit(0);
}""", """if (command === 'mark') {
  if (!args.key) die('mark requires --key');
  const key = args.key.endsWith('At') ? args.key : `${args.key}At`;
  // ARMAN FM-V4 hardening: lifecycle timestamps are certification-shaping
  // execution boundaries. an operator-supplied value is self-assertion even when
  // it passes RFC3339/order/lifetime checks. lifecycle marks therefore capture
  // only the machine clock at mark-invocation time; explicit values are refused.
  const LIFECYCLE_MARK_KEYS = ['startedAt', 'migrationStartedAt', 'migrationFinishedAt', 'seedFinishedAt'];
  if (args.value !== undefined && LIFECYCLE_MARK_KEYS.includes(key)) {
    die(`lifecycle timestamp '${key}' is machine-captured at mark invocation — operator-supplied values are self-certifying and refused unconditionally`);
  }
  const value = args.value || new Date().toISOString();
  if (!isRfc3339(value)) die(`mark value '${value}' is not valid RFC3339 — timestamps are machine-format, never free text`);
  appendEntry(key, value, { type: 'operator-annotation', note: 'timestamp fact — corroborated by artifact timestamps downstream, not self-certifying' });
  process.exit(0);
}""")

# 2. freeze-journal: serverAppEnv is certification-shaping at input boundary.
replace_one('freeze-journal.mjs', "const CERTIFICATION_KEYS = ['checkoutCleanAtStart', 'freshDisposable', 'priorLifecycle', 'appEnv', 'dbAbsentAtInit', 'dbPresentAfterProvisioning'];",
"const CERTIFICATION_KEYS = ['checkoutCleanAtStart', 'freshDisposable', 'priorLifecycle', 'appEnv', 'serverAppEnv', 'dbAbsentAtInit', 'dbPresentAfterProvisioning'];")

# 3. freeze-journal: server-app-env uses server-rendered behavioral evidence, not shell capture.
replace_one('freeze-journal.mjs', """  } else if (kind === 'server-app-env') {
    // machine capture of the server-spawning shell's APP_ENV at witness time —
    // run this in the same shell that starts the freeze server. the operator
    // cannot enter a value; the witness records what the environment actually is.
    const observed = process.env.APP_ENV || 'unset';
    appendEntry('serverAppEnv', observed, {
      type: 'machine',
      kind,
      command: 'process.env.APP_ENV capture at witness time',
      observed: { APP_ENV: observed }
    });
  } else {""", """  } else if (kind === 'server-app-env') {
    // ARMAN FM-V5 hardening: do not witness the operator shell. the helper
    // authenticates to the already-running request server and reads the
    // server-rendered AppShell environment badge, whose value is produced by
    // the server process's own process.env.APP_ENV. failure to authenticate,
    // ambiguity, or absence of the badge is non-evidence and fails closed.
    const helper = path.join(HARNESS_DIR, 'witness-server-app-env-ui.mjs');
    if (!fs.existsSync(helper)) die(`server-app-env UI witness helper missing at ${helper}`);
    const r = spawnSync(process.execPath, [helper], {
      encoding: 'utf8', timeout: 180000,
      env: { ...process.env }
    });
    if (r.error) die(`server-app-env UI witness spawn failed: ${r.error.message}`);
    if (r.status !== 0) die(`server-app-env UI witness failed: ${(r.stderr || r.stdout || '').slice(0, 240)}`);
    let artifact;
    try { artifact = JSON.parse((r.stdout || '').trim().split('\\n').pop()); }
    catch { die('server-app-env UI witness output is not parseable JSON — non-evidence'); }
    if (!artifact || artifact.artifactType !== 'server-app-env-ui-witness/1') die('server-app-env UI witness artifact type mismatch — non-evidence');
    const observed = artifact.serverRenderedEnvironment;
    if (!['development', 'test', 'staging', 'production'].includes(observed)) die(`server-rendered APP_ENV '${observed}' is not a contract environment`);
    appendEntry('serverAppEnv', observed, {
      type: 'machine',
      kind,
      command: 'authenticated server-rendered AppShell environment badge observation',
      observed: artifact
    });
  } else {""")

# 4. producer: require exact witness kinds, not merely type=machine.
replace_one('produce-freeze-members.mjs', """function requireMachineWitness(key) {
  if (!(key in journal)) refuse(`journal missing '${key}' — certification fact must be machine-witnessed during execution (freeze-journal witness command)`);
  if (journalWitness[key].type !== 'machine') refuse(`journal '${key}' is an operator annotation — certification facts require machine witnesses`);
  return journal[key];
}""", """function requireMachineWitness(key, expectedKind) {
  if (!(key in journal)) refuse(`journal missing '${key}' — certification fact must be machine-witnessed during execution (freeze-journal witness command)`);
  if (journalWitness[key].type !== 'machine') refuse(`journal '${key}' is an operator annotation — certification facts require machine witnesses`);
  if (expectedKind && journalWitness[key].kind !== expectedKind) refuse(`journal '${key}' witness kind '${journalWitness[key].kind}' is not '${expectedKind}' — machine type alone does not prove the required computation ran`);
  return journal[key];
}""")
replace_one('produce-freeze-members.mjs', "const checkoutCleanWitnessed = requireMachineWitness('checkoutCleanAtStart');", "const checkoutCleanWitnessed = requireMachineWitness('checkoutCleanAtStart', 'checkout-clean');")
replace_one('produce-freeze-members.mjs', "const dbAbsentAtInit = requireMachineWitness('dbAbsentAtInit');\nconst dbPresentAfterProvisioning = requireMachineWitness('dbPresentAfterProvisioning');\nconst serverAppEnv = requireMachineWitness('serverAppEnv');",
"const dbAbsentAtInit = requireMachineWitness('dbAbsentAtInit', 'db-absent');\nconst dbPresentAfterProvisioning = requireMachineWitness('dbPresentAfterProvisioning', 'db-present');\nconst serverAppEnv = requireMachineWitness('serverAppEnv', 'server-app-env');")
replace_one('produce-freeze-members.mjs', """    if (!(journalWitness[key] && journalWitness[key].type === 'machine')) {
      refuse(`journal '${key}' is missing or not machine-witnessed — scan gates are certification facts, never operator-entered (FM-V1)`);
    }""", """    if (!(journalWitness[key] && journalWitness[key].type === 'machine')) {
      refuse(`journal '${key}' is missing or not machine-witnessed — scan gates are certification facts, never operator-entered (FM-V1)`);
    }
    if (journalWitness[key].kind !== 'harness-scan') {
      refuse(`journal '${key}' witness kind '${journalWitness[key].kind}' is not 'harness-scan' — scan scalar provenance mismatch`);
    }""")

# 5. Existing positive controls: adapt lifecycle fixture creation to machine-time marks.
p = base / 'positive-controls-journal-producer.mjs'
s = p.read_text(encoding='utf-8')
old_import_anchor = "const PRODUCER = path.join(HARNESS, 'produce-freeze-members.mjs');"
new_import_anchor = "const PRODUCER = path.join(HARNESS, 'produce-freeze-members.mjs');\nconst { extractServerRenderedEnvironment } = await import('./witness-server-app-env-ui.mjs');"
if old_import_anchor not in s: raise SystemExit('producer import anchor missing')
s = s.replace(old_import_anchor, new_import_anchor, 1)
old = """  run(JOURNAL, ['mark', '--file', file, '--key', 'startedAt', '--value', ts.startedAt]);
  run(JOURNAL, ['mark', '--file', file, '--key', 'migrationStartedAt', '--value', ts.migrationStartedAt]);
  run(JOURNAL, ['mark', '--file', file, '--key', 'migrationFinishedAt', '--value', ts.migrationFinishedAt]);
  run(JOURNAL, ['mark', '--file', file, '--key', 'seedFinishedAt', '--value', ts.seedFinishedAt]);"""
new = """  run(JOURNAL, ['mark', '--file', file, '--key', 'startedAt']);
  run(JOURNAL, ['mark', '--file', file, '--key', 'migrationStartedAt']);
  run(JOURNAL, ['mark', '--file', file, '--key', 'migrationFinishedAt']);
  run(JOURNAL, ['mark', '--file', file, '--key', 'seedFinishedAt']);"""
if old not in s: raise SystemExit('missing buildValidJournal mark block')
s = s.replace(old, new, 1)
old = """  run(JOURNAL, ['mark', '--file', f, '--key', 'startedAt', '--value', '2026-12-17T10:00:00Z']);
  run(JOURNAL, ['mark', '--file', f, '--key', 'migrationStartedAt', '--value', '2026-12-17T10:01:00Z']);"""
new = """  run(JOURNAL, ['mark', '--file', f, '--key', 'startedAt']);
  run(JOURNAL, ['mark', '--file', f, '--key', 'migrationStartedAt']);"""
if old not in s: raise SystemExit('missing FM-C4 mark block')
s = s.replace(old, new, 1)
old = "  const r = run(JOURNAL, ['mark', '--file', f, '--key', 'startedAt', '--value', 'tuesday morning']);"
new = "  const r = run(JOURNAL, ['mark', '--file', f, '--key', 'operatorCheckpoint', '--value', 'tuesday morning']);"
if old not in s: raise SystemExit('missing FM-C5 malformed timestamp line')
s = s.replace(old, new, 1)
insert = """

// ---------- ARMAN witness-input hardening controls ----------

control('FM-C27', 'journal refuses operator-supplied lifecycle timestamps — machine-time capture mandatory (ARMAN FM-V4 closure)', () => {
  const f = path.join(scratch, 'c27.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  const r = run(JOURNAL, ['mark', '--file', f, '--key', 'migrationStartedAt', '--value', new Date().toISOString()]);
  assert(r.status !== 0, 'operator-supplied lifecycle timestamp accepted — self-certification channel open');
  assert(/machine-captured|self-certifying/.test(r.stderr + r.stdout), `refusal does not name the machine-capture doctrine: ${r.stderr.slice(0, 160)}`);
});

control('FM-C28', 'journal refuses operator-entered serverAppEnv — witness-only input boundary', () => {
  const f = path.join(scratch, 'c28.json');
  run(JOURNAL, ['init', '--file', f, '--pin', PIN_A, '--db', 'lease_purchase_os_rc_6893047c_aaaa1111bbbb', '--run-id', 'aaaa1111-bbbb-4111-8111-111111111111']);
  const r = run(JOURNAL, ['fact', '--file', f, '--key', 'serverAppEnv', '--value', 'staging']);
  assert(r.status !== 0, 'operator-entered serverAppEnv accepted at journal input');
  assert(/certification-shaping/.test(r.stderr + r.stdout), 'refusal does not name the certification-key doctrine');
});

control('FM-C29', 'producer refuses checkout witness with wrong machine kind — kind must prove computation', () => {
  const f = path.join(scratch, 'c29.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const entry of j.entries) {
    if (entry.key === 'checkoutCleanAtStart') entry.witness.kind = 'forged-kind';
  }
  rehashChain(j);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c29-out')));
  assert(r.status !== 0, 'wrong-kind checkout witness accepted');
  assert(/witness kind|required computation/.test(r.stderr), `refusal does not name the witness-kind doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C30', 'producer refuses scan scalar with wrong machine kind — scan provenance must be harness-scan', () => {
  const f = path.join(scratch, 'c30.json');
  buildWitnessedJournal(f, PIN_A);
  const j = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const entry of j.entries) {
    if (entry.key === 'scans.result') entry.witness.kind = 'operator-script';
  }
  rehashChain(j);
  fs.writeFileSync(f, JSON.stringify(j));
  const r = run(PRODUCER, producerArgs(f, path.join(scratch, 'c30-out')));
  assert(r.status !== 0, 'wrong-kind scan witness accepted');
  assert(/witness kind|harness-scan/.test(r.stderr), `refusal does not name the scan provenance doctrine: ${r.stderr.slice(0, 200)}`);
});

control('FM-C31', 'server-env extraction positive control — exactly one contract badge extracts', () => {
  assert(extractServerRenderedEnvironment(['Truck Provider OS', ' staging ', 'synthetic data']) === 'staging', 'valid staging badge did not extract');
  assert(extractServerRenderedEnvironment(['production']) === 'production', 'valid production badge did not extract');
});

control('FM-C32', 'server-env extraction refuses absent or ambiguous badges fail-closed', () => {
  for (const spans of [[], ['no environment here'], ['staging', 'production'], ['development', 'test']]) {
    let refused = false;
    try { extractServerRenderedEnvironment(spans); } catch (e) { refused = /absent or ambiguous/.test(e.message); }
    assert(refused, `bad span set did not refuse fail-closed: ${JSON.stringify(spans)}`);
  }
});
"""
if '\n// ---------- summary ----------' not in s: raise SystemExit('summary marker missing')
s = s.replace('\n// ---------- summary ----------', insert + '\n// ---------- summary ----------', 1)
p.write_text(s, encoding='utf-8')

# 6. Checklist doctrine update.
p = base / 'binding-run-operator-checklist.md'
s = p.read_text(encoding='utf-8')
old = """# start server loopback-only FROM THE SAME SHELL, then machine-witness the env:
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \\
  --file scratch/freeze-journal.json --kind server-app-env
# the witness captures the live APP_ENV of the spawning shell — it feeds the
# appEnvProduction canary. production values fail closed downstream."""
new = """# start the server loopback-only with the intended APP_ENV, then machine-witness
# the SERVER-RENDERED environment badge through an authenticated browser session.
# this is server-process evidence, not operator-shell capture:
node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs witness \\
  --file scratch/freeze-journal.json --kind server-app-env
# the witness fails closed if login/readiness/badge extraction fails. production
# values fail closed downstream through the appEnvProduction canary."""
if old not in s: raise SystemExit('checklist server-env block missing')
p.write_text(s.replace(old, new, 1), encoding='utf-8')

# 7. New server UI witness helper.
(base / 'witness-server-app-env-ui.mjs').write_text(encoding='utf-8', data=r'''// witness-server-app-env-ui.mjs — server-process APP_ENV witness helper.
// Authenticates to the running UAT request server and extracts the exact
// server-rendered AppShell environment badge. The badge value is rendered by
// app/(authenticated)/layout.tsx from the server process's process.env.APP_ENV,
// so successful extraction is behavioral evidence about the server process —
// unlike the former witness, which merely captured the operator shell env.
//
// Emits one JSON line on stdout (artifact type server-app-env-ui-witness/1).
// Any login, readiness, uniqueness, or extraction failure exits nonzero.

// playwright/harness2 are dynamically imported inside main() so the extraction
// contract can be positive-controlled without launching or even installing a browser.

const VALID_ENVIRONMENTS = new Set(['development', 'test', 'staging', 'production']);

export function extractServerRenderedEnvironment(spanTexts) {
  const exact = spanTexts
    .map((text) => String(text || '').trim().toLowerCase())
    .filter((text) => VALID_ENVIRONMENTS.has(text));
  const unique = [...new Set(exact)];
  if (unique.length !== 1) {
    throw new Error(`server-rendered environment badge absent or ambiguous (exact environment spans: ${JSON.stringify(unique)})`);
  }
  return unique[0];
}

async function main() {
  const [{ chromium }, { ownerContext, cfg }] = await Promise.all([import('playwright'), import('./harness2.mjs')]);
  const c = cfg();
  const browser = await chromium.launch({ headless: true });
  try {
    const { ctx, firstPage } = await ownerContext(browser, false);
    const page = firstPage && !firstPage.isClosed() ? firstPage : await ctx.newPage();
    if (!page.url().startsWith(c.baseUrl) || page.url().includes('/login')) {
      await page.goto(`${c.baseUrl}/dashboard`, { waitUntil: 'domcontentloaded', timeout: 120000 });
    } else {
      await page.reload({ waitUntil: 'domcontentloaded', timeout: 120000 });
    }
    await page.waitForTimeout(1000);
    const spanTexts = await page.$$eval('span', (spans) => spans.map((span) => span.textContent || ''));
    const serverRenderedEnvironment = extractServerRenderedEnvironment(spanTexts);
    const artifact = {
      artifactType: 'server-app-env-ui-witness/1',
      observedAt: new Date().toISOString(),
      mechanism: 'authenticated AppShell server-rendered environment badge extraction',
      baseUrl: c.baseUrl,
      pageUrl: page.url(),
      serverRenderedEnvironment,
      exactEnvironmentSpanCount: spanTexts.map((text) => String(text || '').trim().toLowerCase()).filter((text) => VALID_ENVIRONMENTS.has(text)).length,
      syntheticDevelopmentEvidenceOnly: true
    };
    console.log(JSON.stringify(artifact));
  } finally {
    await browser.close().catch(() => {});
  }
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'))) {
  main().catch((error) => {
    console.error(`server-app-env UI witness fails closed: ${error && error.message ? error.message : String(error)}`);
    process.exit(1);
  });
}
''')

# Normalize patchwork output to canonical LF bytes so the diff is semantic rather
# than a whole-file line-ending artifact on Windows.
for tree in (base, abase):
    for patched in tree.iterdir():
        if patched.is_file():
            patched.write_bytes(patched.read_bytes().replace(b'\r\n', b'\n'))

print('patchwork b modified')
