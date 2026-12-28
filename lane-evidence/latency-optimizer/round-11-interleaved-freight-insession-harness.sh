#!/bin/bash
# In-session interleaved freight scan — artifact 50 predicted true ratio far above the
# connection-diluted 16x. n=5 (baseline scan ~3.4s each).
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
export PGPASSWORD=postgres

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; total numeric := 0; n int := 5; dummy bigint;
BEGIN
  PERFORM set_config('app.organization_id', '$OID', false);
  SELECT count(*) INTO dummy FROM freight_transactions WHERE organization_id = '$OID';
  FOR i IN 1..n LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM freight_transactions WHERE organization_id = '$OID';
    total := total + extract(epoch from (clock_timestamp() - t0)) * 1000;
  END LOOP;
  RAISE NOTICE '%', round(total / n, 3);
END \$\$;
SQL
}

swap() {
  if [ "$1" = hoist ]; then
    TXT="BEGIN; DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions; CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR ((organization_id = (SELECT app_current_organization_id())) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id())))))); COMMIT;"
  else
    TXT="BEGIN; DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions; CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING (((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id()))))); COMMIT;"
  fi
  out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "$TXT" 2>&1)
  if echo "$out" | grep -qi error; then echo "SWAP-$1-ERROR: $out" >&2; fi
}

swap base;  B1=$(measure)
swap hoist; H1=$(measure)
swap base;  B2=$(measure)
swap hoist; H2=$(measure)
swap base;  B3=$(measure)
echo "FREIGHT-SCAN in-session mean ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2 B3=$B3"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 -v b3=$B3 'BEGIN{printf "pair1=%.1fx pair2=%.1fx driftCheck=%.2f\n", b1/h1, b2/h2, b3/b1}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'finalRestoreOk=' || (pg_get_expr(polqual, polrelid) = '((app_actor_type() = ''system''::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> ''contractor''::text) OR (contractor_id = app_current_contractor_id()))))')::text FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>&1
