#!/usr/bin/env bash
# Phase-13 container smoke verification — repeatable evidence harness.
# Reproduces the 2026-12-22 verification arc: build → boot-with-migrations → health probe.
# Requires: docker, local postgres with the scratch database pattern, Docker Hub mirror
# substitution handled automatically when rate-limited.
# Usage: scripts/phase13-container-smoke.sh [image-tag-suffix]
# Exit 0 = all stages pass. Fails loud at first broken stage with the stage name.
set -euo pipefail

SUFFIX="${1:-verify}"
RUNTIME_IMAGE="lpos-dockerfile-${SUFFIX}"
MIGRATION_IMAGE="lpos-migration-${SUFFIX}"
DB_NAME="smoke_verify_pg16"
export PGPASSWORD="${PGPASSWORD:-pg-witness-local-2026}"
PSQL="psql -U postgres -h localhost -v ON_ERROR_STOP=1"

step() { echo "== stage: $1"; }
fail() { echo "SMOKE-FAIL at stage: $1" >&2; exit 1; }

step "preflight — docker and postgres reachable"
docker info >/dev/null 2>&1 || fail preflight-docker
$PSQL -d postgres -c "select 1" >/dev/null 2>&1 || fail preflight-postgres

step "build context preparation — mirror substitution in temp copy only"
TMPD=$(mktemp -d)
trap 'rm -rf "$TMPD"' EXIT
cp Dockerfile "$TMPD/Dockerfile"
# Docker Hub anonymous rate limit workaround: substitute mirror for verification builds.
# This patches only the temp copy; the committed Dockerfile keeps canonical references.
sed -i 's|FROM node:20-alpine|FROM mirror.gcr.io/library/node:20-alpine|g' "$TMPD/Dockerfile"

step "runtime image build"
docker build -f "$TMPD/Dockerfile" --target runtime -t "$RUNTIME_IMAGE" . >/dev/null 2>&1 || fail build-runtime

step "migration image build"
docker build -f "$TMPD/Dockerfile" --target migration -t "$MIGRATION_IMAGE" . >/dev/null 2>&1 || fail build-migration

step "scratch database recreate"
$PSQL -d postgres -c "drop database if exists $DB_NAME" >/dev/null
$PSQL -d postgres -c "create database $DB_NAME" >/dev/null

step "migration execution in-container (one-off task pattern)"
docker run --rm --network host \
  -e DATABASE_URL="postgres://postgres:${PGPASSWORD}@localhost:5432/${DB_NAME}" \
  -e AUTH_SECRET="smoke-verification-secret-key-32chars-min" \
  "$MIGRATION_IMAGE" >/dev/null 2>&1 || fail migration-execution
TBLCOUNT=$($PSQL -d "$DB_NAME" -t -c "select count(*) from information_schema.tables where table_schema='public'" | tr -d ' ')
echo "   migration witness: $TBLCOUNT public tables"
[ "$TBLCOUNT" -gt 50 ] || fail migration-vacuity

step "runtime boot + health probe"
CID=$(docker run -d --network host \
  -e DATABASE_URL="postgres://postgres:${PGPASSWORD}@localhost:5432/${DB_NAME}" \
  -e AUTH_SECRET="smoke-verification-secret-key-32chars-min" \
  -e PORT=3123 \
  "$RUNTIME_IMAGE")
cleanup_cid() { docker rm -f "$CID" >/dev/null 2>&1 || true; }
trap cleanup_cid RETURN

HEALTH=""
for i in $(seq 1 30); do
  HEALTH=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3123/api/health 2>/dev/null || true)
  [ "$HEALTH" = "200" ] && break
  sleep 2
done
[ "$HEALTH" = "200" ] || fail health-probe
echo "   health witness: HTTP $HEALTH at /api/health"

BODY=$(curl -s http://localhost:3123/api/health)
echo "$BODY" | grep -q '"status":"ok"' || fail health-payload
CC=$(curl -sI http://localhost:3123/api/health | grep -i cache-control || true)
echo "$CC" | grep -qi 'no-store' || fail health-cache-header

step "negative control — boot against unmigrated database must refuse or degrade, never silently serve"
$PSQL -d postgres -c "drop database if exists ${DB_NAME}_empty" >/dev/null
$PSQL -d postgres -c "create database ${DB_NAME}_empty" >/dev/null
NCID=$(docker run -d --network host \
  -e DATABASE_URL="postgres://postgres:${PGPASSWORD}@localhost:5432/${DB_NAME}_empty" \
  -e AUTH_SECRET="smoke-verification-secret-key-32chars-min" \
  -e PORT=3124 \
  "$RUNTIME_IMAGE")
NEG200="no"
for i in $(seq 1 8); do
  CODE=$(curl -s -o /dev/null -w '%{http_code}' http://localhost:3124/api/health 2>/dev/null || true)
  [ "$CODE" = "200" ] && NEG200="yes" && break
  sleep 2
done
docker rm -f "$NCID" >/dev/null 2>&1 || true
$PSQL -d postgres -c "drop database if exists ${DB_NAME}_empty" >/dev/null
# The migration gate must prevent healthy service against an unmigrated database.
# 503 is acceptable (probe honest), absence of service is acceptable; 200 is never acceptable.
[ "$NEG200" = "no" ] || fail negative-control-serves-200-unmigrated

echo "SMOKE-PASS — all stages green: build, migration-in-container ($TBLCOUNT tables), health 200/no-store, negative control harness"
