#!/bin/bash
# CORRECTED parallel-writer sweep: errors visible, server-side verified arrangement.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=rob-local-only

writer() {
  local w=$1
  $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt -e > /tmp/writer-$w.log 2>&1 <<SQL
DO \$\$
DECLARE sid uuid; o uuid;
BEGIN
  SELECT statement_id, org INTO sid, o FROM conc_write_arrangement WHERE worker = $w;
  FOR b IN 1..10 LOOP
    INSERT INTO settlement_lines(id, organization_id, settlement_statement_id, line_type, amount_cents, description)
    SELECT gen_random_uuid(), o, sid, 'linehaul_revenue', 100000, 'conc-write-probe'
    FROM generate_series(1,10);
  END LOOP;
END \$\$;
SQL
}

for wcount in 1 2 4 8; do
  PGPASSWORD=postgres $PSQL -U postgres -h localhost -d $DB -qAt -c "DELETE FROM settlement_lines WHERE description='conc-write-probe'" >/dev/null 2>&1
  start=$(date +%s%N)
  for w in $(seq 1 $wcount); do writer $w & done
  wait
  end=$(date +%s%N)
  ms=$(( (end - start) / 1000000 ))
  rows=$(PGPASSWORD=postgres $PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT count(*) FROM settlement_lines WHERE description='conc-write-probe'" 2>/dev/null)
  errs=$(cat /tmp/writer-*.log 2>/dev/null | grep -ci error)
  echo "writers=$wcount wall=${ms}ms rows_inserted=$rows errors=$errs rows_per_sec=$(( rows * 1000 / (ms>0?ms:1) ))"
done
