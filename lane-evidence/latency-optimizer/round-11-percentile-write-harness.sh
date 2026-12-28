#!/bin/bash
# Write-plane percentile anatomy: batch31 insert enforcement, per-iteration server-side
# timing, no delete in measurement loop (bulk cleanup after). Pair swap, interleaved.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres

measure2() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE 'p50=[0-9.]+ p95=[0-9.]+ p99=[0-9.]+ max=[0-9.]+' | tail -1
DO \$\$
DECLARE sid uuid; o uuid; t0 timestamptz; timings numeric[] := '{}';
BEGIN
  SELECT statement_id, org INTO sid, o FROM pct_write_arrangement WHERE worker = 1;
  FOR i IN 1..40 LOOP
    t0 := clock_timestamp();
    INSERT INTO settlement_lines(id, organization_id, settlement_statement_id, line_type, amount_cents, description)
    SELECT gen_random_uuid(), o, sid, 'linehaul_revenue', 100000, 'pct-write-probe'
    FROM generate_series(1,31);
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
# cleanup probe rows so repeated runs don't accumulate
$PSQL -U postgres -h localhost -d $DB -qAt -c "DELETE FROM settlement_lines WHERE description='pct-write-probe'" >/dev/null 2>&1
echo cleaned
