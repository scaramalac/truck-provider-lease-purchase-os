#!/bin/bash
# Write-plane percentile replication: batch31 insert enforcement cost, A/B/A.
# statements+lines policies swapped as a PAIR (R11-L52). Probe rows cleaned in-loop.
export PGPASSWORD=postgres
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
ORG=1109cf31-7e46-41ae-bf6d-47f942201c62

SS_CANON="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id))"
SS_HOIST="((((select app_actor_type()) = 'system'::text) OR (organization_id = (select app_current_organization_id()))) AND (((select app_actor_type()) <> 'contractor'::text) OR (contractor_id = (select app_current_contractor_id()))))"
SL_CANON="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND ((app_actor_type() <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = app_current_contractor_id()))))))"
SL_HOIST="((((select app_actor_type()) = 'system'::text) OR (organization_id = (select app_current_organization_id()))) AND (((select app_actor_type()) <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = (select app_current_contractor_id())))))))"

swap() {
  if [ "$1" = hoist ]; then SSE="$SS_HOIST"; SLE="$SL_HOIST"; else SSE="$SS_CANON"; SLE="$SL_CANON"; fi
  $PSQL -U postgres -h localhost -d $DB -qAt -c "ALTER POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements USING ($SSE)" >/dev/null 2>&1
  $PSQL -U postgres -h localhost -d $DB -qAt -c "ALTER POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines USING ($SLE)" >/dev/null 2>&1
}

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -3 | tr '\n' ' '
DO \$\$
DECLARE sid uuid; t0 timestamptz; arr numeric[] := '{}'; ms numeric;
BEGIN
  SELECT id INTO sid FROM settlement_statements WHERE organization_id='$ORG' LIMIT 1;
  FOR i IN 1..12 LOOP
    t0 := clock_timestamp();
    INSERT INTO settlement_lines(id, organization_id, settlement_statement_id, line_type, amount_cents, description)
    SELECT gen_random_uuid(), '$ORG', sid, 'linehaul_revenue', 100000, 'writepct-probe'
    FROM generate_series(1,31);
    ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
    arr := arr || ms;
    DELETE FROM settlement_lines WHERE description='writepct-probe' AND settlement_statement_id=sid;
  END LOOP;
  RAISE NOTICE 'p50=% p95=% max=%', round(((select percentile_cont(0.5) within group (order by x) from unnest(arr) x))::numeric,1), round(((select percentile_cont(0.95) within group (order by x) from unnest(arr) x))::numeric,1), round(((select max(x) from unnest(arr) x))::numeric,1);
END \$\$;
SQL
}

swap base;  B1=$(measure)
swap hoist; H1=$(measure)
swap base;  B2=$(measure)
echo "baseline:  $B1"
echo "hoisted:   $H1"
echo "baseline2: $B2"
# final cleanup sweep + restore
PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt -c "DELETE FROM settlement_lines WHERE description='writepct-probe'" >/dev/null 2>&1
echo "residue=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT count(*) FROM settlement_lines WHERE description='writepct-probe'" 2>/dev/null)"
echo "ss-restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('contractor_visible' in pg_get_expr(polqual,polrelid))>0 FROM pg_policy WHERE polrelid='settlement_statements'::regclass AND polname='settlement_statements_tenant_contractor_isolation'" 2>/dev/null)"
echo "sl-restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='settlement_lines'::regclass AND polname='settlement_lines_tenant_contractor_isolation'" 2>/dev/null)"
