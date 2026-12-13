#!/usr/bin/env bash
set -euo pipefail

expected_env="${1:-}"
environment_lane="${2:-request-serving}"
if [[ ! "$expected_env" =~ ^(development|test|staging|production)$ || ! "$environment_lane" =~ ^(request-serving|controlled-operations)$ ]]; then
  echo "usage: $0 development|test|staging|production [request-serving|controlled-operations]" >&2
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

database_role_identity() {
  local database_url="$1"
  LPOS_DATABASE_URL="$database_url" python3 deploy/scripts/database-url-user.py 2>/dev/null
}

require_distinct_database_roles() {
  local left_name="$1"
  local right_name="$2"
  local left_url="${!left_name:-}"
  local right_url="${!right_name:-}"
  local left_identity=""
  local right_identity=""

  if [[ -z "$left_url" || -z "$right_url" ]]; then
    return 0
  fi

  if ! left_identity="$(database_role_identity "$left_url")"; then
    fail "$left_name must be a valid PostgreSQL URL with an explicit username"
  fi
  if ! right_identity="$(database_role_identity "$right_url")"; then
    fail "$right_name must be a valid PostgreSQL URL with an explicit username"
  fi
  if [[ -n "$left_identity" && -n "$right_identity" && "$left_identity" == "$right_identity" ]]; then
    fail "$left_name and $right_name must use distinct database roles"
  fi
}

require_var APP_ENV || true
require_var APP_URL || true
require_var APP_VERSION || true
require_var DATABASE_URL || true
require_var DATABASE_URL_MANAGEMENT || true
require_var DATABASE_URL_CONTRACTOR || true
require_var AUTH_SECRET || true
require_var PRIVATE_STORAGE_ROOT || true

if [[ "$environment_lane" == "controlled-operations" && ( "$expected_env" == "staging" || "$expected_env" == "production" ) ]]; then
  require_var MIGRATION_DATABASE_URL || true
fi

if [[ -n "${APP_ENV:-}" && "$APP_ENV" != "$expected_env" ]]; then
  fail "APP_ENV does not match requested environment $expected_env"
fi

if [[ "$environment_lane" == "request-serving" && -v DATABASE_URL_SYSTEM ]]; then
  fail "DATABASE_URL_SYSTEM must not be present in a request-serving environment"
fi

if [[ "$environment_lane" == "request-serving" && -v MIGRATION_DATABASE_URL ]]; then
  fail "MIGRATION_DATABASE_URL must not be present in a request-serving environment"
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
  require_distinct_database_roles DATABASE_URL DATABASE_URL_MANAGEMENT
  require_distinct_database_roles DATABASE_URL DATABASE_URL_CONTRACTOR
  require_distinct_database_roles DATABASE_URL_MANAGEMENT DATABASE_URL_CONTRACTOR
  require_distinct_database_roles DATABASE_URL MIGRATION_DATABASE_URL
  require_distinct_database_roles DATABASE_URL_MANAGEMENT MIGRATION_DATABASE_URL
  require_distinct_database_roles DATABASE_URL_CONTRACTOR MIGRATION_DATABASE_URL
  if [[ "$environment_lane" == "controlled-operations" && -n "${DATABASE_URL_SYSTEM:-}" ]]; then
    require_distinct_database_roles DATABASE_URL DATABASE_URL_SYSTEM
    require_distinct_database_roles DATABASE_URL_MANAGEMENT DATABASE_URL_SYSTEM
    require_distinct_database_roles DATABASE_URL_CONTRACTOR DATABASE_URL_SYSTEM
    require_distinct_database_roles DATABASE_URL_SYSTEM MIGRATION_DATABASE_URL
  fi
  if [[ -n "${BACKUP_DATABASE_URL:-}" ]]; then
    require_distinct_database_roles DATABASE_URL BACKUP_DATABASE_URL
    require_distinct_database_roles DATABASE_URL_MANAGEMENT BACKUP_DATABASE_URL
    require_distinct_database_roles DATABASE_URL_CONTRACTOR BACKUP_DATABASE_URL
    if [[ "$environment_lane" == "controlled-operations" && -n "${DATABASE_URL_SYSTEM:-}" ]]; then
      require_distinct_database_roles DATABASE_URL_SYSTEM BACKUP_DATABASE_URL
    fi
    require_distinct_database_roles MIGRATION_DATABASE_URL BACKUP_DATABASE_URL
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

echo "environment validation passed for $expected_env $environment_lane; no secret values were printed"
