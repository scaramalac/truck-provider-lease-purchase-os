#!/bin/bash
# Cold-cache measurement: restart postgres, measure FIRST-RUN latency of the byte-fixed
# contractor freight query immediately after restart (cold) vs subsequent runs (warm).
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
PGCTL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/pg_ctl.exe
DB=lpos_latency_round11
CID=985f0ac9-603d-4b85-91bc-21dfd44f665e
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
export PGPASSWORD=rob-local-only

$PGCTL -D "C:/Users/scara/lane-work/pgsql16/data" restart -l /tmp/pg.log -w -t 60 >/dev/null 2>&1
sleep 2
# first-run (cold) then 5 warm runs, each in fresh session with GUCs
for run in cold warm1 warm2 warm3; do
  t0=$(date +%s%N)
  $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt 2>/dev/null >/dev/null <<SQL
SET app.organization_id='$OID'; SET app.contractor_id='$CID';
SELECT count(*) FROM freight_transactions WHERE organization_id='$OID' AND contractor_id='$CID';
SQL
  t1=$(date +%s%N)
  echo "$run: $(( (t1-t0)/1000000 ))ms"
done
