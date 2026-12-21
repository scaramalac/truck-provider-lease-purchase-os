#!/bin/bash
# gen-freeze-env.sh — pin-parameterized freeze environment generator.
# Usage: gen-freeze-env.sh <full-40-hex-pin-sha> > scratch/uat-rc-env.sh
# Fail-closed: refuses anything but a lowercase 40-hex pin. The pin is the sole
# positional input — db name, output root, and run identity derive deterministically
# so two freeze attempts can never collide or share residue.
#
# Host independence (pluto 8025543b residual repair): this generator carries NO
# host-specific paths. Machine-specific roots are explicit operator environment
# inputs, never literals baked into validation machinery:
#   UAT_HOST_OUTPUT_ROOT   required — machine-local root for freeze driver outputs
#                          (must be outside the repo so rehearsal residue is
#                          structurally unreachable; created fresh-empty per run)
#   UAT_HOST_STORAGE_ROOT  required — machine-local root for private storage
#   UAT_PSQL_BIN           optional passthrough — operator's psql executable;
#                          omitted honestly when unset (producer/witnesses demand
#                          it explicitly at use time anyway)
# The repo root is derived from this script's own location, never assumed.
# Credential values are synthetic development-only constants shared uniformly
# across the harness (scan:secrets allowlisted); they authorize nothing outside
# the disposable local freeze database/server.
# Synthetic development evidence tooling only — authorizes nothing.
set -euo pipefail
PIN="${1:-}"
if ! echo "$PIN" | grep -qE '^[0-9a-f]{40}$'; then
  echo "gen-freeze-env fails closed: pin must be full lowercase 40-hex, got '${PIN}'" >&2
  exit 2
fi
if [ -z "${UAT_HOST_OUTPUT_ROOT:-}" ]; then
  echo "gen-freeze-env fails closed: UAT_HOST_OUTPUT_ROOT unset — machine-local output root is an explicit operator input, never a baked-in host path" >&2
  exit 2
fi
if [ -z "${UAT_HOST_STORAGE_ROOT:-}" ]; then
  echo "gen-freeze-env fails closed: UAT_HOST_STORAGE_ROOT unset — machine-local storage root is an explicit operator input" >&2
  exit 2
fi
# Canonical-name reuse prohibition (rob incident precedent; angel
# batch-landing protocol TRIGGER 6.1): the database/output identity must bind
# BOTH the pin AND the per-execution journal identity. A failed binding
# attempt disposed and retried at the same pin MUST NOT reuse the prior
# attempt's canonical names — otherwise residue, confusion, or substitution
# across attempts becomes structurally possible. The freeze journal UUID is
# minted once per execution BEFORE environment generation and supplied here.
if [ -z "${UAT_RUN_ID:-}" ]; then
  echo "gen-freeze-env fails closed: UAT_RUN_ID unset — mint the freeze journal first and pass its runUuid so canonical names bind pin+execution" >&2
  exit 2
fi
if ! echo "$UAT_RUN_ID" | grep -qE '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'; then
  echo "gen-freeze-env fails closed: UAT_RUN_ID must be a lowercase UUID, got '${UAT_RUN_ID}'" >&2
  exit 2
fi
# CI-CN-1: this generator emits EXECUTABLE shell from operator-supplied input.
# Unquoted interpolation is injection-class — a root containing whitespace or
# shell metacharacters would execute on sourcing. Every emitted value is
# shell-quoted with printf %q (bash-reliably reconstructs any byte sequence,
# including spaces) and control characters (newline/CR/NUL-class) are refused
# outright since they have no legitimate place in a path on any host.
# (grep is line-oriented and cannot see embedded newlines — control-character
# detection must use bash-native string matching, or multiline injection slips
# through: a newline in a path value would split generated shell into extra
# statements even under %q quoting of the individual assignment.)
for vname in UAT_HOST_OUTPUT_ROOT UAT_HOST_STORAGE_ROOT UAT_PSQL_BIN; do
  vval="${!vname:-}"
  [ -z "$vval" ] && continue
  if [[ "$vval" == *$'\n'* || "$vval" == *$'\r'* || "$vval" == *$'\t'* ]]; then
    echo "gen-freeze-env fails closed: $vname contains control characters (newline/CR/tab) — no legitimate path does" >&2
    exit 2
  fi
done
SHORT=$(echo "$PIN" | cut -c1-8)
RUNTAG=$(echo "$UAT_RUN_ID" | tr -d '-' | cut -c1-12)
# repo root derived from this script's own location (harness -> execution -> atlas -> lane-evidence -> repo)
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="$(cd "$SCRIPT_DIR/../../../.." && pwd)"
# outside-repo doctrine enforced, not merely promised: the output root must not
# resolve inside the repository, or rehearsal/freeze residue becomes
# structurally reachable from the validation tree.
# ARMAN-CI-CN-2/3: canonicalization must be spelling-independent. realpath -m
# preserves Windows drive-letter spellings ('C:/...') while the repo root
# canonicalizes to posix form ('/c/...'), so a naive prefix compare never fires
# for drive-letter input — and relative roots would emit unresolved, making
# evidence location dependent on consumer cwd. both inputs are therefore
# canonicalized through one helper (absolutize + drive-letter normalization +
# lowercase for case-insensitive comparison) and the CANONICAL ABSOLUTE forms
# are what the environment emits.
canonpath() {
  # absolutize against cwd, then normalize a leading drive letter 'X:/...' or
  # 'X:\...' to posix '/x/...' so both spellings of one location compare equal.
  local p
  p=$(realpath -m -- "$1" 2>/dev/null || printf '%s' "$1")
  p=$(printf '%s' "$p" | sed -E 's|^([A-Za-z]):[\\/]|/\L\1/|')
  printf '%s' "$p"
}
# ARMAN-CI-CN extended-length residual (ci-doctor 2a980b44, viktor b4149fc1):
# spelling enumeration can never be complete — Windows admits extended-length
# '//?/X:/...' and UNC '//host/share/...' forms that realpath -m preserves
# verbatim, bypassing prefix containment entirely. fail-closed doctrine: a
# synthetic freeze environment has NO legitimate use for extended-length or
# UNC roots — they are refused at input, and the canonicalized result is
# defense-in-depth verified single-slash absolute. containment then compares
# canonical identity, not spellings.
for vname in UAT_HOST_OUTPUT_ROOT UAT_HOST_STORAGE_ROOT; do
  vval="${!vname}"
  case "$vval" in
    [A-Za-z]:[\\/]*|/[^/]*|[!/\\]*)
      ;; # legitimate: drive-letter absolute, single-slash posix absolute, or relative (canonicalized below)
    *)
      echo "gen-freeze-env fails closed: $vname uses extended-length/UNC/exotic spelling ('$vval') — synthetic freeze roots are drive-letter, posix-absolute, or relative paths only; exotic spellings are never legitimate and bypass canonical containment" >&2
      exit 2
      ;;
  esac
done
cmp_lower() { printf '%s' "$1" | tr 'A-Z' 'a-z'; }
OUT_CANON=$(canonpath "$UAT_HOST_OUTPUT_ROOT")
STORE_CANON=$(canonpath "$UAT_HOST_STORAGE_ROOT")
REPO_REAL=$(canonpath "$REPO_ROOT")
case "$(cmp_lower "$OUT_CANON")" in
  "$(cmp_lower "$REPO_REAL")"|"$(cmp_lower "$REPO_REAL")"/*)
    echo "gen-freeze-env fails closed: UAT_HOST_OUTPUT_ROOT resolves inside the repository — freeze output must be outside the repo so residue is structurally unreachable" >&2
    exit 2
    ;;
esac
case "$OUT_CANON" in
  /[^/]*) : ;;
  *) echo "gen-freeze-env fails closed: UAT_HOST_OUTPUT_ROOT did not canonicalize to a single-slash absolute path ('$OUT_CANON') — evidence location must never depend on consumer cwd or exotic spellings" >&2; exit 2 ;;
esac
case "$STORE_CANON" in
  /[^/]*) : ;;
  *) echo "gen-freeze-env fails closed: UAT_HOST_STORAGE_ROOT did not canonicalize to a single-slash absolute path ('$STORE_CANON')" >&2; exit 2 ;;
esac
q() { printf '%q' "$1"; }
cat <<EOF
export UAT_RC_SHA=$(q "$PIN")
export UAT_RUN_ID=$(q "$UAT_RUN_ID")
export UAT_DB_NAME=$(q "lease_purchase_os_rc_${SHORT}_${RUNTAG}")
export UAT_OUTPUT_DIR=$(q "$OUT_CANON/freeze-rc-${SHORT}-${RUNTAG}/driver-outputs")
export UAT_OWNER_PW_FILE=$(q "$REPO_ROOT/scratch/owner-pw")
export UAT_CONTRACTOR_PW_FILE=$(q "$REPO_ROOT/scratch/contractor-pw")
export UAT_CONTROLLER_PW=$(q "Ctrl-Test-2026!")
export BASE_URL=$(q "http://127.0.0.1:3110")
export PGPASSWORD=$(q "rob-synth-pg-2026")
export AUTH_SECRET=$(q "57921ddf8a03f79f103c9d8d6d1d45529ae5d06a38725a04c54e74a823490bba")
export UAT_SERVER_LOG=$(q "$REPO_ROOT/scratch/server-rc.log")
export DATABASE_URL_CONTRACTOR=$(q "postgresql://lpos_runtime_contractor:rob-local-only@localhost:5432/harness-rewrites-db-name")
export PRIVATE_STORAGE_ROOT=$(q "$STORE_CANON")
EOF
if [ -n "${UAT_PSQL_BIN:-}" ]; then
  printf 'export UAT_PSQL_BIN=%q\n' "$UAT_PSQL_BIN"
else
  echo "# UAT_PSQL_BIN intentionally omitted — set it explicitly before db witnesses/member production"
fi
