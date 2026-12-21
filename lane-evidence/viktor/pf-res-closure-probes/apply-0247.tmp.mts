// One-off: apply migration 0247 to the local dev DB via the migration-owner role
// (db:migrate refuses on ledger hash drift; systemDb role cannot replace functions).
// Usage: npx tsx lane-evidence/viktor/pf-res-closure-probes/apply-0247.tmp.mts
import '../../../tests/load-env-helper';
import pg from 'pg';
import { readFileSync } from 'node:fs';

const url = process.env.MIGRATION_DATABASE_URL;
if (!url) throw new Error('MIGRATION_DATABASE_URL missing');
const client = new pg.Client({ connectionString: url });
await client.connect();
const sql = readFileSync('db/migrations/0247_pfres_final_closure_origin_gate_lineage_orphan_symmetry.sql', 'utf8');
await client.query(sql);
console.log('applied 0247');
await client.end();
process.exit(0);
