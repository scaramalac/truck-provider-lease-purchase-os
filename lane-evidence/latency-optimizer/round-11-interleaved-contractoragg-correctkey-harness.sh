#!/bin/bash
# Contractor full-history aggregation CORRECT-KEY re-verification (artifact 70 queue item).
# Artifact 58 measured 73-90x wrong-key; direction-certain upward, magnitude unmeasured.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres
CID=985f0ac9-603d-4b85-91bc-21dfd44f665e
ORG=1109cf31-7e46-41ae-bf6d-47f942201c62

run_series() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+'
DO \$\$
DECLARE t0 timestamptz; ms numeric; c bigint; s bigint; i int;
BEGIN
  PERFORM set_config('app.organization_id', '$ORG', false);
  PERFORM set_config('app.contractor_id', '$CID', false);
  FOR i IN 1..10 LOOP
    t0 := clock_timestamp();
    SELECT count(*), coalesce(sum(linehaul_cents),0) INTO c, s FROM freight_transactions;
    ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
    RAISE NOTICE '%', round(ms, 1);
  END LOOP;
END \$\$;
SQL
}

FBASE="((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id()))))"
FHOIST="(((SELECT app_actor_type()) = 'system'::text) OR ((organization_id = (SELECT app_current_organization_id())) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id())))))"
swp() { if [ "$1" = hoist ]; then FX="$FHOIST"; else FX="$FBASE"; fi; out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions; CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING ($FX); COMMIT;" 2>&1); echo "$out" | grep -qi error && echo "SWAP-ERROR: $out" >&2; }

pct() { echo "$1" | awk 'BEGIN{n=0}{a[n++]=$1}END{if(n<3){print "0 0 0";exit}asort(a);printf "%.1f %.1f %.1f", a[int(n/2)], a[int(n*0.95)], a[int(n*0.99)>n-1?n-1:int(n*0.99)]}'; }

swp base;  B1=$(run_series)
swp hoist; H1=$(run_series)
swp base;  B2=$(run_series)
swp hoist; H2=$(run_series)
swp base

echo "B1 p50/p95/p99: $(pct "$B1")"
echo "H1 p50/p95/p99: $(pct "$H1")"
echo "B2 p50/p95/p99: $(pct "$B2")"
echo "H2 p50/p95/p99: $(pct "$H2")"
b1m=$(echo "$B1" | awk 'BEGIN{n=0}{a[n++]=$1}END{asort(a);print a[int(n/2)]}')
h1m=$(echo "$H1" | awk 'BEGIN{n=0}{a[n++]=$1}END{asort(a);print a[int(n/2)]}')
b2m=$(echo "$B2" | awk 'BEGIN{n=0}{a[n++]=$1}END{asort(a);print a[int(n/2)]}')
h2m=$(echo "$H2" | awk 'BEGIN{n=0}{a[n++]=$1}END{asort(a);print a[int(n/2)]}')
awk -v b1=$b1m -v h1=$h1m -v b2=$b2m -v h2=$h2m 'BEGIN{if(h1+0>0&&h2+0>0)printf "median leverage pair1=%.1fx pair2=%.1fx (artifact-58 wrong-key was 73-90x)\n", b1/h1, b2/h2}'
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>/dev/null)"
