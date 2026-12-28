#!/bin/bash
# Contractor-plane percentile anatomy: indexed contractor-scoped freight query,
# the portal read path. In-session, contractor role, interleaved.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
CID=985f0ac9-603d-4b85-91bc-21dfd44f665e
export PGPASSWORD=postgres

measure2() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE 'p50=[0-9.]+ p95=[0-9.]+ p99=[0-9.]+ max=[0-9.]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; dummy bigint; timings numeric[] := '{}';
BEGIN
  PERFORM set_config('app.organization_id', '$OID', false);
  PERFORM set_config('app.contractor_id', '$CID', false);
  SELECT count(*) INTO dummy FROM freight_transactions WHERE organization_id = '$OID' AND contractor_id = '$CID';
  FOR i IN 1..40 LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM freight_transactions WHERE organization_id = '$OID' AND contractor_id = '$CID';
    timings := timings || (extract(epoch from (clock_timestamp() - t0)) * 1000);
  END LOOP;
  RAISE NOTICE 'p50=% p95=% p99=% max=%',
    round((SELECT percentile_cont(0.5) WITHIN GROUP (ORDER BY x) FROM unnest(timings) x)::numeric, 2),
    round((SELECT percentile_cont(0.95) WITHIN GROUP (ORDER BY x) FROM unnest(timings) x)::numeric, 2),
    round((SELECT percentile_cont(0.99) WITHIN GROUP (ORDER BY x) FROM unnest(timings) x)::numeric, 2),
    round((SELECT max(x) FROM unnest(timings) x)::numeric, 2);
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

swap base;  echo "baseline: $(measure2)"
swap hoist; echo "hoisted:  $(measure2)"
swap base;  echo "baseline2: $(measure2)"
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'finalRestoreOk=' || (pg_get_expr(polqual, polrelid) = '((app_actor_type() = ''system''::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> ''contractor''::text) OR (contractor_id = app_current_contractor_id()))))')::text FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>&1
