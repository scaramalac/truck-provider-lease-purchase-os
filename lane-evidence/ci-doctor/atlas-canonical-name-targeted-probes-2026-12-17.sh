#!/usr/bin/env bash
set -u
GEN='lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh'
PIN='0123456789abcdef0123456789abcdef01234567'
UUID='aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee'
run_case() {
  local name="$1"; shift
  local out err status
  out=$(mktemp); err=$(mktemp)
  ( "$@" >"$out" 2>"$err" ); status=$?
  printf '%s status=%s stdout=%s stderr=%s\n' "$name" "$status" "$(tr '\n' '|' <"$out" | head -c 180)" "$(tr '\n' '|' <"$err" | head -c 220)"
  rm -f "$out" "$err"
}
run_env_case() {
  local name="$1" outroot="$2"
  local envf err status
  envf=$(mktemp); err=$(mktemp)
  UAT_HOST_OUTPUT_ROOT="$outroot" UAT_HOST_STORAGE_ROOT=/tmp/uat-storage UAT_RUN_ID="$UUID" bash "$GEN" "$PIN" >"$envf" 2>"$err"
  status=$?
  printf '%s generation status=%s stderr=%s\n' "$name" "$status" "$(tr '\n' '|' <"$err" | head -c 200)"
  if [ "$status" -eq 0 ]; then
    grep -E '^export UAT_(DB_NAME|OUTPUT_DIR|RUN_ID)' "$envf" | sed 's/^/  emitted /'
    local sourceout sourceerr sourcestatus
    sourceout=$(mktemp); sourceerr=$(mktemp)
    ( unset UAT_OUTPUT_DIR UAT_DB_NAME UAT_RUN_ID; source "$envf" >/dev/null 2>"$sourceerr"; printf 'db=%s out=%s run=%s' "$UAT_DB_NAME" "${UAT_OUTPUT_DIR-UNSET}" "${UAT_RUN_ID-UNSET}" >"$sourceout" ) >/dev/null 2>&1
    sourcestatus=$?
    printf '%s source status=%s result=%s stderr=%s\n' "$name" "$sourcestatus" "$(cat "$sourceout" | head -c 200)" "$(tr '\n' '|' <"$sourceerr" | head -c 240)"
    rm -f "$sourceout" "$sourceerr"
  fi
  rm -f "$envf" "$err"
}
run_case missing-run-id env -u UAT_RUN_ID UAT_HOST_OUTPUT_ROOT=/tmp/uat-out UAT_HOST_STORAGE_ROOT=/tmp/uat-storage bash "$GEN" "$PIN"
run_case uppercase-run-id env UAT_RUN_ID=AAAAAAAA-BBBB-CCCC-DDDD-EEEEEEEEEEEE UAT_HOST_OUTPUT_ROOT=/tmp/uat-out UAT_HOST_STORAGE_ROOT=/tmp/uat-storage bash "$GEN" "$PIN"
run_env_case valid-canonical /tmp/uat-out
run_env_case space-output-root '/tmp/uat output root'
rm -f /tmp/atlas-env-injection-marker
run_env_case injection-output-root '/tmp/uat-out$(touch /tmp/atlas-env-injection-marker)'
if [ -e /tmp/atlas-env-injection-marker ]; then echo 'injection-marker PRESENT'; rm -f /tmp/atlas-env-injection-marker; else echo 'injection-marker absent'; fi
