#!/usr/bin/env bash
set -euo pipefail
umask 077

environment="${1:-}"
backup_file="${2:-}"
if [[ ! "$environment" =~ ^(development|test|staging|production)$ || -z "$backup_file" ]]; then
  echo "usage: $0 development|test|staging|production <backup-file>" >&2
  exit 64
fi

if [[ ! -f "$backup_file" ]]; then
  echo "refusing restore: backup file does not exist: $backup_file" >&2
  exit 1
fi

if [[ "${CONFIRM_RESTORE:-}" != "I_UNDERSTAND" ]]; then
  echo "refusing restore: set CONFIRM_RESTORE=I_UNDERSTAND for the explicitly intended restore target" >&2
  exit 1
fi

if [[ "$environment" == "production" && "${ALLOW_PRODUCTION_RESTORE:-0}" != "1" ]]; then
  echo "refusing restore: production restore requires separate approved ALLOW_PRODUCTION_RESTORE=1; this skeleton does not authorize it" >&2
  exit 1
fi

restore_url="${RESTORE_DATABASE_URL:-}"
if [[ -z "$restore_url" ]]; then
  echo "refusing restore: RESTORE_DATABASE_URL must identify the isolated restore target" >&2
  exit 1
fi

for command in pg_restore psql sha256sum python3; do
  if ! command -v "$command" >/dev/null 2>&1; then
    echo "refusing restore: required command not found: $command" >&2
    exit 1
  fi
done

if ! target_environment="$(LPOS_DATABASE_URL="$restore_url" python3 deploy/scripts/pg_exec.py psql --no-psqlrc --tuples-only --no-align --quiet --command "select current_setting('app.environment', true)" 2>/dev/null)"; then
  echo "refusing restore: could not verify target database environment identity" >&2
  exit 1
fi

if [[ -z "$target_environment" ]]; then
  echo "refusing restore: target database does not declare app.environment; set it with ALTER DATABASE before restoring" >&2
  exit 1
fi

if [[ "$target_environment" != "$environment" ]]; then
  echo "refusing restore: requested environment $environment does not match target database app.environment=$target_environment" >&2
  exit 1
fi

backup_hash="$(sha256sum "$backup_file" | awk '{print $1}')"
echo "restore target environment: $environment"
echo "backup sha256: $backup_hash"
echo "restoring into the database identified by RESTORE_DATABASE_URL; credentials are not printed"

LPOS_DATABASE_URL="$restore_url" python3 deploy/scripts/pg_exec.py pg_restore --clean --if-exists --no-owner --no-privileges --single-transaction --dbname='{PGDATABASE}' "$backup_file"

echo "restore command completed; run migration repeatability, audit-chain verification, and application smoke checks before using the restored environment"
