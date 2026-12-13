#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${DATABASE_URL:-}" ]]; then
  echo "refusing runtime privilege check: DATABASE_URL is required" >&2
  exit 1
fi

privilege_sql="$(cat <<'SQL'
select 'audit_insert='||has_table_privilege(current_user,'public.audit_events','insert')
  ||',audit_update='||has_table_privilege(current_user,'public.audit_events','update')
  ||',ledger_insert='||has_table_privilege(current_user,'public.ancillary_charge_ledger_links','insert')
  ||',ledger_update='||has_table_privilege(current_user,'public.ancillary_charge_ledger_links','update')
  ||',evidence_insert='||has_table_privilege(current_user,'public.evidence_references','insert')
  ||',evidence_update='||has_table_privilege(current_user,'public.evidence_references','update')
  ||',approval_insert='||has_table_privilege(current_user,'public.approval_events','insert')
  ||',approval_update='||has_table_privilege(current_user,'public.approval_events','update')
  ||',policy_insert='||has_table_privilege(current_user,'public.runtime_table_privilege_policy','insert')
  ||',audit_hash_execute='||has_function_privilege(current_user,'public.apply_audit_chain_hash()','execute')
  ||',workflow_evidence_execute='||has_function_privilege(current_user,'public.enforce_workflow_completion_evidence()','execute')
  ||',align_execute='||has_function_privilege(current_user,'public.align_runtime_privileges(text)','execute')
SQL
)"

run_psql() {
  LPOS_DATABASE_URL="$DATABASE_URL" python3 deploy/scripts/pg_exec.py psql --no-psqlrc --quiet --tuples-only --no-align --set=ON_ERROR_STOP=1 --command "$1"
}

actor_class="$(run_psql 'select public.app_actor_type()')"
case "$actor_class" in
  management|system)
    expected='audit_insert=true,audit_update=false,ledger_insert=true,ledger_update=false,evidence_insert=true,evidence_update=false,approval_insert=true,approval_update=false,policy_insert=false,audit_hash_execute=false,workflow_evidence_execute=false,align_execute=false'
    ;;
  contractor)
    expected='audit_insert=true,audit_update=false,ledger_insert=false,ledger_update=false,evidence_insert=true,evidence_update=false,approval_insert=false,approval_update=false,policy_insert=false,audit_hash_execute=false,workflow_evidence_execute=false,align_execute=false'
    ;;
  anonymous)
    expected='audit_insert=false,audit_update=false,ledger_insert=false,ledger_update=false,evidence_insert=false,evidence_update=false,approval_insert=false,approval_update=false,policy_insert=false,audit_hash_execute=false,workflow_evidence_execute=false,align_execute=false'
    ;;
  *)
    echo "runtime privilege check failed: unhandled actor class" >&2
    exit 1
    ;;
esac

actual="$(run_psql "$privilege_sql")"

if [[ "$actual" != "$expected" ]]; then
  echo "runtime privilege check failed for actor class $actor_class: $actual" >&2
  exit 1
fi

echo "runtime privilege check passed for actor class $actor_class; no secret values were printed"
