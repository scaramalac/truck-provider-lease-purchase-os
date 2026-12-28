#!/bin/bash
# Window-width scaling, CORRECT GUC keys (post artifact-66 doctrine). 7d/30d/90d legs.
# Law prediction: leverage scales monotonically with window rows examined.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres
ORG=1109cf31-7e46-41ae-bf6d-47f942201c62
START=2025-12-03
E7=2025-12-10; E30=2026-01-02; E90=2026-03-03
R7=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT count(*) FROM freight_transactions WHERE freight_date >= '$START' AND freight_date < '$E7'")
R30=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT count(*) FROM freight_transactions WHERE freight_date >= '$START' AND freight_date < '$E30'")
R90=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT count(*) FROM freight_transactions WHERE freight_date >= '$START' AND freight_date < '$E90'")
echo "window rows: 7d=$R7 30d=$R30 90d=$R90"

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -3 | tr '\n' ' '
DO \$\$
DECLARE t0 timestamptz; c bigint; i int; a7 numeric:=0; a30 numeric:=0; a90 numeric:=0;
BEGIN
  PERFORM set_config('app.organization_id', '$ORG', false);
  FOR i IN 1..12 LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO c FROM freight_transactions WHERE freight_date >= '$START' AND freight_date < '$E7';
    a7 := a7 + extract(epoch from (clock_timestamp() - t0)) * 1000;
    t0 := clock_timestamp();
    SELECT count(*) INTO c FROM freight_transactions WHERE freight_date >= '$START' AND freight_date < '$E30';
    a30 := a30 + extract(epoch from (clock_timestamp() - t0)) * 1000;
    t0 := clock_timestamp();
    SELECT count(*) INTO c FROM freight_transactions WHERE freight_date >= '$START' AND freight_date < '$E90';
    a90 := a90 + extract(epoch from (clock_timestamp() - t0)) * 1000;
  END LOOP;
  RAISE NOTICE '%', round(a7/12, 2);
  RAISE NOTICE '%', round(a30/12, 2);
  RAISE NOTICE '%', round(a90/12, 2);
END \$\$;
SQL
}

FBASE="((app_actor_type() = 'system'::text) OR ((organization_id = app_current_organization_id()) AND ((app_actor_type() <> 'contractor'::text) OR (contractor_id = app_current_contractor_id()))))"
FHOIST="(((SELECT app_actor_type()) = 'system'::text) OR ((organization_id = (SELECT app_current_organization_id())) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id())))))"
swp() { if [ "$1" = hoist ]; then FX="$FHOIST"; else FX="$FBASE"; fi; out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions; CREATE POLICY freight_transactions_tenant_contractor_isolation ON freight_transactions FOR ALL TO PUBLIC USING ($FX); COMMIT;" 2>&1); echo "$out" | grep -qi error && echo "SWAP-ERROR: $out" >&2; }

swp base;  read b7a b30a b90a <<< $(measure)
swp hoist; read h7a h30a h90a <<< $(measure)
swp base;  read b7b b30b b90b <<< $(measure)
swp hoist; read h7b h30b h90b <<< $(measure)
swp base
echo "base: 7d=$b7a/$b7b 30d=$b30a/$b30b 90d=$b90a/$b90b"
echo "hoist: 7d=$h7a/$h7b 30d=$h30a/$h30b 90d=$h90a/$h90b"
awk -v b7a=$b7a -v b7b=$b7b -v h7a=$h7a -v h7b=$h7b -v b30a=$b30a -v b30b=$b30b -v h30a=$h30a -v h30b=$h30b -v b90a=$b90a -v b90b=$b90b -v h90a=$h90a -v h90b=$h90b 'BEGIN{
if(h7a+0>0){printf "7d leverage:  %.1fx / %.1fx\n", b7a/h7a, b7b/h7b}
if(h30a+0>0){printf "30d leverage: %.1fx / %.1fx\n", b30a/h30a, b30b/h30b}
if(h90a+0>0){printf "90d leverage: %.1fx / %.1fx\n", b90a/h90a, b90b/h90b}}'
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='freight_transactions'::regclass" 2>/dev/null)"
