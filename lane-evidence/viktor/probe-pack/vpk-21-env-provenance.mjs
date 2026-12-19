// VPK-21 run-2 env provenance + db-reachability witness — pack revision v4.1
// (D-H.3 requirement, CTO vpk-v4-scope-adjudication §3). Machine-verifiable
// statement of whether the six run-2 --set-env values came from embedded
// dev-only defaults or transport VPK_RUN2_* overrides (values never printed —
// override STATUS only), plus an honest database-reachability witness so the
// readiness-200 semantic is self-documenting: witness-machinery integrity,
// NOT database connectivity (CTO D-H.2).
// F-class: no server, no checkout required. Exit: 0 shape sane, 1 shape defect.
import net from 'node:net';

const RUN2_KEYS = ['APP_ENV', 'DATABASE_URL', 'DATABASE_URL_ANONYMOUS',
  'DATABASE_URL_CONTRACTOR', 'DATABASE_URL_MANAGEMENT', 'AUTH_SECRET'];
const CONTROLLED_OR_REFUSED = ['NODE_ENV', 'DATABASE_URL_SYSTEM', 'MIGRATION_DATABASE_URL'];

let pass = 0, fail = 0;
const check = (name, ok, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); ok ? pass++ : fail++; };

// per-key provenance: 'transport-override' vs 'embedded-dev-default' — status only
const provenance = {};
for (const k of RUN2_KEYS) provenance[k] = process.env[`VPK_RUN2_${k}`] ? 'transport-override' : 'embedded-dev-default';
console.log('VPK-21-1 set-env provenance: ' + JSON.stringify(provenance));

const strayOverrides = Object.keys(process.env).filter((k) => k.startsWith('VPK_RUN2_') && !RUN2_KEYS.includes(k.slice(8)));
check('VPK-21-2 run-2 override surface contains no keys outside the authorized six',
  strayOverrides.length === 0, strayOverrides.length ? `stray=${strayOverrides.join(',')}` : 'exactly-six-surface');
check('VPK-21-3 no controlled/refused keys in run-2 shape',
  CONTROLLED_OR_REFUSED.every((k) => !RUN2_KEYS.includes(k)), '');
check('VPK-21-4 APP_ENV default class is test (non-production operational mode)',
  (process.env.VPK_RUN2_APP_ENV || 'test') === 'test', `effective=${process.env.VPK_RUN2_APP_ENV || 'test'}`);

// database-reachability witness on the effective DATABASE_URL (default or override)
const dbUrl = process.env.VPK_RUN2_DATABASE_URL || 'postgresql://vpk_synthetic_dev_only:synthetic-only@127.0.0.1:1/vpk_dev';
let host = '127.0.0.1', port = 1;
try {
  const u = new URL(dbUrl);
  host = u.hostname || host;
  port = Number(u.port) || (u.protocol === 'postgresql:' || u.protocol === 'postgres:' ? 5432 : 1);
} catch { /* unparseable — witness records defaults */ }

// V41-O4 repair: hard watchdog — a blackhole override must not hang the witness.
const reachable = await Promise.race([
  new Promise((resolve) => {
    const s = net.connect({ host, port, timeout: 2000 });
    const done = (v) => { try { s.destroy(); } catch { /* */ } resolve(v); };
    s.on('connect', () => done(true));
    s.on('timeout', () => done(false));
    s.on('error', () => done(false));
  }),
  new Promise((resolve) => setTimeout(() => resolve(false), 5000)),
]);
console.log(`VPK-21-5 db-reachability witness: ${dbUrl.startsWith('postgres') ? 'parseable' : 'unparseable'} host=${host} port=${port} reachable=${reachable}`);
check('VPK-21-5 db-reachability witness recorded (boolean, either value honest)',
  typeof reachable === 'boolean', `reachable=${reachable}`);

console.log(`VPK-21: ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
