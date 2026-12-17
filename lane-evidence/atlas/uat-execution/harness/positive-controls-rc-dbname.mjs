// positive-controls-rc-dbname.mjs — ARMAN-CI-CN-1 controls for the compositional
// rc-database-name validator. exercises the exact production validation logic
// exported from harness2.mjs. synthetic fixtures only — no database, no server.
import { validateRcDbName } from './harness2.mjs';

const SHA = '3c33e8c7ca2004699391e68814e10381b87098fa';
const SHA_B = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const RID = 'aaaa1111-bbbb-4111-8111-111111111111';
let pass = 0, fail = 0;
function check(label, actual, predicate, detail) {
  if (predicate) { pass++; console.log(`PASS ${label}`); }
  else { fail++; console.log(`FAIL ${label} — ${detail}: ${actual}`); }
}
const expectAccept = (label, res) => check(label, res, res === null, 'valid composition refused');
const expectRefuse = (label, res, fragment) => check(label, res, typeof res === 'string' && res.includes(fragment), `expected refusal naming '${fragment}'`);

// compositional form
expectAccept('DB-1: canonical compositional name accepted', validateRcDbName('lease_purchase_os_rc_3c33e8c7_aaaa1111bbbb', SHA, RID));
expectRefuse('DB-2: wrong runtag refuses — not the same execution', validateRcDbName('lease_purchase_os_rc_3c33e8c7_bbbb2222cccc', SHA, RID), 'runtag');
expectRefuse('DB-3: wrong pin component refuses — not this commit', validateRcDbName('lease_purchase_os_rc_aaaaaaaa_aaaa1111bbbb', SHA, RID), 'pin component');
expectRefuse('DB-4: missing UAT_RUN_ID refuses — runtag unverifiable', validateRcDbName('lease_purchase_os_rc_3c33e8c7_aaaa1111bbbb', SHA, ''), 'UAT_RUN_ID');
expectRefuse('DB-5: malformed UAT_RUN_ID refuses', validateRcDbName('lease_purchase_os_rc_3c33e8c7_aaaa1111bbbb', SHA, 'not-a-uuid'), 'UAT_RUN_ID');
expectRefuse('DB-6: uppercase runtag refuses — composition is exact', validateRcDbName('lease_purchase_os_rc_3c33e8c7_AAAA1111BBBB', SHA, RID), 'lease_purchase_os_rc');

// legacy rehearsal form — must be a genuine sha prefix (shape-only acceptance closed)
expectAccept('DB-7: legacy sha-prefix name accepted (rehearsal continuity)', validateRcDbName('lease_purchase_os_rc_3c33e8c7', SHA, ''));
expectRefuse('DB-8: legacy non-prefix refuses — never belonged to this commit', validateRcDbName('lease_purchase_os_rc_deadbeef', SHA, ''), 'not a prefix');
expectRefuse('DB-9: legacy name against different sha refuses', validateRcDbName('lease_purchase_os_rc_3c33e8c7', SHA_B, ''), 'not a prefix');

// rejection of neither form
expectRefuse('DB-10: arbitrary name refuses', validateRcDbName('lease_purchase_os_atlas', SHA, RID), 'mutating runs require');
expectRefuse('DB-11: empty name refuses', validateRcDbName('', SHA, RID), 'mutating runs require');

console.log(`\n${pass}/${pass + fail} controls pass`);
process.exit(fail === 0 ? 0 : 1);
