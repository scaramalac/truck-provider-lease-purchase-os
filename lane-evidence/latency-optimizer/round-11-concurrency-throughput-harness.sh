#!/bin/bash
# Concurrency-throughput measurement: 8 parallel contractor-role sessions,
# each executing ITERS contractor-scoped freight queries. Wall time for all
# workers = throughput ceiling under parallel load. Baseline vs hoisted policy.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
CID=985f0ac9-603d-4b85-91bc-21dfd44f665e
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
ITERS=40
WORKERS=8
export PGPASSWORD=rob-local-only

worker() {
  {
    echo "SET app.organization_id='$OID'; SET app.contractor_id='$CID';"
    for i in $(seq 1 $ITERS); do
      echo "SELECT count(*) FROM freight_transactions WHERE organization_id='$OID' AND contractor_id='$CID';"
    done
  } | $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt 2>/dev/null > /dev/null
}

run_phase() {
  local label=$1
  local results=""
  for rep in 1 2 3; do
    local start=$(date +%s%N)
    for w in $(seq 1 $WORKERS); do worker & done
    wait
    local end=$(date +%s%N)
    local ms=$(( (end - start) / 1000000 ))
    local qps=$(( WORKERS * ITERS * 1000 / ms ))
    results="$results $ms"
    echo "$label rep$rep: wall=${ms}ms throughput=${qps} q/s"
  done
  echo "$label walls:$results"
}

case "$1" in
  baseline) run_phase baseline ;;
  hoisted) run_phase hoisted ;;
esac
