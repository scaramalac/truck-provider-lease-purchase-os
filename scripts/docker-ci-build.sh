#!/usr/bin/env bash
# CI docker build verification (WS2 gate 1) — build-only, never pushes.
# Canonical reference first; mirror substitution fallback only on rate-limit,
# in a temp copy, with loud disclosure. Never alters the committed Dockerfile.
# R2-3: the migration image is never a dependency of the runtime stage — it must
# be built explicitly or a broken migration image passes green and surfaces first
# at the highest-stakes execution in the system (production migration).
set -euo pipefail

build_both() {
  local tag_prefix="$1" dockerfile_arg="$2" log_prefix="$3"
  if ! docker build $dockerfile_arg -t "${tag_prefix}:runtime" . >"${log_prefix}.log" 2>&1; then
    return 1
  fi
  if ! docker build $dockerfile_arg --target migration -t "${tag_prefix}:migration" . >"${log_prefix}-migration.log" 2>&1; then
    echo "BUILD-FAIL migration image (runtime image built)" >&2
    tail -30 "${log_prefix}-migration.log" >&2
    exit 1
  fi
  return 0
}

echo "== docker-ci-build: canonical build attempt (runtime + migration images)"
if build_both "lpos-ci-verify-canonical" "" "/tmp/docker-ci-build"; then
  echo "BUILD-PASS canonical runtime+migration"
  exit 0
fi

if grep -qiE "rate.?limit|toomanyrequests|429" /tmp/docker-ci-build.log; then
  echo "RATE-LIMIT detected — falling back to mirror substitution in temp copy (loud disclosure)"
  TMPD=$(mktemp -d)
  trap 'rm -rf "$TMPD"' EXIT
  cp Dockerfile "$TMPD/Dockerfile"
  sed -i 's|FROM node:20-alpine|FROM mirror.gcr.io/library/node:20-alpine|g' "$TMPD/Dockerfile"
  # copy build context references as-is; the Dockerfile is the only substituted artifact
  if build_both "lpos-ci-verify-mirror" "-f $TMPD/Dockerfile" "/tmp/docker-ci-build-mirror"; then
    echo "BUILD-PASS mirror-fallback runtime+migration (canonical remains rate-limited upstream — provenance note: verification used mirror base image bytes)"
    exit 0
  fi
  echo "BUILD-FAIL mirror fallback also failed" >&2
  tail -30 /tmp/docker-ci-build-mirror.log >&2
  exit 1
fi

echo "BUILD-FAIL non-rate-limit failure" >&2
tail -30 /tmp/docker-ci-build.log >&2
exit 1
