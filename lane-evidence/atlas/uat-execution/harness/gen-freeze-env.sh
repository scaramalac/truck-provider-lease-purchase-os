#!/bin/bash
# gen-freeze-env.sh — pin-parameterized freeze environment generator.
# Usage: gen-freeze-env.sh <full-40-hex-pin-sha> > scratch/uat-rc-env.sh
# Fail-closed: refuses anything but a lowercase 40-hex pin. The pin is the sole
# input — db name, output root, and run identity derive deterministically so
# two freeze attempts can never collide or share residue.
# Synthetic development evidence tooling only — authorizes nothing.
set -euo pipefail
PIN="${1:-}"
if ! echo "$PIN" | grep -qE '^[0-9a-f]{40}$'; then
  echo "gen-freeze-env fails closed: pin must be full lowercase 40-hex, got '${PIN}'" >&2
  exit 2
fi
SHORT=$(echo "$PIN" | cut -c1-8)
cat <<EOF
export UAT_RC_SHA=$PIN
export UAT_DB_NAME=lease_purchase_os_rc_$SHORT
export UAT_OUTPUT_DIR=/c/Users/scara/lane-work/uat-output/freeze-rc-$SHORT/driver-outputs
export UAT_PSQL_BIN="C:/Users/scara/lane-work/pgsql16/extracted/pgsql/bin/psql.exe"
export UAT_OWNER_PW_FILE="C:/Users/scara/lane-work/atlas/scratch/owner-pw"
export UAT_CONTRACTOR_PW_FILE="C:/Users/scara/lane-work/atlas/scratch/contractor-pw"
export UAT_CONTROLLER_PW="Ctrl-Test-2026!"
export BASE_URL=http://127.0.0.1:3110
export PGPASSWORD=rob-synth-pg-2026
export AUTH_SECRET=57921ddf8a03f79f103c9d8d6d1d45529ae5d06a38725a04c54e74a823490bba
export UAT_SERVER_LOG=/c/Users/scara/lane-work/atlas/scratch/server-rc.log
export DATABASE_URL_CONTRACTOR="postgresql://lpos_runtime_contractor:rob-local-only@localhost:5432/harness-rewrites-db-name"
export PRIVATE_STORAGE_ROOT="C:/Users/scara/lane-work/uat-storage"
EOF
