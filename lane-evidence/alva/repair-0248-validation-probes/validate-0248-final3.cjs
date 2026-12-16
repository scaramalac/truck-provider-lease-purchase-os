const fs = require('fs');
const { Client } = require('pg');
for (const f of ['.env', '.env.operations']) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && process.env[m[1]] === undefined) process.env[m[1] === undefined ? m[1] : m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
(async () => {
  const url = new URL(process.env.MIGRATION_DATABASE_URL);
  url.pathname = '/lpos_alva_0248check';
  const c = new Client({ connectionString: url.toString() });
  await c.connect();
  await c.query(`set app.actor_type = 'system'`);
  const ORG = '00000000-0000-0000-0000-000000000001', LE = '00000000-0000-0000-0000-000000000002';
  await c.query(`insert into organizations(id,legal_name) values($1,'probe-org') on conflict do nothing`, [ORG]);
  await c.query(`insert into legal_entities(id,organization_id,legal_name,entity_type) values($1,$2,'probe-le','llc') on conflict do nothing`, [LE, ORG]);
  const ins = `insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,status,synthetic) values($1,$2,'escrow','same-key','draft',true)`;
  await c.query(ins, [ORG, LE]);
  try {
    await c.query(ins, [ORG, LE]);
    console.log('VIOLATION NOT RAISED — unexpected');
  } catch (e) {
    console.log('violation code:', e.code);
    console.log('violation constraint field:', e.constraint);
    console.log('catch fires (23505 + posting_batches_source_unique):', e.code === '23505' && e.constraint === 'posting_batches_source_unique', '(must be TRUE)');
    console.log('message head:', (e.message||'').slice(0, 120));
  }
  await c.query(fs.readFileSync('db/migrations/0248_posting_batches_source_unique_constraint_name.sql', 'utf8'));
  console.log('migration re-application: clean (idempotent-safe)');
  await c.end();
})().catch(e => { console.error('ERR', (e.message||e).slice(0,300)); process.exit(1); });
