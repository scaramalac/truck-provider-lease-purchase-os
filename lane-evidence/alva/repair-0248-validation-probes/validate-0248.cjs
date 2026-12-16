const fs = require('fs');
const { Client } = require('pg');
for (const f of ['.env', '.env.operations']) {
  if (!fs.existsSync(f)) continue;
  for (const line of fs.readFileSync(f, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
(async () => {
  const url = new URL(process.env.MIGRATION_DATABASE_URL);
  url.pathname = '/postgres';
  const admin = new Client({ connectionString: url.toString() });
  await admin.connect();
  await admin.query('drop database if exists lpos_alva_0248check');
  await admin.query('create database lpos_alva_0248check');
  await admin.end();
  url.pathname = '/lpos_alva_0248check';
  const c = new Client({ connectionString: url.toString() });
  await c.connect();
  console.log('applying 0001_foundation...');
  await c.query(fs.readFileSync('db/migrations/0001_foundation.sql', 'utf8'));
  const before = await c.query(`select conname from pg_constraint where conrelid='posting_batches'::regclass and contype='u' and pg_get_constraintdef(oid) ilike 'unique (organization_id, legal_entity_id, source_type, source_reference)%'`);
  console.log('PRE-REPAIR constraint name:', before.rows[0]?.conname);
  console.log('PRE-REPAIR catch matches:', before.rows[0]?.conname === 'posting_batches_source_unique', '(must be FALSE — failing-first)');
  // simulate the violation and inspect what the error carries
  const probe = async () => {
    try {
      await c.query(`insert into posting_batches(organization_id,legal_entity_id,source_type,source_reference,batch_date,prepared_by,posting_user_id,status,synthetic) values('00000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002','escrow','k',current_date,'00000000-0000-0000-0000-000000000003','00000000-0000-0000-0000-000000000003','draft',true)`);
    } catch (e) { return { code: e.code, constraint: e.constraint, message: (e.message||'').slice(0,90) }; }
  };
  console.log('(probe insert requires real columns — checking schema first)');
  const cols = await c.query(`select column_name from information_schema.columns where table_name='posting_batches' order by ordinal_position`);
  console.log('posting_batches columns:', cols.rows.map(r=>r.column_name).join(','));
  await c.end();
})().catch(e => { console.error('ERR', (e.message||e).slice(0,300)); process.exit(1); });
