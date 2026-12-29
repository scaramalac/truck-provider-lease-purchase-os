#!/bin/bash
# Detail view verification with CORRECT keys (post artifact-66 doctrine).
# Artifact 62 ran with NULL context; this closes caveat (c) — the last caveated measurement.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres

KEYS=$($PSQL -U postgres -h localhost -d $DB -qAt -F'|' -c "SELECT ss.contractor_id, ss.organization_id, ss.id FROM settlement_statements ss JOIN settlement_lines sl ON sl.settlement_statement_id=ss.id WHERE ss.contractor_id IS NOT NULL GROUP BY ss.contractor_id, ss.organization_id, ss.id ORDER BY count(*) DESC LIMIT 1" 2>/dev/null)
CID=$(echo $KEYS | cut -d'|' -f1); ORG=$(echo $KEYS | cut -d'|' -f2); SID=$(echo $KEYS | cut -d'|' -f3)
echo "fixture: contractor=$CID org=$ORG statement=$SID"
# sanity: rows actually visible with correct keys
VIS=$(PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt -c "SET app.organization_id='$ORG'; SET app.contractor_id='$CID'; SELECT count(*) FROM settlement_statements ss JOIN settlement_lines sl ON sl.settlement_statement_id=ss.id WHERE ss.id='$SID'" 2>/dev/null)
echo "visible rows with correct keys: $VIS"

run_series() {
  PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt 2>&1 <<SQL | grep -oE '[0-9]+\.[0-9]+'
DO \$\$
DECLARE t0 timestamptz; ms numeric; dummy bigint; i int;
BEGIN
  PERFORM set_config('app.organization_id', '$ORG', false);
  PERFORM set_config('app.contractor_id', '$CID', false);
  FOR i IN 1..25 LOOP
    t0 := clock_timestamp();
    SELECT count(*) INTO dummy FROM settlement_statements ss JOIN settlement_lines sl ON sl.settlement_statement_id = ss.id WHERE ss.id = '$SID';
    ms := extract(epoch from (clock_timestamp() - t0)) * 1000;
    RAISE NOTICE '%', round(ms, 2);
  END LOOP;
END \$\$;
SQL
}

SSBASE="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id))"
SLBASE="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND ((app_actor_type() <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = app_current_contractor_id()))))))"
SSHOIST="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND contractor_visible(contractor_id))"
SLHOIST="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (EXISTS ( SELECT 1 FROM settlement_statements ss WHERE ((ss.id = settlement_lines.settlement_statement_id) AND (ss.organization_id = settlement_lines.organization_id) AND (ss.contractor_id = (SELECT app_current_contractor_id())))))))"

swap() {
  if [ "$1" = hoist ]; then SSX="$SSHOIST"; SLX="$SLHOIST"; else SSX="$SSBASE"; SLX="$SLBASE"; fi
  TXT="BEGIN; DROP POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines; CREATE POLICY settlement_lines_tenant_contractor_isolation ON settlement_lines FOR ALL TO PUBLIC USING ($SLX); DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements; CREATE POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements FOR ALL TO PUBLIC USING ($SSX); COMMIT;"
  out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "$TXT" 2>&1)
  echo "$out" | grep -qi error && echo "SWAP-ERROR: $out" >&2
}

swap base;  B1=$(run_series)
swap hoist; H1=$(run_series)
swap base;  B2=$(run_series)
swap hoist; H2=$(run_series)
swap base

med() { echo "$1" | awk 'BEGIN{n=0}{a[n++]=$1}END{if(n==0){print 0;exit}asort(a);printf "%.2f", a[int(n/2)]}'; }
b1m=$(med "$B1"); h1m=$(med "$H1"); b2m=$(med "$B2"); h2m=$(med "$H2")
echo "CORRECT-KEY medians ms: B1=$b1m H1=$h1m B2=$b2m H2=$h2m"
awk -v b1=$b1m -v h1=$h1m -v b2=$b2m -v h2=$h2m 'BEGIN{if(h1+0>0&&h2+0>0){printf "pair1=%.2fx pair2=%.2fx (artifact-62 wrong-key was ~1.1x)\n", b1/h1, b2/h2}else print "ZERO-MEDIAN"}'
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='settlement_lines'::regclass AND polname='settlement_lines_tenant_contractor_isolation'" 2>/dev/null)"
