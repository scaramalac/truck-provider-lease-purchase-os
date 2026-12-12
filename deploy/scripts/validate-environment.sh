#!/usr/bin/env bash
set -euo pipefail

expected_env="${1:-}"
if [[ ! "$expected_env" =~ ^(development|test|staging|production)$ ]]; then
  echo "usage: $0 development|test|staging|production" >&2
  exit 64
fi

failures=0

fail() {
  echo "environment validation failed: $1" >&2
  failures=$((failures + 1))
}

require_var() {
  local name="$1"
  local value="${!name:-}"
  if [[ -z "$value" ]]; then
    fail "$name is required"
    return 1
  fi
  if [[ "$value" =~ replace-with|placeholder|example\.invalid ]]; then
    fail "$name still contains a placeholder value"
  fi
  return 0
}

require_var APP_ENV || true
require_var APP_URL || true
require_var APP_VERSION || true
require_var DATABASE_URL || true
require_var AUTH_SECRET || true
require_var PRIVATE_STORAGE_ROOT || true

if [[ "$expected_env" == "staging" || "$expected_env" == "production" ]]; then
  require_var MIGRATION_DATABASE_URL || true
fi

if [[ -n "${APP_ENV:-}" && "$APP_ENV" != "$expected_env" ]]; then
  fail "APP_ENV does not match requested environment $expected_env"
fi

if [[ "$expected_env" == "staging" || "$expected_env" == "production" ]]; then
  if [[ "${CONFIRM_ENVIRONMENT:-}" != "$expected_env" ]]; then
    fail "CONFIRM_ENVIRONMENT must exactly equal $expected_env"
  fi
  if [[ "${ALLOW_PREVIEW_DEMO_MFA_BYPASS:-false}" == "true" ]]; then
    fail "ALLOW_PREVIEW_DEMO_MFA_BYPASS cannot be true in $expected_env"
  fi
  if [[ "${DATABASE_URL:-}" =~ localhost|127\.0\.0\.1|host\.docker\.internal ]]; then
    fail "DATABASE_URL must not point at a local database in $expected_env"
  fi
  if [[ -n "${MIGRATION_DATABASE_URL:-}" && "${MIGRATION_DATABASE_URL}" == "${DATABASE_URL:-}" ]]; then
    fail "MIGRATION_DATABASE_URL and DATABASE_URL must use distinct least-privileged roles"
  fi
  if [[ -n "${BACKUP_DATABASE_URL:-}" && "${BACKUP_DATABASE_URL}" == "${DATABASE_URL:-}" ]]; then
    fail "BACKUP_DATABASE_URL must not reuse the runtime DATABASE_URL credential"
  fi
fi

if [[ -n "${APP_URL:-}" && ! "$APP_URL" =~ ^https://[^/]+$ ]]; then
  fail "APP_URL must be an HTTPS URL without a path"
fi

if [[ -n "${AUTH_SECRET:-}" && ${#AUTH_SECRET} -lt 32 ]]; then
  fail "AUTH_SECRET must be at least 32 characters"
fi

if [[ -n "${PRIVATE_STORAGE_ROOT:-}" && "$PRIVATE_STORAGE_ROOT" =~ (^|/)public(/|$) ]]; then
  fail "PRIVATE_STORAGE_ROOT must not be inside public static assets"
fi

if [[ $failures -gt 0 ]]; then
  exit 1
fi

echo "environment validation passed for $expected_env; no secret values were printed"
