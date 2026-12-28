#!/bin/bash
# Percentile anatomy of scan latency: per-iteration timings captured server-side,
# p50/p95/p99/max emitted for both textures, interleaved. settlement_lines pair swap.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
export PGPASSWORD=postgres

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE 'p50=[0-9.]+ p95=[0-9.]+ p99=[0-9.]+ max=[0-9.]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; ms numeric; dummy bigint;
        timings numeric[] := '{}';
BEGIN
  PERFORM set_config('app.organization_id', '$OID', false);
  SELECT count(*) INTO dummy FROM settlement_lines WHERE organization_id = '$OID';
  FOR i IN 1..40 LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM settlement_lines WHERE organization_id = '$OID';
    ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
    timings := timings || ms;
  END LOOP;
  SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY x) INTO ms FROM unnest(timings) x;
  RAISE NOTICE 'p50=%', round(ms, 2);
  RAISE NOTICE 'p95=%', round((SELECT percentile_cont(0.95) WITHIN GROUP (ORDER BY x) FROM unnest(timings) x), 2);
  RAISE NOTICE 'p99=%', round((SELECT percentile_cont(0.99) WITHIN GROUP (ORDER BY x) FROM unnest(timings) x), 2);
  RAISE NOTICE 'max=%', round((SELECT max(x) FROM unnest(timings) x), 2);
END \$\$;
SQL
}
# emit as single-line format
measure2() {
  out=$(PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL
DO \$\$
DECLARE t0 timestamptz; dummy bigint; timings numeric[] := '{}';
BEGIN
  PERFORM set_config('app.organization_id', '$OID', false);
  SELECT count(*) INTO dummy FROM settlement_lines WHERE organization_id = '$OID';
  FOR i IN 1..40 LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM settlement_lines WHERE organization_id = '$OID';
    timings := timings || (extract(epoch from (clock_timestamp() - t0)) * 1000);
  END LOOP;
  RAISE NOTICE 'p50=% p95=% p99=% max=%',
    round((SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY x) FROM unnest(timings) x)::numeric, 2),
    round((SELECT percentile_cont(0.95) WITHIN GROUP (ORDER BY x) FROM unnest(timings) x)::numeric, 2),
    round((SELECT percentile_cont(0.99) WITHIN GROUP (ORDER BY x) FROM unnest(timings) x)::numeric, 2),
    round((SELECT max(x) FROM unnest(timings) x)::numeric, 2);
END \$\$;
SQL
)
  echo "$out" | grep -oE 'p50=[0-9.]+ p95=[0-9.]+ p99=[0-9.]+ max=[0-9.]+' | tail -1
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
  if echo "$out" | grep -qi error; then echo "SWAP-$1-ERROR: $out" >&2; fi
}

swap base;  echo "baseline: $(measure2)"
swap hoist; echo "hoisted:  $(measure2)"
swap base;  echo "baseline2: $(measure2)"
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'ssRestoreOk=' || (pg_get_expr(polqual,polrelid) LIKE '%contractor_visible(contractor_id)%')::text FROM pg_policy WHERE polrelid='settlement_statements'::regclass" 2>&1
