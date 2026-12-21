#!/usr/bin/env bash
set -euo pipefail

if [[ -z "${MIGRATION_DATABASE_URL:-}" ]]; then
  echo "refusing runtime role topology validation: MIGRATION_DATABASE_URL is required" >&2
  exit 1
fi

script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
npx tsx "$script_dir/check-runtime-role-topology.ts"
