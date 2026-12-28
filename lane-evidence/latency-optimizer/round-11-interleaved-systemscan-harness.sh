#!/bin/bash
# Estate-wide system-actor scan: full-table freight scan as lpos_runtime_system —
# the batch/analytics texture. In-session, interleaved, n=1 pairs x3 (baseline ~25-30s each).
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; ms numeric; dummy bigint;
BEGIN
  SELECT count(*) INTO dummy FROM freight_transactions;
  t0 := clock_timestamp();
  SELECT count(*) INTO dummy FROM freight_transactions;
  ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
  RAISE NOTICE '%', round(ms, 1);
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
  if echo "$out" | grep -qi error; then echo "SWAP-ERROR: $out" >&2; fi
}

swap base;  B1=$(measure)
swap hoist; H1=$(measure)
swap base;  B2=$(measure)
swap hoist; H2=$(measure)
swap base
echo "SYSTEM-ESTATE-SCAN ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 'BEGIN{printf "pair1=%.1fx pair2=%.1fx\n", b1/h1, b2/h2}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'finalRestoreOk=' || (pg_get_expr(polqual, polrelid) = '((app_actor_type() = ''system''::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> ''contractor''::text) OR (contractor_id = app_current_contractor_id()))))')::text FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>&1
