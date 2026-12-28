#!/bin/bash
# Three-way decomposition for freight_transactions — the flagship genus.
# n=3 (baseline scans ~3.3s each).
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
export PGPASSWORD=postgres

measure_as() {
  local role=$1 pass=$2
  PGPASSWORD=$pass $PSQL -U $role -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; total numeric := 0; n int := 3; dummy bigint;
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
  if echo "$out" | grep -qi error; then echo "SWAP-ERROR: $out" >&2; fi
}

swap base
B1=$(measure_as lpos_runtime_management rob-local-only)
S1=$(measure_as postgres postgres)
swap hoist
H1=$(measure_as lpos_runtime_management rob-local-only)
S2=$(measure_as postgres postgres)
swap base
B2=$(measure_as lpos_runtime_management rob-local-only)
echo "THREE-WAY freight ms: B1=$B1 bypass1=$S1 H1=$H1 bypass2=$S2 B2=$B2"
awk -v b1=$B1 -v s1=$S1 -v h1=$H1 -v s2=$S2 -v b2=$B2 'BEGIN{
  printf "totalRLS=%.1fx capture=%.1fx residue=%.2fx captureShare=%.1f%%\n", b1/s1, b1/h1, h1/s2, (1-(h1/b1))/(1-(s1/b1))*100
}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'finalRestoreOk=' || (pg_get_expr(polqual, polrelid) = '((app_actor_type() = ''system''::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> ''contractor''::text) OR (contractor_id = app_current_contractor_id()))))')::text FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>&1
