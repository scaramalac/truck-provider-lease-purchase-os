#!/bin/bash
# Concurrency sweep: workers 1,2,4,8,16 x 20 iterations each, throughput vs parallelism.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
CID=985f0ac9-603d-4b85-91bc-21dfd44f665e
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
ITERS=20
export PGPASSWORD=rob-local-only

worker() {
  {
    echo "SET app.organization_id='$OID'; SET app.contractor_id='$CID';"
    for i in $(seq 1 $ITERS); do
      echo "SELECT count(*) FROM freight_transactions WHERE organization_id='$OID' AND contractor_id='$CID';"
    done
  } | $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt 2>/dev/null > /dev/null
}

phase() {
  local label=$1
  for w in 1 2 4 8 16; do
    local start=$(date +%s%N)
    for i in $(seq 1 $w); do worker & done
    wait
    local end=$(date +%s%N)
    local ms=$(( (end - start) / 1000000 ))
    local total=$(( w * ITERS ))
    local qps=$(( total * 1000 / ms ))
    echo "$label w$w: wall=${ms}ms total=${total}q throughput=${qps}q/s perquery=$(( ms / total ))ms"
  done
}
phase "$1"
