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
