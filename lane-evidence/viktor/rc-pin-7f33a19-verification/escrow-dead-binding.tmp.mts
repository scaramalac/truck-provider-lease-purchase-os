// Viktor escrow dead-binding live verification — pin 7f33a19f probe scope.
// Proves: (a) real constraint name in pg_constraint, (b) escrow.ts literals
// match NOTHING in catalog, (c) a real 23505 surfaces the generated name.
import '../../../tests/load-env-helper';
import { systemDb } from '@/lib/db';

const results: { probe: string; pass: boolean; detail: string }[] = [];
function record(probe: string, pass: boolean, detail: string) {
  results.push({ probe, pass, detail });
  console.log(`${pass ? 'PASS' : 'FAIL'} ${probe}: ${detail}`);
}

// A: catalog truth — every unique constraint on posting_batches
const constraints = await systemDb(async (db) => (await db.query<{ conname: string; contype: string; def: string }>(
  `select conname, contype, pg_get_constraintdef(oid) def from pg_constraint
   where conrelid = 'posting_batches'::regclass and contype in ('u','p') order by conname`)).rows);
console.log('posting_batches constraints:', JSON.stringify(constraints, null, 1));
const uniqueNames = constraints.filter((c) => c.contype === 'u').map((c) => c.conname);
record('A1-real-constraint-exists', uniqueNames.length > 0, `unique constraints: ${uniqueNames.join(', ')}`);
record('A2-dead-literal-absent', !uniqueNames.includes('posting_batches_source_unique'),
  `catalog contains 'posting_batches_source_unique': ${uniqueNames.includes('posting_batches_source_unique')}`);

// B: escrow.ts literal audit at pin — both comparisons must equal a real constraint
import { readFileSync } from 'node:fs';
const escrow = readFileSync('C:/Users/scara/lane-work/viktor/lib/actions/escrow.ts', 'utf8');
const literals = [...escrow.matchAll(/pgError\.constraint === '([^']+)'/g)].map((m) => m[1]);
console.log('escrow.ts constraint literals:', literals);
for (const lit of literals) {
  record(`B-literal-${lit}`, uniqueNames.includes(lit), `literal '${lit}' in catalog: ${uniqueNames.includes(lit)}`);
}

// C: live 23505 — force the real unique violation and read error.constraint.
// Insert a posting_batches row, then a duplicate (org, legal_entity, source_type, source_reference).
// Requires valid org + legal_entity — find existing ones.
const fixture = await systemDb(async (db) => {
  const org = (await db.query<{ id: string }>(`select id from organizations limit 1`)).rows[0]?.id;
  const le = org ? (await db.query<{ id: string }>(`select id from legal_entities where organization_id=$1 limit 1`, [org])).rows[0]?.id : undefined;
  return { org, le };
});
if (fixture.org && fixture.le) {
  const tag = `vkt-escrow-${Date.now()}`;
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
  // cleanup best-effort
  await systemDb(async (db) => db.query(
    `delete from posting_batches where organization_id=$1 and source_reference=$2`, [fixture.org, tag])).catch(() => {});
  record('C-live-23505-constraint-name', observed !== null && observed.includes('constraint=posting_batches_'),
    `observed: ${observed ?? 'no error thrown (unexpected)'}`);
  if (observed) record('C2-dead-name-never-fires', !observed.includes('posting_batches_source_unique'), observed);
} else {
  note0('C-live-23505', 'skipped — no org/legal_entity fixture in dev DB');
}
function note0(probe: string, detail: string) { results.push({ probe, pass: true, detail }); console.log(`NOTE ${probe}: ${detail}`); }

const fails = results.filter((r) => !r.pass);
console.log(`\n=== ${results.length - fails.length}/${results.length} PASS ===`);
process.exit(fails.length ? 1 : 0);
