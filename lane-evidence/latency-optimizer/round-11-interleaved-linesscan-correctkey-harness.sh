#!/bin/bash
# settlement_lines org scan CORRECT-KEY verification — artifact 53 ran wrong-key, and the
# lines policy's EXISTS is visibility-gated (R11-L148 doctrine): re-measurement required.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres
ORG=1109cf31-7e46-41ae-bf6d-47f942201c62
ROWS=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT count(*) FROM settlement_lines WHERE organization_id='$ORG'" 2>/dev/null)
echo "org lines rows = $ROWS"

measure() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+' | tail -1
DO \$\$
DECLARE t0 timestamptz; ms numeric; dummy bigint;
BEGIN
  PERFORM set_config('app.organization_id', '$ORG', false);
  SELECT count(*) INTO dummy FROM settlement_lines;
  t0 := clock_timestamp();
  SELECT count(*) INTO dummy FROM settlement_lines;
  ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
  RAISE NOTICE '%', round(ms, 1);
END \$\$;
SQL
}

SLBASE="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND ((app_actor_type() <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = app_current_contractor_id()))))))"
SLHOIST="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = (SELECT app_current_contractor_id())))))))"
SSBASE="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id))"
SSHOIST="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND contractor_visible(contractor_id))"

swp() {
  if [ "$1" = hoist ]; then SLX="$SLHOIST"; SSX="$SSHOIST"; else SLX="$SLBASE"; SSX="$SSBASE"; fi
  TXT="BEGIN; DROP POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines; CREATE POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines FOR ALL TO PUBLIC USING ($SLX); DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements; CREATE POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements FOR ALL TO PUBLIC USING ($SSX); COMMIT;"
  out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "$TXT" 2>&1)
  echo "$out" | grep -qi error && echo "SWAP-ERROR: $out" >&2
}

swp base;  B1=$(measure)
swp hoist; H1=$(measure)
swp base;  B2=$(measure)
swp hoist; H2=$(measure)
swp base
echo "LINES-SCAN CORRECT-KEY ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2"
awk -v b1=$B1 -v h1=$H1 -v b2=$B2 -v h2=$H2 'BEGIN{printf "pair1=%.1fx pair2=%.1fx (artifact-53 wrong-key was 85-93x)\n", b1/h1, b2/h2}'
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='settlement_lines'::regclass AND polname='settlement_lines_tenant_contractor_isolation'" 2>/dev/null)"
