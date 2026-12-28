#!/bin/bash
# In-session interleaved performance_metric_results scan — org-only genus, 123k rows,
# the 5th and final hot genus. SELECT policy swapped.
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
  SELECT count(*) INTO dummy FROM performance_metric_results WHERE organization_id = '$OID';
  FOR i IN 1..n LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM performance_metric_results WHERE organization_id = '$OID';
    total := total + extract(epoch from (clock_timestamp() - t0)) * 1000;
  END LOOP;
  RAISE NOTICE '%', round(total / n, 3);
END \$\$;
SQL
}

swap() {
  if [ "$1" = hoist ]; then
    TXT="((((SELECT app_actor_type()) = 'system'::text) OR (((SELECT app_actor_type()) = 'management'::text) AND (organization_id = (SELECT app_current_organization_id()))) OR (((SELECT app_actor_type()) = 'contractor'::text) AND (organization_id = (SELECT app_current_organization_id())) AND (contractor_id = (SELECT app_current_contractor_id())))))"
  else
    TXT="(((app_actor_type() = 'system'::text) OR ((app_actor_type() = 'management'::text) AND (organization_id = app_current_organization_id())) OR ((app_actor_type() = 'contractor'::text) AND (organization_id = app_current_organization_id()) AND (contractor_id = app_current_contractor_id()))))"
  fi
  out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY performance_contractor_read ON performance_metric_results; CREATE POLICY performance_contractor_read ON performance_metric_results FOR SELECT TO PUBLIC USING $TXT; COMMIT;" 2>&1)
  if echo "$out" | grep -qi error; then echo "SWAP-$1-ERROR: $out" >&2; fi
}

swap base;  B1=$(measure)
swap hoist; H1=$(measure)
swap base;  B2=$(measure)
swap hoist; H2=$(measure)
swap base;  B3=$(measure)
echo "PMR-SCAN in-session ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2 B3=$B3"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 -v b3=$B3 'BEGIN{printf "pair1=%.1fx pair2=%.1fx driftCheck=%.2f\n", b1/h1, b2/h2, b3/b1}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'finalRestoreOk=' || (pg_get_expr(polqual,polrelid) NOT LIKE '%( SELECT %')::text FROM pg_policy WHERE polrelid='performance_metric_results'::regclass AND polname='performance_contractor_read'" 2>&1
