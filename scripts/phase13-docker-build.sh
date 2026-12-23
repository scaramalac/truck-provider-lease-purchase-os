#!/usr/bin/env bash
# Phase-13 Docker build verification — build-only, never push.
# Builds the runtime and migration image targets with canonical base-image references.
# If Docker Hub anonymous rate limiting prevents resolution, retries using a temporary
# mirror-substituted Dockerfile only. The committed Dockerfile remains canonical, and
# mirror-built images are verification-only: this script never pushes images.
set -euo pipefail

ROOT=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")/.." && pwd)
cd "$ROOT"

SUFFIX="${1:-verify}"
RUNTIME_IMAGE="lpos-runtime-${SUFFIX}"
MIGRATION_IMAGE="lpos-migration-${SUFFIX}"
TMPD=$(mktemp -d)
CANONICAL_DOCKERFILE="$TMPD/Dockerfile.canonical"
MIRROR_DOCKERFILE="$TMPD/Dockerfile.mirror"

cleanup() {
  rm -rf "$TMPD"
}
trap cleanup EXIT

cp Dockerfile "$CANONICAL_DOCKERFILE"
cp Dockerfile "$MIRROR_DOCKERFILE"
sed -i 's|FROM node:20-alpine|FROM mirror.gcr.io/library/node:20-alpine|g' "$MIRROR_DOCKERFILE"

is_rate_limit_log() {
  grep -Eiq '429|too many requests|rate.?limit' "$1"
}

build_target() {
  local target="$1"
  local image="$2"
  local log_file="$TMPD/${target}-build.log"

  echo "== docker build verification: target=$target image=$image canonical-first"
  if docker build -f "$CANONICAL_DOCKERFILE" --target "$target" -t "$image" . >"$log_file" 2>&1; then
    echo "   build witness: canonical base references PASS ($target)"
    return 0
  fi

  if ! is_rate_limit_log "$log_file"; then
    echo "DOCKER-BUILD-FAIL target=$target — non-rate-limit build failure" >&2
    tail -80 "$log_file" >&2 || true
    return 1
  fi

  echo "::warning::Docker Hub rate limit encountered for $target; retrying with temporary mirror substitution (canonical Dockerfile unchanged)"
  if docker build -f "$MIRROR_DOCKERFILE" --target "$target" -t "$image" . >"$log_file" 2>&1; then
    echo "   build witness: mirror fallback PASS ($target); verification-only image, canonical Dockerfile unchanged"
    return 0
  fi

  echo "DOCKER-BUILD-FAIL target=$target — mirror fallback failure" >&2
  tail -80 "$log_file" >&2 || true
  return 1
}

build_target runtime "$RUNTIME_IMAGE"
build_target migration "$MIGRATION_IMAGE"

docker image inspect "$RUNTIME_IMAGE" >/dev/null
docker image inspect "$MIGRATION_IMAGE" >/dev/null

echo "DOCKER-BUILD-PASS — runtime and migration targets built; no push performed"
