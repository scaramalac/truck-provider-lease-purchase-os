#!/bin/bash
# pmr scan CORRECT-KEY verification — the last indirect number in the canon.
# pmr carries multiple permissive policies (OR-ed); all USING policies swapped atomically.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres
ORG=1109cf31-7e46-41ae-bf6d-47f942201c62

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; ms numeric; dummy bigint;
BEGIN
  PERFORM set_config('app.organization_id', '$ORG', false);
  SELECT count(*) INTO dummy FROM performance_metric_results;
  t0 := clock_timestamp();
  SELECT count(*) INTO dummy FROM performance_metric_results;
  ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
  RAISE NOTICE '%', round(ms, 1);
END \$\$;
SQL
}

mk() {
  if [ "$1" = hoist ]; then
    echo "((((SELECT app_actor_type()) = 'system'::text) OR (((SELECT app_actor_type()) = 'management'::text) AND (organization_id = (SELECT app_current_organization_id()))) OR (((SELECT app_actor_type()) = 'contractor'::text) AND (organization_id = (SELECT app_current_organization_id())) AND (contractor_id = (SELECT app_current_contractor_id())))))"
  else
    echo "((app_actor_type() = 'system'::text) OR ((app_actor_type() = 'management'::text) AND (organization_id = app_current_organization_id())) OR ((app_actor_type() = 'contractor'::text) AND (organization_id = app_current_organization_id()) AND (contractor_id = app_current_contractor_id())))"
  fi
}
mk2() {
  if [ "$1" = hoist ]; then
    echo "((((SELECT app_actor_type()) = 'system'::text) OR (((SELECT app_actor_type()) = 'management'::text) AND (organization_id = (SELECT app_current_organization_id())))))"
  else
    echo "((app_actor_type() = 'system'::text) OR ((app_actor_type() = 'management'::text) AND (organization_id = app_current_organization_id())))"
  fi
}
swp() {
  R=$(mk $1); D=$(mk2 $1)
  TXT="BEGIN;
  DROP POLICY performance_contractor_read ON performance_metric_results;
  CREATE POLICY performance_contractor_read ON performance_metric_results FOR ALL TO PUBLIC USING ($R);
  DROP POLICY performance_management_delete ON performance_metric_results;
  CREATE POLICY performance_management_delete ON performance_metric_results FOR ALL TO PUBLIC USING ($D);
  DROP POLICY performance_management_update ON performance_metric_results;
  CREATE POLICY performance_management_update ON performance_metric_results FOR ALL TO PUBLIC USING ($D);
  COMMIT;"
  out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "$TXT" 2>&1)
  echo "$out" | grep -qi error && echo "SWAP-ERROR: $out" >&2
}

swp base;  B1=$(measure)
swp hoist; H1=$(measure)
swp base;  B2=$(measure)
swp hoist; H2=$(measure)
swp base
echo "PMR CORRECT-KEY ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 'BEGIN{printf "pair1=%.1fx pair2=%.1fx (artifact-54-era wrong-key was 21-30x)\n", b1/h1, b2/h2}'
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='performance_metric_results'::regclass AND polname='performance_contractor_read'" 2>/dev/null)"
