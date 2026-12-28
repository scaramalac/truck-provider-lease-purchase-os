#!/bin/bash
# Interleaved re-validation of settlement-index-list compression (artifact 46's 5.2x claim).
# Swaps settlement_statements + contractors together, A/B/A/B tight alternation.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
export PGPASSWORD=postgres

Q="SELECT s.id, c.legal_name, s.period_start, s.status, s.net_settlement_cents FROM settlement_statements s JOIN contractors c ON c.id=s.contractor_id AND c.organization_id=s.organization_id WHERE s.organization_id='$OID' ORDER BY s.period_start DESC LIMIT 50"

measure() {
  local total=0
  for i in 1 2 3 4 5 6; do
    t0=$(date +%s%N)
    PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt -c "$Q" >/dev/null 2>&1
    t1=$(date +%s%N)
    total=$((total + (t1-t0)/1000000))
  done
  echo $((total/6))
}

swap() {
  if [ "$1" = hoist ]; then
    SSQ="(((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id())))"
    CTQ="(((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (id = (SELECT app_current_contractor_id())))"
  else
    SSQ="((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id)"
    CTQ="((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(id)"
  fi
  $PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements; CREATE POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements FOR ALL TO PUBLIC USING ($SSQ); COMMIT;" >/dev/null 2>&1
  $PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY tenant_contractor_isolation ON contractors; CREATE POLICY tenant_contractor_isolation ON contractors FOR ALL TO PUBLIC USING ($CTQ); COMMIT;" >/dev/null 2>&1
}

swap base;   B1=$(measure)
swap hoist;  H1=$(measure)
swap base;   B2=$(measure)
swap hoist;  H2=$(measure)
swap base;   B3=$(measure)
echo "SETTLEMENT-LIST interleaved ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2 B3=$B3"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 -v b3=$B3 'BEGIN{printf "pair1=%.2fx pair2=%.2fx driftCheck(B3/B1)=%.2f\n", b1/h1, b2/h2, b3/b1}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'ssOk=' || (pg_get_expr(polqual,polrelid) LIKE '%contractor_visible(contractor_id)%')::text FROM pg_policy WHERE polrelid='settlement_statements'::regclass" 2>&1
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'ctOk=' || (pg_get_expr(polqual,polrelid) LIKE '%contractor_visible(id)%')::text FROM pg_policy WHERE polrelid='contractors'::regclass" 2>&1
