#!/bin/bash
# DECISIVE: interleaved full-program validation — all 4 journal-join tables hoisted together
# vs all baseline, A/B/A/B tight alternation. The actual adjudication question.
PSQL=/c/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe
DB=lpos_latency_round11
OID=1109cf31-7e46-41ae-bf6d-47f942201c62
export PGPASSWORD=postgres

Q="SELECT coa.code, sum(jl.debit_cents), sum(jl.credit_cents) FROM journal_lines jl JOIN journal_entries je ON je.id=jl.journal_entry_id AND je.organization_id=jl.organization_id JOIN ledger_accounts la ON la.id=jl.ledger_account_id AND la.organization_id=jl.organization_id JOIN chart_of_accounts coa ON coa.id=la.chart_account_id AND coa.organization_id=la.organization_id WHERE jl.organization_id='$OID' GROUP BY coa.code ORDER BY coa.code"

measure() {
  local total=0
  for i in 1 2 3 4 5 6; do
    t0=$(date +%s%N)
    PGPASSWORD=rob-local-only $PSQL -U lpos_runtime_system -h localhost -d $DB -qAt -c "$Q" >/dev/null 2>&1
    t1=$(date +%s%N)
    total=$((total + (t1-t0)/1000000))
  done
  echo $((total/6))
}

swap() {
  for t in journal_lines journal_entries ledger_accounts chart_of_accounts; do
    if [ "$1" = hoist ]; then
      $PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY tenant_internal_contractor_deny ON $t; CREATE POLICY tenant_internal_contractor_deny ON $t FOR ALL TO PUBLIC USING ((((SELECT app_actor_type()) = 'system'::text) OR (organization_id = (SELECT app_current_organization_id()))) AND ((SELECT app_actor_type()) <> 'contractor'::text)); COMMIT;" >/dev/null 2>&1
    else
      $PSQL -U postgres -h localhost -d $DB -qAt -c "BEGIN; DROP POLICY tenant_internal_contractor_deny ON $t; CREATE POLICY tenant_internal_contractor_deny ON $t FOR ALL TO PUBLIC USING ((((app_actor_type() = 'system'::text) OR (organization_id = app_current_organization_id())) AND (app_actor_type() <> 'contractor'::text))); COMMIT;" >/dev/null 2>&1
    fi
  done
}

swap base;   B1=$(measure)
swap hoist;  H1=$(measure)
swap base;   B2=$(measure)
swap hoist;  H2=$(measure)
swap base;   B3=$(measure)
echo "FULL-PROGRAM interleaved mean walls ms: B1=$B1 H1=$H1 B2=$B2 H2=$H2 B3=$B3"
python3 - "$B1" "$H1" "$B2" "$H2" "$B3" <<'EOF' 2>/dev/null || echo "ratios: pair1=$(echo "scale=2;$B1/$H1"|bc) pair2=$(echo "scale=2;$B2/$H2"|bc)"
import sys
b1,h1,b2,h2,b3=map(int,sys.argv[1:6])
print(f"ratios: pair1={b1/h1:.2f}x pair2={b2/h2:.2f}x driftcheck(B3/B1)={b3/b1:.2f}")
EOF
$PSQL -U postgres -h localhost -d $DB -qAt -c "SELECT 'restoreAll=' || (count(*) FILTER (WHERE pg_get_expr(polqual, polrelid) = '(((app_actor_type() = ''system''::text) OR (organization_id = app_current_organization_id())) AND (app_actor_type() <> ''contractor''::text))'))::text || '/4' FROM pg_policy WHERE polrelid IN ('journal_lines'::regclass,'journal_entries'::regclass,'ledger_accounts'::regclass,'chart_of_accounts'::regclass)" 2>&1
