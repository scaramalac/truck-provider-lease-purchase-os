#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${MIGRATION_DATABASE_URL:-}" || -z "${DATABASE_URL:-}" ]]; then
  echo "refusing runtime grant: MIGRATION_DATABASE_URL and DATABASE_URL are required" >&2
  exit 1
fi

runtime_user="$(LPOS_DATABASE_URL="$DATABASE_URL" python3 - <<'PY'
import os
import sys
sys.path.insert(0, "deploy/scripts")
from pg_exec import environment_from_url

print(environment_from_url(os.environ["LPOS_DATABASE_URL"]).get("PGUSER", ""))
PY
)"

if [[ -z "$runtime_user" ]]; then
  echo "refusing runtime grant: DATABASE_URL must include a runtime user" >&2
  exit 1
fi

if [[ ! "$runtime_user" =~ ^[A-Za-z_][A-Za-z0-9_]*$ ]]; then
  echo "refusing runtime grant: runtime user contains characters outside the supported SQL identifier subset" >&2
  exit 1
fi

sql="set client_min_messages to error; grant usage on schema public to \"$runtime_user\"; grant select, insert, update, delete on all tables in schema public to \"$runtime_user\"; grant execute on all functions in schema public to \"$runtime_user\"; grant usage on all sequences in schema public to \"$runtime_user\"; revoke all on schema_migrations from \"$runtime_user\"; grant select on schema_migrations to \"$runtime_user\"; revoke update, delete on audit_events, escrow_transactions, escrow_interest_postings, purchase_payment_events from \"$runtime_user\";"

LPOS_DATABASE_URL="$MIGRATION_DATABASE_URL" python3 deploy/scripts/pg_exec.py psql --no-psqlrc --quiet --set=ON_ERROR_STOP=1 --command "$sql"

echo "runtime database grants applied for the user embedded in DATABASE_URL; no secret values were printed"
