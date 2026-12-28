#!/bin/bash
# Interleaved write-plane validation: batch31 insert enforcement cost, in-session,
# statements+lines policies swapped as a PAIR (R11-L52). A/B/A/B.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres

measure() {
  local w=$1
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE sid uuid; o uuid; t0 timestamptz; total numeric := 0; n int := 5;
BEGIN
  SELECT statement_id, org INTO sid, o FROM write_interleave_arrangement WHERE worker = $w;
  FOR i IN 1..n LOOP
    t0 := clock_timestamp();
    INSERT INTO settlement_lines(id, organization_id, settlement_statement_id, line_type, amount_cents, description)
    SELECT gen_random_uuid(), o, sid, 'linehaul_revenue', 100000, 'write-interleave-probe'
    FROM generate_series(1,31);
    total := total + extract(epoch from (clock_timestamp() - t0)) * 1000;
    DELETE FROM settlement_lines WHERE description = 'write-interleave-probe' AND settlement_statement_id = sid;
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
  if echo "$out" | grep -qi error; then echo "SWAP-$1-ERROR: $out" >&2; fi
}

swap base;  B1=$(measure 1)
swap hoist; H1=$(measure 2)
swap base;  B2=$(measure 3)
swap hoist; H2=$(measure 4)
swap base;  B3=$(measure 5)
echo "WRITE-PAIR interleaved batch31 ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2 B3=$B3"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 -v b3=$B3 'BEGIN{printf "pair1=%.2fx pair2=%.2fx driftCheck=%.2f\n", b1/h1, b2/h2, b3/b1}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'ssOk=' || (pg_get_expr(polqual,polrelid) LIKE '%contractor_visible(contractor_id)%')::text FROM pg_policy WHERE polrelid='settlement_statements'::regclass" 2>&1
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'slOk=' || (pg_get_expr(polqual,polrelid) NOT LIKE '%SELECT%')::text FROM pg_policy WHERE polrelid='settlement_lines'::regclass" 2>&1
