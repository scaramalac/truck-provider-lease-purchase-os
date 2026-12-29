#!/bin/bash
# Contractor-path correct-key verification: own-history freight scan + aggregation.
# Artifacts 58/63 ran wrong-key; mechanism argued immune but never directly verified.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres

KEYS=$($PSQL -U postgres -h localhost -d $DB -qAt -F'|' -c "SELECT contractor_id, organization_id FROM freight_transactions WHERE contractor_id IS NOT NULL GROUP BY 1,2 ORDER BY count(*) DESC LIMIT 1" 2>/dev/null)
CID=$(echo $KEYS | cut -d'|' -f1); ORG=$(echo $KEYS | cut -d'|' -f2)
VIS=$(PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt -c "SET app.organization_id='$ORG'; SET app.contractor_id='$CID'; SELECT count(*) FROM freight_transactions" 2>/dev/null)
echo "fixture: contractor=$CID visible-rows=$VIS"

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; ms numeric; dummy bigint;
BEGIN
  PERFORM set_config('app.organization_id', '$ORG', false);
  PERFORM set_config('app.contractor_id', '$CID', false);
  SELECT count(*) INTO dummy FROM freight_transactions;
  t0 := clock_timestamp();
  SELECT count(*) INTO dummy FROM freight_transactions;
  ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
  RAISE NOTICE '%', round(ms, 1);
END \$\$;
SQL
}

FBASE="((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id()))))"
FHOIST="(((SELECT app_actor_type()) = 'system'::text) OR ((organization_id = (SELECT app_current_organization_id())) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id())))))"
swp() { if [ "$1" = hoist ]; then FX="$FHOIST"; else FX="$FBASE"; fi; out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions; CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING ($FX); COMMIT;" 2>&1); echo "$out" | grep -qi error && echo "SWAP-ERROR: $out" >&2; }

swp base;  B1=$(measure)
swp hoist; H1=$(measure)
swp base;  B2=$(measure)
swp hoist; H2=$(measure)
swp base
echo "CONTRACTOR CORRECT-KEY ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 'BEGIN{printf "pair1=%.1fx pair2=%.1fx (artifact-63 wrong-key was 78-84x)\n", b1/h1, b2/h2}'
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>/dev/null)"
