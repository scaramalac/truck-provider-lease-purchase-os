#!/usr/bin/env bash
set -euo pipefail
umask 077

environment="${1:-}"
if [[ ! "$environment" =~ ^(development|test|staging|production)$ ]]; then
  echo "usage: $0 development|test|staging|production" >&2
  exit 64
fi

if [[ "$environment" == "staging" || "$environment" == "production" ]]; then
  if [[ "${CONFIRM_ENVIRONMENT:-}" != "$environment" ]]; then
    echo "refusing backup: CONFIRM_ENVIRONMENT must exactly equal $environment" >&2
    exit 1
  fi
fi

database_url="${BACKUP_DATABASE_URL:-}"
if [[ -z "$database_url" && "$environment" =~ ^(development|test)$ ]]; then
  database_url="${DATABASE_URL:-}"
fi
if [[ -z "$database_url" ]]; then
  if [[ "$environment" =~ ^(staging|production)$ ]]; then
    echo "refusing backup: BACKUP_DATABASE_URL is required in $environment; do not use the least-privileged runtime role for full backups" >&2
  else
    echo "refusing backup: BACKUP_DATABASE_URL or DATABASE_URL is required" >&2
  fi
  exit 1
fi

database_role_identity() {
  local url="$1"
  LPOS_DATABASE_URL="$url" python3 deploy/scripts/database-url-user.py 2>/dev/null
}

if [[ "$environment" =~ ^(staging|production)$ ]]; then
  if ! backup_identity="$(database_role_identity "$database_url")"; then
    echo "refusing backup: BACKUP_DATABASE_URL must be a valid PostgreSQL URL with an explicit username" >&2
    exit 1
  fi
  if [[ -z "${MIGRATION_DATABASE_URL:-}" ]]; then
    echo "refusing backup: MIGRATION_DATABASE_URL is required in $environment to prove registered actor-role separation" >&2
    exit 1
  fi

  registry_query="select role_name from public.runtime_actor_role_policy where enabled and lane in ('request_runtime','controlled_system') order by role_name"
  if ! registered_runtime_roles="$(LPOS_DATABASE_URL="$MIGRATION_DATABASE_URL" python3 deploy/scripts/pg_exec.py psql --no-psqlrc --tuples-only --no-align --quiet --set=ON_ERROR_STOP=1 --command "$registry_query" 2>/dev/null)"; then
    echo "refusing backup: unable to read migration-maintained runtime actor role registry" >&2
    exit 1
  fi
  if [[ -z "$(printf '%s' "$registered_runtime_roles" | tr -d '[:space:]')" ]]; then
    echo "refusing backup: runtime actor role registry is empty" >&2
    exit 1
  fi

  while IFS= read -r runtime_identity; do
    [[ -n "$runtime_identity" ]] || continue
    if [[ "$backup_identity" == "$runtime_identity" ]]; then
      echo "refusing backup: BACKUP_DATABASE_URL must use a distinct database role from registered runtime actor roles" >&2
      exit 1
    fi
  done <<< "$registered_runtime_roles"
fi

for command in pg_dump sha256sum python3; do
  if ! command -v "$command" >/dev/null 2>&1; then
    echo "refusing backup: required command not found: $command" >&2
    exit 1
  fi
done

timestamp="$(date -u +%Y%m%dT%H%M%SZ)"
backup_root="${BACKUP_ROOT:-backups}"
out_dir="$backup_root/$environment/$timestamp"
mkdir -p "$out_dir"

dump_file="$out_dir/database.dump"
LPOS_DATABASE_URL="$database_url" python3 deploy/scripts/pg_exec.py pg_dump --format=custom --compress=6 --no-owner --no-privileges --file="$dump_file"

hash="$(sha256sum "$dump_file" | awk '{print $1}')"
bytes="$(wc -c < "$dump_file")"

cat > "$out_dir/manifest.json" <<EOF_MANIFEST
{
  "environment": "$environment",
  "created_at_utc": "$timestamp",
  "app_version": "${APP_VERSION:-unknown}",
  "database_file": "database.dump",
  "sha256": "$hash",
  "bytes": $bytes,
  "format": "postgresql-custom",
  "activation_boundary": "backup evidence only; no production activation or write-back authorized"
}
EOF_MANIFEST

echo "backup complete: $out_dir/database.dump"
echo "backup sha256: $hash"
