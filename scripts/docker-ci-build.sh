#!/usr/bin/env bash
# CI docker build verification (WS2 gate 1) — build-only, never pushes.
# Canonical reference first; mirror substitution fallback only on rate-limit,
# in a temp copy, with loud disclosure. Never alters the committed Dockerfile.
set -euo pipefail

echo "== docker-ci-build: canonical build attempt"
if docker build -t lpos-ci-verify:canonical . >/tmp/docker-ci-build.log 2>&1; then
  echo "BUILD-PASS canonical"
  exit 0
fi

if grep -qiE "rate.?limit|toomanyrequests|429" /tmp/docker-ci-build.log; then
  echo "RATE-LIMIT detected — falling back to mirror substitution in temp copy (loud disclosure)"
  TMPD=$(mktemp -d)
  trap 'rm -rf "$TMPD"' EXIT
  cp Dockerfile "$TMPD/Dockerfile"
  sed -i 's|FROM node:20-alpine|FROM mirror.gcr.io/library/node:20-alpine|g' "$TMPD/Dockerfile"
  # copy build context references as-is; the Dockerfile is the only substituted artifact
  if docker build -f "$TMPD/Dockerfile" -t lpos-ci-verify:mirror . >/tmp/docker-ci-build-mirror.log 2>&1; then
    echo "BUILD-PASS mirror-fallback (canonical remains rate-limited upstream — provenance note: verification used mirror base image bytes)"
    exit 0
  fi
  echo "BUILD-FAIL mirror fallback also failed" >&2
  tail -30 /tmp/docker-ci-build-mirror.log >&2
  exit 1
fi

echo "BUILD-FAIL non-rate-limit failure" >&2
tail -30 /tmp/docker-ci-build.log >&2
exit 1
