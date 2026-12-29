#!/bin/bash
# Genus-two validation: manual inlining of contractor_visible into the statements policy.
# Three-way: baseline / genus-one hoisted / genus-two inlined+hoisted. Correct keys.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres
ORG=1109cf31-7e46-41ae-bf6d-47f942201c62

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; ms numeric; dummy bigint; i int; acc numeric := 0;
BEGIN
  PERFORM set_config('app.organization_id', '$ORG', false);
  FOR i IN 1..8 LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM settlement_statements;
    acc := acc + extract(epoch from (clock_timestamp() - t0)) * 1000;
  END LOOP;
  RAISE NOTICE '%', round(acc / 8, 1);
END \$\$;
SQL
}

SSBASE="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id))"
SSG1="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND contractor_visible(contractor_id))"
# genus two: contractor_visible manually inlined, all probes hoisted — fully InitPlan-eligible
SSG2="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id()))))"

swp() {
  case "$1" in
    base) SX="$SSBASE";; g1) SX="$SSG1";; g2) SX="$SSG2";;
  esac
  out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements; CREATE POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements FOR ALL TO PUBLIC USING ($SX); COMMIT;" 2>&1)
  echo "$out" | grep -qi error && echo "SWAP-ERROR($1): $out" >&2
}

swp base; B1=$(measure)
swp g1;   G1a=$(measure)
swp g2;   G2a=$(measure)
swp base; B2=$(measure)
swp g1;   G1b=$(measure)
swp g2;   G2b=$(measure)
swp base
echo "GENUS2 mean ms: B1=$B1 G1a=$G1a G2a=$G2a B2=$B2 G1b=$G1b G2b=$G2b"
awk -v b1=$B1 -v g1a=$G1a -v g2a=$G2a -v b2=$B2 -v g1b=$G1b -v g2b=$G2b 'BEGIN{
printf "genus1 leverage: %.1fx / %.1fx\n", b1/g1a, b2/g1b
printf "genus2 leverage: %.1fx / %.1fx\n", b1/g2a, b2/g2b
printf "drift check: %.2f\n", b1/b2}'
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('contractor_visible' in pg_get_expr(polqual,polrelid))>0 AND position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='settlement_statements'::regclass" 2>/dev/null)"
