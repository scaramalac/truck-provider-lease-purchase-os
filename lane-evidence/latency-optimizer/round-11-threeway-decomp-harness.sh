#!/bin/bash
# Three-way cost decomposition: baseline texture vs hoisted texture vs RLS-bypassed superuser.
# Decomposes: total RLS cost (base/bypass), repair capture (base/hoist), residue (hoist/bypass).
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
export PGPASSWORD=postgres

measure_as() {
  local role=$1 pass=$2
  PGPASSWORD=$pass $PSQL -U $role -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; total numeric := 0; n int := 10; dummy bigint;
BEGIN
  PERFORM set_config('app.organization_id', '$OID', false);
  SELECT count(*) INTO dummy FROM settlement_lines WHERE organization_id = '$OID';
  FOR i IN 1..n LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM settlement_lines WHERE organization_id = '$OID';
    total := total + extract(epoch from (clock_timestamp() - t0)) * 1000;
  END LOOP;
  RAISE NOTICE '%', round(total / n, 3);
END \$\$;
SQL
}

swap() {
  if [ "$1" = hoist ]; then
    SS="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id()))))"
    SL="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = (SELECT app_current_contractor_id())))))))"
  else
    SS="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id))"
    SL="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND ((app_actor_type() <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = app_current_contractor_id()))))))"
  fi
  out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements; CREATE POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements FOR ALL TO PUBLIC USING $SS; DROP POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines; CREATE POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines FOR ALL TO PUBLIC USING $SL; COMMIT;" 2>&1)
  if echo "$out" | grep -qi error; then echo "SWAP-ERROR: $out" >&2; fi
}

# interleaved three-way: base, bypass, hoist, bypass, base — superuser bypass immune to swaps
swap base
B1=$(measure_as lpos_runtime_management rob-local-only)
S1=$(measure_as postgres postgres)
swap hoist
H1=$(measure_as lpos_runtime_management rob-local-only)
S2=$(measure_as postgres postgres)
swap base
B2=$(measure_as lpos_runtime_management rob-local-only)
S3=$(measure_as postgres postgres)
echo "THREE-WAY ms: baseline1=$B1 bypass1=$S1 hoisted1=$H1 bypass2=$S2 baseline2=$B2 bypass3=$S3"
awk -v b1=$B1 -v s1=$S1 -v h1=$H1 -v s2=$S2 -v b2=$B2 -v s3=$S3 'BEGIN{
  printf "totalRLS(base/bypass)=%.1fx capture(base/hoist)=%.1fx residue(hoist/bypass)=%.2fx drift(bypass stability)=%.2f\n", b1/s1, b1/h1, h1/s2, s3/s1
  printf "captureShare=%.1f%% of total RLS cost removed by repair\n", (1 - (h1/b1)) / (1 - (s1/b1)) * 100
}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'ssOk=' || (pg_get_expr(polqual,polrelid) LIKE '%contractor_visible(contractor_id)%')::text FROM pg_policy WHERE polrelid='settlement_statements'::regclass" 2>&1
