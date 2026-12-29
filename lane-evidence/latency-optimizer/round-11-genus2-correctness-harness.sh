#!/bin/bash
# Genus-two correctness matrix: visibility equivalence between baseline and inlined texture
# across actor classes — noiseless evidence class. Sample: count + md5 of ordered ids per actor.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
export PGPASSWORD=postgres
ORG=1109cf31-7e46-41ae-bf6d-47f942201c62
CID=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT contractor_id FROM settlement_statements WHERE contractor_id IS NOT NULL AND organization_id='$ORG' GROUP BY 1 ORDER BY count(*) DESC LIMIT 1" 2>/dev/null)
echo "fixture contractor=$CID"

SSBASE="(((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND contractor_visible(contractor_id))"
SSG2="((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND (((SELECT app_actor_type()) <> 'contractor'::text) OR (contractor_id = (SELECT app_current_contractor_id()))))"
swp() { if [ "$1" = g2 ]; then SX="$SSG2"; else SX="$SSBASE"; fi; out=$($PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements; CREATE POLICY settlement_statements_tenant_contractor_isolation ON settlement_statements FOR ALL TO PUBLIC USING ($SX); COMMIT;" 2>&1); echo "$out" | grep -qi error && echo "SWAP-ERROR($1): $out" >&2; }

fp_mgmt() { PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_management -h localhost -d $DB -qAt -c "SET app.organization_id='$ORG'; SELECT count(*) || '|' || coalesce(md5(string_agg(id::text, ',' ORDER BY id::text)), 'empty') FROM settlement_statements" 2>/dev/null; }
fp_con() { PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt -c "SET app.organization_id='$ORG'; SET app.contractor_id='$CID'; SELECT count(*) || '|' || coalesce(md5(string_agg(id::text, ',' ORDER BY id::text)), 'empty') FROM settlement_statements" 2>/dev/null; }
fp_con_wrong() { PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_contractor -h localhost -d $DB -qAt -c "SET app.organization_id='$ORG'; SET app.contractor_id='00000000-0000-0000-0000-000000000000'; SELECT count(*) || '|' || coalesce(md5(string_agg(id::text, ',' ORDER BY id::text)), 'empty') FROM settlement_statements" 2>/dev/null; }
fp_sys() { PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt -c "SELECT count(*) || '|' || coalesce(md5(string_agg(id::text, ',' ORDER BY id::text)), 'empty') FROM settlement_statements" 2>/dev/null; }
fp_anon() { PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_anonymous -h localhost -d $DB -qAt -c "SELECT count(*) FROM settlement_statements" 2>/dev/null || echo "error-or-zero"; }

swp base
MB=$(fp_mgmt); CB=$(fp_con); WB=$(fp_con_wrong); SB=$(fp_sys); AB=$(fp_anon)
swp g2
MG=$(fp_mgmt); CG=$(fp_con); WG=$(fp_con_wrong); SG=$(fp_sys); AG=$(fp_anon)
swp base
echo "cell                baseline                genus2                  match"
[ "$MB" = "$MG" ] && m1=SAME || m1=DIFF; echo "management          $MB   $MG   $m1"
[ "$CB" = "$CG" ] && m2=SAME || m2=DIFF; echo "contractor-own      $CB   $CG   $m2"
[ "$WB" = "$WG" ] && m3=SAME || m3=DIFF; echo "contractor-other    $WB   $WG   $m3"
[ "$SB" = "$SG" ] && m4=SAME || m4=DIFF; echo "system              $SB   $SG   $m4"
[ "$AB" = "$AG" ] && m5=SAME || m5=DIFF; echo "anonymous           $AB   $AG   $m5"
echo "restore=$($PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT position('contractor_visible' in pg_get_expr(polqual,polrelid))>0 AND position('SELECT app_actor_type' in pg_get_expr(polqual,polrelid))=0 FROM pg_policy WHERE polrelid='settlement_statements'::regclass" 2>/dev/null)"
