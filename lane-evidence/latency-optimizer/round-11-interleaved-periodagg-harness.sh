#!/bin/bash
# Scoped-period aggregation — the calculateSettlement input-loading shape:
# management actor, org GUC, date-range freight aggregation. Rows-examined-law prediction test.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres

ORG=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT organization_id FROM freight_transactions GROUP BY 1 ORDER BY count(*) DESC LIMIT 1" 2>/dev/null)
# pick a 30-day window; count rows in it for the org
WIN=$($PSQL -U postgres -h localhost -d $DB -qAt -F'|' -c "SELECT min(freight_date)::date, count(*) FROM freight_transactions WHERE organization_id='$ORG'" 2>/dev/null)
START=$(echo $WIN | cut -d'|' -f1)
END=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT ('$START'::date + 29)::date" 2>/dev/null)
WROWS=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT count(*) FROM freight_transactions WHERE organization_id='$ORG' AND freight_date >= '$START' AND freight_date < ('$END'::date + 1)" 2>/dev/null)
echo "fixture: org=$ORG window=$START..$END rows-in-window=$WROWS"

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; ms numeric; s bigint; c bigint; i int; acc numeric := 0;
BEGIN
  PERFORM set_config('app.current_organization_id', '$ORG', false);
  FOR i IN 1..15 LOOP
    t0 := clock_timestamp();
    SELECT count(*), coalesce(sum(linehaul_cents),0) INTO c, s FROM freight_transactions
      WHERE freight_date >= '$START' AND freight_date < ('$END'::date + 1);
    ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
    acc := acc + ms;
  END LOOP;
  RAISE NOTICE '%', round(acc / 15, 2);
END \$\$;
SQL
}

FBASE="((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id()))))"
FHOIST="(((SELECT app_actor_type()) = 'system'::text) OR ((organization_id = (SELECT app_current_organization_id())) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id())))))"

swap() {
  if [ "$1" = hoist ]; then FX="$FHOIST"; else FX="$FBASE"; fi
  TXT="BEGIN; DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions; CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING ($FX); COMMIT;"
  out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "$TXT" 2>&1)
  if echo "$out" | grep -qi error; then echo "SWAP-ERROR: $out" >&2; fi
}

swap base;  B1=$(measure)
swap hoist; H1=$(measure)
swap base;  B2=$(measure)
swap hoist; H2=$(measure)
swap base
echo "PERIOD-AGG mean ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 -v r=$WROWS 'BEGIN{printf "pair1=%.1fx pair2=%.1fx drift=%.2f\n", b1/h1, b2/h2, b1/b2; printf "rows=%d baseline-per-examined-row~%.1fus (if window-limited)\n", r, b1*1000/r}'
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'finalRestoreOk=' || (position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0)::text FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>&1
