// Post-0245 upgrade-path verification — run after Arsen's repair migration lands.
// Usage: node .tmp-validation/pf-upgrade-verify.cjs <db> <migration-file>
// Verifies: neutralization of draft-era events, keyed-reversal backfill pairing,
// active-event preservation, view inertness for unposted origins.
const fs = require('fs');
const { Client } = require('pg');
for (const file of ['.env', '.env.operations']) {
  if (!fs.existsSync(file)) continue;
  for (const line of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim());
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
}
const dbName = process.argv[2] || 'lpos_alva_pfpositive';
const out = {};
function rec(name, pass, detail) {
  out[name] = { pass, detail };
  console.log((pass ? 'PASS' : 'FAIL') + ' ' + name + ' ' + detail);
}
(async () => {
  const url = new URL(process.env.MIGRATION_DATABASE_URL);
  url.pathname = '/' + dbName;
  const c = new Client({ connectionString: url.toString(), connectionTimeoutMillis: 8000 });
  await c.connect();
  try {
    // 1. neutralization: every recoupment event on an unposted recouping statement has exactly-one exact-amount paired reversal
    const unpaired = await c.query(`
      select e.id, e.amount_cents, e.source_reference, ss.status
        from settlement_floor_deferral_events e
        join settlement_statements ss on ss.id = e.settlement_statement_id
       where e.event_type = 'recoupment'
         and ss.status in ('draft','pending_review','approved')
         and not exists (
           select 1 from settlement_floor_deferral_events r
            where r.event_type = 'recoupment_reversal'
              and r.reverses_event_id = e.id
              and r.amount_cents = e.amount_cents)
    `);
    rec('U1-draft-era-events-neutralized', unpaired.rowCount === 0, 'unpaired draft-era recoupments=' + unpaired.rowCount + (unpaired.rowCount ? ' ' + JSON.stringify(unpaired.rows.slice(0, 3)) : ''));

    // 2. neutralization reversal rows carry the migration marker lineage
    const markers = await c.query(`
      select count(*)::int n from settlement_floor_deferral_events
       where event_type = 'recoupment_reversal' and source_reference like 'migration-0245-neutralize:%'
    `);
    rec('U2-neutralization-marker-present', markers.rows[0].n > 0, 'marker rows=' + markers.rows[0].n);

    // 3. keyed-reversal backfill: the staged correction/void-style reversals gained reverses_event_id
    const bf = await c.query(`
      select source_reference, reverses_event_id is not null paired, amount_cents
        from settlement_floor_deferral_events
       where source_reference like 'settlement-reversal-legacy:floor-recoupment-%' or source_reference = 'bf-event-2:void-reversal'
    `).catch((e) => ({ rows: [], error: e.message }));
    const bfRows = bf.rows || [];
    rec('U3-keyed-reversals-backfilled', bfRows.length === 2 && bfRows.every((r) => r.paired), JSON.stringify(bfRows));

    // 4. active events on posted statements untouched (still unpaired, active)
    const activePosted = await c.query(`
      select count(*)::int total,
             count(*) filter (where exists (select 1 from settlement_floor_deferral_events r where r.event_type='recoupment_reversal' and r.reverses_event_id = e.id))::int reversed
        from settlement_floor_deferral_events e
        join settlement_statements ss on ss.id = e.settlement_statement_id
       where e.event_type = 'recoupment' and ss.status = 'posted'
         and e.source_reference like 'bf-event-%'
    `);
    rec('U4-posted-statement-events-preserved', activePosted.rows[0].total === 2, 'bf events total=' + activePosted.rows[0].total + ' reversal-paired=' + activePosted.rows[0].reversed + ' (paired expected: both fully reversed in fixture)');

    // 5. view inertness: draft-origin legacy deferral invisible
    const view = await c.query(`
      select count(*)::int n from settlement_floor_deferral_open_balances v
        join settlement_floor_deferrals d on d.id = v.settlement_floor_deferral_id
        join settlement_statements o on o.id = d.origin_settlement_statement_id
       where o.status <> 'posted' and d.source_reference in ('legacy-deferral','bf-deferral')
    `).catch((e) => ({ rows: [{ n: -1 }], error: e.message }));
    rec('U5-draft-origin-invisible-post-upgrade', view.rows[0].n === 0, 'visible unposted-origin rows=' + view.rows[0].n + (view.error ? ' err:' + view.error.slice(0, 80) : ''));

    // 6. schema additions present
    const cols = await c.query(`
      select count(*)::int n from information_schema.columns
       where table_name = 'settlement_floor_deferral_events' and column_name = 'reverses_event_id'
    `);
    rec('U6-reverses-event-id-column-exists', cols.rows[0].n === 1, 'columns=' + cols.rows[0].n);
    const seqCol = await c.query(`
      select count(*)::int n from information_schema.columns
       where table_name = 'settlement_floor_deferral_dispute_events' and column_name = 'event_seq'
    `);
    rec('U7-dispute-event-seq-exists', seqCol.rows[0].n === 1, 'columns=' + seqCol.rows[0].n);
  } finally { await c.end(); }
  const failed = Object.keys(out).filter((k) => !out[k].pass);
  console.log('UPGRADE_ROLLUP ' + JSON.stringify({ total: Object.keys(out).length, failed }));
})().catch((e) => { console.error('FATAL ' + (e.message || String(e))); process.exit(2); });
