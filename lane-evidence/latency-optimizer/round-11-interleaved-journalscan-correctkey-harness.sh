#!/bin/bash
# journal_lines scan CORRECT-KEY verification — last unverified scan genus.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres
ORG=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT organization_id FROM journal_lines GROUP BY 1 ORDER BY count(*) DESC LIMIT 1" 2>/dev/null)
ROWS=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT count(*) FROM journal_lines WHERE organization_id='$ORG'" 2>/dev/null)
echo "org=$ORG rows=$ROWS"

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; dummy bigint; i int; acc numeric := 0;
BEGIN
  PERFORM set_config('app.organization_id', '$ORG', false);
  FOR i IN 1..10 LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM journal_lines;
    acc := acc + extract(epoch from (clock_timestamp() - t0)) * 1000;
  END LOOP;
  RAISE NOTICE '%', round(acc / 10, 2);
END \$\$;
SQL
}

JBASE="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND (app_actor_type() <> 'contractor'::text))"
JHOIST="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND ((SELECT app_actor_type()) <> 'contractor'::text))"
swp() { if [ "$1" = hoist ]; then JX="$JHOIST"; else JX="$JBASE"; fi; out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY tenant_internal_contractor_deny ON journal_lines; CREATE POLICY tenant_internal_contractor_deny ON journal_lines FOR ALL TO PUBLIC USING ($JX); COMMIT;" 2>&1); echo "$out" | grep -qi error && echo "SWAP-ERROR: $out" >&2; }

swp base;  B1=$(measure)
swp hoist; H1=$(measure)
swp base;  B2=$(measure)
swp hoist; H2=$(measure)
swp base
echo "JOURNAL CORRECT-KEY mean ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 'BEGIN{printf "pair1=%.1fx pair2=%.1fx (artifact-54 wrong-key was 35-49x)\n", b1/h1, b2/h2}'
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='journal_lines'::regclass" 2>/dev/null)"
