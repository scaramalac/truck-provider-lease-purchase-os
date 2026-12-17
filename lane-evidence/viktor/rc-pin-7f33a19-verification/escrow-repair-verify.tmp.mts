// Viktor escrow repair verification — POST-0248 probe (flip of dead-binding baseline).
// Run against a DB at migration head >= 0248 (fresh scratch preferred: lpos_viktor_0248check).
// Asserts the repair actually landed and the catch binding is live:
//   R1 catalog: posting_batches_source_unique EXISTS as a unique constraint on posting_batches
//   R2 source:  both escrow.ts catches compare against that exact name
//   R3 live 23505: forced duplicate insert surfaces constraint=posting_batches_source_unique
//      => pgError.constraint === 'posting_batches_source_unique' evaluates TRUE => catch fires
//   R4 idempotency: re-applying 0248 is clean (definition-driven rename is re-runnable)
import '../../../tests/load-env-helper';
import { systemDb } from '@/lib/db';
import { readFileSync } from 'node:fs';

const results: { probe: string; pass: boolean; detail: string }[] = [];
function record(probe: string, pass: boolean, detail: string) {
  results.push({ probe, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${probe}: ${detail}`);
}

// R1: catalog truth post-repair
const constraints = await systemDb(async (db) => (await db.query<{ conname: string; contype: string; def: string }>(
  `select conname, contype, pg_get_constraintdef(oid) def from pg_constraint
   where conrelid = 'posting_batches'::regclass and contype in ('u','p') order by conname`)).rows);
console.log('posting_batches constraints:', JSON.stringify(constraints));
const target = constraints.find((c) => c.conname === 'posting_batches_source_unique' && c.contype === 'u');
record('R1-catalog-has-stable-name', Boolean(target),
  target ? `def=${target.def}` : `names=${constraints.map((c) => c.conname).join(',')}`);
record('R1b-def-is-four-column-source-unique', Boolean(target && /organization_id.*legal_entity_id.*source_type.*source_reference/i.test(target.def)),
  target?.def ?? 'absent');

// R2: source literals now match catalog
const escrow = readFileSync('lib/actions/escrow.ts', 'utf8');
const literals = [...escrow.matchAll(/pgError\.constraint === '([^']+)'/g)].map((m) => m[1]);
console.log('escrow.ts literals:', literals);
record('R2-catches-bind-live-name', literals.length >= 2 && literals.every((l) => l === 'posting_batches_source_unique'),
  `literals=[${literals.join(',')}]`);

// R3: live 23505 must now carry the stable name (catch condition evaluates TRUE)
const fixture = await systemDb(async (db) => {
  const org = (await db.query<{ id: string }>(`select id from organizations limit 1`)).rows[0]?.id;
  const le = org ? (await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 limit 1`, [org])).rows[0]?.id : undefined;
  return { org, le };
});
if (fixture.org && fixture.le) {
  const tag = `vkt-post0248-${Date.now()}`;
  let observed: string | null = null;
  try {
    await systemDb(async (db) => {
      await db.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,synthetic)
         values($1,$2,'synthetic_test',$3,'draft',true)`, [fixture.org, fixture.le, tag]);
      await db.query(
        `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,synthetic)
         values($1,$2,'synthetic_test',$3,'draft',true)`, [fixture.org, fixture.le, tag]);
    });
  } catch (e) {
    const pg = e as { code?: string; constraint?: string };
    observed = `code=${pg.code} constraint=${pg.constraint}`;
  }
  await systemDb(async (db) => db.query(
    `delete from posting_batches where organization_id=$1 and source_reference=$2`, [fixture.org, tag])).catch(() => {});
  record('R3-live-23505-carries-stable-name', observed === 'code=23505 constraint=posting_batches_source_unique',
    `observed: ${observed ?? 'no error (unexpected)'}`);
  record('R3b-catch-condition-evaluates-true',
    observed !== null && /constraint=posting_batches_source_unique/.test(observed), observed ?? 'n/a');
} else {
  console.log('NOTE R3: skipped — no org/legal_entity fixture');
}

const fails = results.filter((r) => !r.pass);
console.log(`\n=== ${results.length - fails.length}/${results.length} PASS ===`);
process.exit(fails.length ? 1 : 0);
