#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${MIGRATION_DATABASE_URL:-}" ]]; then
  echo "refusing runtime grant: MIGRATION_DATABASE_URL is required" >&2
  exit 1
fi

sql="$(cat <<'SQL'
set client_min_messages to error;
select public.align_runtime_privileges(role_name)
  from public.runtime_actor_role_policy
 where enabled
   and lane in ('request_runtime','controlled_system')
 order by role_name;
SQL
)"

LPOS_DATABASE_URL="$MIGRATION_DATABASE_URL" python3 deploy/scripts/pg_exec.py psql --no-psqlrc --quiet --set=ON_ERROR_STOP=1 --command "$sql" >/dev/null

echo "runtime database grants aligned for registered actor roles; no secret values were printed"
