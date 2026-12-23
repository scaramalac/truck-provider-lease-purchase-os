#!/usr/bin/env bash
# Phase-13 container smoke verification — repeatable evidence harness.
# Verifies build → controlled migration execution in-container → runtime boot →
# content-free health probe → negative-control witness. No AWS API use and no push.
# Requires docker plus a reachable scratch PostgreSQL superuser connection.
# Connection configuration uses standard PG* environment variables. PGPASSWORD is required.
set -euo pipefail

ROOT=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
cd "$ROOT"

SUFFIX="${1:-verify}"
if [[ ! "$SUFFIX" =~ ^[a-zA-Z0-9][a-zA-Z0-9_-]*$ ]]; then
  echo "SMOKE-FAIL at stage: unsafe-suffix" >&2
  exit 1
fi

RUNTIME_IMAGE="lpos-runtime-${SUFFIX}"
MIGRATION_IMAGE="lpos-migration-${SUFFIX}"
DB_SUFFIX=$(openssl rand -hex 4)
DB_NAME="${SMOKE_DB_NAME:-smoke_verify_pg16_${DB_SUFFIX}}"
if [[ ! "$DB_NAME" =~ ^[a-z][a-z0-9_]*$ ]]; then
  echo "SMOKE-FAIL at stage: unsafe-database-name" >&2
  exit 1
fi

export PGHOST="${PGHOST:-localhost}"
export PGPORT="${PGPORT:-5432}"
export PGUSER="${PGUSER:-postgres}"
: "${PGPASSWORD:?set PGPASSWORD for the scratch PostgreSQL superuser}"
export PGPASSWORD

ROLE_PASSWORD="${SMOKE_ROLE_PASSWORD:-$(openssl rand -hex 16)}"
if [[ ! "$ROLE_PASSWORD" =~ ^[a-zA-Z0-9]+$ ]]; then
  echo "SMOKE-FAIL at stage: unsafe-role-password-shape" >&2
  exit 1
fi
AUTH_SECRET_VALUE="${SMOKE_AUTH_SECRET:-$(openssl rand -hex 32)}"
PSQL=(psql -v ON_ERROR_STOP=1)
CID=""
NCID=""

cleanup() {
  if [ -n "$NCID" ]; then docker rm -f "$NCID" >/dev/null 2>&1 || true; fi
  if [ -n "$CID" ]; then docker rm -f "$CID" >/dev/null 2>&1 || true; fi
}
trap cleanup EXIT

step() { echo "== stage: $1"; }
fail() { echo "SMOKE-FAIL at stage: $1" >&2; exit 1; }

step "preflight — docker and postgres reachable"
docker info >/dev/null 2>&1 || fail preflight-docker
"${PSQL[@]}" -d postgres -c "select 1" >/dev/null 2>&1 || fail preflight-postgres

step "runtime and migration image build — canonical-first, build-only"
scripts/phase13-docker-build.sh "$SUFFIX" || fail image-build

step "scratch database + role choreography recreate"
for ROLE in lpos_runtime_management lpos_runtime_contractor lpos_runtime_anonymous lpos_runtime_system lpos_migration; do
  if ! "${PSQL[@]}" -d postgres -tAc "select 1 from pg_roles where rolname='${ROLE}'" | grep -q 1; then
    "${PSQL[@]}" -d postgres -c "create role $ROLE login" >/dev/null
  fi
  "${PSQL[@]}" -d postgres -c "alter role $ROLE with login password '$ROLE_PASSWORD'" >/dev/null
done
"${PSQL[@]}" -d postgres -c "drop database if exists $DB_NAME with (force)" >/dev/null 2>&1 || true
"${PSQL[@]}" -d postgres -c "create database $DB_NAME owner lpos_migration" >/dev/null

step "migration execution in-container (one-off task pattern)"
docker run --rm --network host \
  -e MIGRATION_DATABASE_URL="postgres://lpos_migration:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e DATABASE_URL="postgres://lpos_runtime_anonymous:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e DATABASE_URL_MANAGEMENT="postgres://lpos_runtime_management:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e DATABASE_URL_CONTRACTOR="postgres://lpos_runtime_contractor:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e DATABASE_URL_ANONYMOUS="postgres://lpos_runtime_anonymous:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e DATABASE_URL_SYSTEM="postgres://lpos_runtime_system:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e AUTH_SECRET="$AUTH_SECRET_VALUE" \
  "$MIGRATION_IMAGE" >/dev/null 2>&1 || fail migration-execution
TBLCOUNT=$("${PSQL[@]}" -d "$DB_NAME" -tAc "select count(*) from information_schema.tables where table_schema='public'" | tr -d ' ')
echo "   migration witness: $TBLCOUNT public tables"
[ "$TBLCOUNT" -gt 50 ] || fail migration-vacuity

step "runtime boot + health probe"
CID=$(docker run -d --network host \
  -e DATABASE_URL="postgres://lpos_runtime_anonymous:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e DATABASE_URL_MANAGEMENT="postgres://lpos_runtime_management:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e DATABASE_URL_CONTRACTOR="postgres://lpos_runtime_contractor:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e DATABASE_URL_ANONYMOUS="postgres://lpos_runtime_anonymous:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}" \
  -e AUTH_SECRET="$AUTH_SECRET_VALUE" \
  -e PORT=3123 \
  "$RUNTIME_IMAGE")

HEALTH=""
for _ in $(seq 1 30); do
  HEALTH=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3123/api/health 2>/dev/null || true)
  [ "$HEALTH" = "200" ] && break
  sleep 2
done
[ "$HEALTH" = "200" ] || fail health-probe
echo "   health witness: HTTP $HEALTH at /api/health"

BODY=$(curl -s http://localhost:3123/api/health)
echo "$BODY" | grep -q '"status":"ok"' || fail health-payload
CC=$(curl -sI http://localhost:3123/api/health | grep -i '^cache-control:' || true)
echo "$CC" | grep -qi 'no-store' || fail health-cache-header

step "negative control — unmigrated database witness remains content-free"
"${PSQL[@]}" -d postgres -c "drop database if exists ${DB_NAME}_empty with (force)" >/dev/null 2>&1 || true
"${PSQL[@]}" -d postgres -c "create database ${DB_NAME}_empty" >/dev/null
NCID=$(docker run -d --network host \
  -e DATABASE_URL="postgres://lpos_runtime_anonymous:${ROLE_PASSWORD}@${PGHOST}:${PGPORT}/${DB_NAME}_empty" \
  -e AUTH_SECRET="$AUTH_SECRET_VALUE" \
  -e PORT=3124 \
  "$RUNTIME_IMAGE")
NEG200="no"
for _ in $(seq 1 8); do
  CODE=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3124/api/health 2>/dev/null || true)
  [ "$CODE" = "200" ] && NEG200="yes" && break
  sleep 2
done
# Open architecture question registered in canon: SELECT 1 liveness can succeed against
# an unmigrated database. Regardless of that adjudication, the negative-path payload must
# remain content-free.
if [ "$NEG200" = "yes" ]; then
  NEGBODY=""
  for _ in 1 2 3; do
    NEGBODY=$(curl -s http://localhost:3124/api/health 2>/dev/null || true)
    [ -n "$NEGBODY" ] && break
    sleep 2
  done
  echo "   negative-control body witness: ${NEGBODY:-<empty>}"
  echo "$NEGBODY" | grep -q '"status":"ok"' || fail negative-control-payload-shape
  echo "$NEGBODY" | grep -qiE 'version|schema|migrat|table|user' && fail negative-control-content-leak
  echo "   negative-control witness: 200 against unmigrated db — content-free verified; readiness-enforcement question OPEN"
else
  echo "   negative-control witness: no 200 against unmigrated db (stricter posture — also acceptable)"
fi
docker rm -f "$NCID" >/dev/null 2>&1 || true
NCID=""
"${PSQL[@]}" -d postgres -c "drop database if exists ${DB_NAME}_empty with (force)" >/dev/null 2>&1 || true

docker rm -f "$CID" >/dev/null 2>&1 || true
CID=""
"${PSQL[@]}" -d postgres -c "drop database if exists $DB_NAME with (force)" >/dev/null 2>&1 || true

echo "SMOKE-PASS — build, migration-in-container ($TBLCOUNT tables), health 200/no-store content-free; negative-control witness emitted"
