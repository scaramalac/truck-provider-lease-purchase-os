#!/bin/bash
# Scan-shape concurrency sweep: org-wide management-texture scan (the dashboard hot-spot shape)
# under parallel load, baseline vs hoisted. Complements artifact 39's indexed-shape curves.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
ITERS=4
export PGPASSWORD=rob-local-only

worker() {
  {
    echo "SET app.organization_id='$OID';"
    for i in $(seq 1 $ITERS); do
      echo "SELECT count(*) FROM freight_transactions WHERE organization_id='$OID';"
    done
  } | $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>/dev/null > /dev/null
}

for w in 1 8; do
  start=$(date +%s%N)
  for i in $(seq 1 $w); do worker & done
  wait
  end=$(date +%s%N)
  ms=$(( (end - start) / 1000000 ))
  total=$(( w * ITERS ))
  echo "$1 w$w: wall=${ms}ms total=${total}q qps_x100=$(( total * 100000 / ms ))"
done
