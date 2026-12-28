#!/bin/bash
# Interleaved scan-shape validation: org-wide freight scan, A/B/A/B single-query latency.
# Adjacent pairs ~40s apart — tighter than any demonstrated drift timescale.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
export PGPASSWORD=postgres

Q="SELECT count(*) FROM freight_transactions WHERE organization_id='$OID'"

measure() {
  t0=$(date +%s%N)
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt -c "SET app.organization_id='$OID'; $Q" >/dev/null 2>&1
  t1=$(date +%s%N)
  echo $(( (t1-t0)/1000000 ))
}

swap() {
  if [ "$1" = hoist ]; then
    TXT="BEGIN; DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions; CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR ((organization_id = (SELECT app_current_organization_id())) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id())))))); COMMIT;"
  else
    TXT="BEGIN; DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions; CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING (((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id()))))); COMMIT;"
  fi
  $PSQL -U postgres -h localhost -d $DB -qAt -c "$TXT" >/dev/null 2>&1
}

swap base;  B1=$(measure)
swap hoist; H1=$(measure)
swap base;  B2=$(measure)
swap hoist; H2=$(measure)
swap base;  B3=$(measure)
echo "SCAN interleaved ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2 B3=$B3"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 -v b3=$B3 'BEGIN{printf "pair1=%.1fx pair2=%.1fx driftCheck(B3/B1)=%.2f\n", b1/h1, b2/h2, b3/b1}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'restoreOk=' || (pg_get_expr(polqual, polrelid) = '((app_actor_type() = ''system''::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> ''contractor''::text) OR (contractor_id = app_current_contractor_id()))))')::text FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>&1
