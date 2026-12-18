#!/bin/bash
# ariel-cn-probes.sh — Ariel independent CI-CN extended-length containment probes.
# Executes the canonical gen-freeze-env.sh bytes (blob af46f483, sha256 191733a1...85f5-independent
# of atlas's positive-control suite. REPO_ROOT resolves to the real repository because
# the mirror path lane-evidence/ariel/cicn-scratch/harness is exactly 4 deep.
set -uo pipefail

GEN="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/harness/gen-freeze-env.sh"
REPO="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
PIN=0123456789abcdef0123456789abcdef01234567
export UAT_RUN_ID=aaaa1111-bbbb-4111-8111-111111111111
export UAT_HOST_STORAGE_ROOT=/tmp/ariel-cn-store
LOG="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/ariel-cn-probes-results.txt"
rm -f /tmp/ariel-cn-pwned
: > "$LOG"

say() { printf '%s\n' "$*" | tee -a "$LOG"; }

run_case() {
  # $1 name  $2 output-root-input  $3 expectation (accept|refuse)  $4 extra-check-key
  local name="$1" input="$2" expect="$3"
  local out rc
  out=$(UAT_HOST_OUTPUT_ROOT="$input" bash "$GEN" "$PIN" 2>&1)
  rc=$?
  local verdict=INCONCLUSIVE detail=""
  if [ "$expect" = refuse ]; then
    if [ "$rc" -ne 0 ] && ! printf '%s' "$out" | grep -q '^export '; then
      verdict=PASS; detail="refused rc=$rc: $(printf '%s' "$out" | head -1)"
    else
      verdict=FAIL; detail="expected refusal, rc=$rc out=$(printf '%s' "$out" | head -2 | tr '\n' '|')"
    fi
  else
    if [ "$rc" -eq 0 ] && printf '%s' "$out" | grep -q '^export UAT_RC_SHA='; then
      verdict=PASS; detail="accepted rc=0"
    else
      verdict=FAIL; detail="expected acceptance, rc=$rc out=$(printf '%s' "$out" | head -2 | tr '\n' '|')"
    fi
  fi
  say "$verdict $name :: input=[$input] :: $detail"
  printf '%s\n' "$out" > "/tmp/ariel-cn-last-out.txt"
}

say "ariel independent CI-CN probes — $(date -u +%Y-%m-%dT%H:%M:%SZ)"
say "gen=$(sha256sum "$GEN" | awk '{print $1}')"
say "repo=$REPO"
say "---"

# 1. legitimate posix absolute outside repo — must accept
run_case CN-A1-posix-outside-accept "/c/Users/scara/lane-work/ariel-scratch/cicn-out" accept
# verify emitted composition correctness on the accepted output
if grep -q '^export UAT_DB_NAME=lease_purchase_os_rc_01234567_aaaa1111bbbb' /tmp/ariel-cn-last-out.txt; then
  say "PASS CN-A1a-db-name-composition :: canonical db name binds pin-prefix+run-uuid exactly"
else
  say "FAIL CN-A1a-db-name-composition :: $(grep '^export UAT_DB_NAME' /tmp/ariel-cn-last-out.txt)"
fi
if grep -q '^export UAT_OUTPUT_DIR=/c/Users/scara/lane-work/ariel-scratch/cicn-out/freeze-rc-01234567-aaaa1111bbbb' /tmp/ariel-cn-last-out.txt 2>/dev/null \
 || grep -q "UAT_OUTPUT_DIR=.*/ariel-scratch/cicn-out/freeze-rc-01234567-aaaa1111bbbb" /tmp/ariel-cn-last-out.txt; then
  say "PASS CN-A1b-output-dir-composition :: canonical absolute output composition present"
else
  say "FAIL CN-A1b-output-dir-composition :: $(grep '^export UAT_OUTPUT_DIR' /tmp/ariel-cn-last-out.txt)"
fi

# 2. legitimate drive-letter outside repo — must accept, emitted normalized posix
run_case CN-A2-driveletter-outside-accept "C:/Users/scara/lane-work/ariel-scratch/cicn-out2" accept
if grep -qE 'UAT_OUTPUT_DIR=/c/Users' /tmp/ariel-cn-last-out.txt; then
  say "PASS CN-A2a-driveletter-normalization :: emitted in normalized posix spelling"
else
  say "FAIL CN-A2a-driveletter-normalization :: $(grep '^export UAT_OUTPUT_DIR' /tmp/ariel-cn-last-out.txt)"
fi

# 3. relative outside repo — must accept canonical-absolute, never cwd-dependent
run_case CN-A3-relative-outside-accept "../ariel-scratch/cicn-rel" accept
if grep -qE 'UAT_OUTPUT_DIR=/c/[^.;]*ariel-scratch/cicn-rel' /tmp/ariel-cn-last-out.txt && ! grep -q '\.\.' /tmp/ariel-cn-last-out.txt; then
  say "PASS CN-A3a-relative-canonicalized :: emitted canonical-absolute, no dotdot residue"
else
  say "FAIL CN-A3a-relative-canonicalized :: $(grep '^export UAT_OUTPUT_DIR' /tmp/ariel-cn-last-out.txt)"
fi

# 4. inside-repo posix — must refuse
run_case CN-R1-inside-posix-refuse "$REPO/scratch" refuse
# 5. inside-repo drive-letter — must refuse (spelling independence)
run_case CN-R2-inside-driveletter-refuse "C:/Users/scara/lane-work/ariel/scratch" refuse
# 6. extended-length inside-repo — the ci-doctor 2a980b44 vector — must refuse
run_case CN-R3-extendedlength-inside-refuse "//?/C:/Users/scara/lane-work/ariel/scratch" refuse
# 7. extended-length OUTSIDE repo — exotic never legitimate — must refuse
run_case CN-R4-extendedlength-outside-refuse "//?/C:/Users/scara/lane-work/ariel-scratch/x" refuse
# 8. UNC — must refuse
run_case CN-R5-unc-refuse "//server/share/x" refuse
# 9. backslash extended-length — must refuse
run_case CN-R6-backslash-extended-refuse '\\?\C:\Users\scara\lane-work\ariel\scratch' refuse
# 10. sibling prefix path — shares string prefix with repo but is NOT inside — must accept (boundary exactness)
run_case CN-A4-sibling-prefix-accept "/c/Users/scara/lane-work/ariel-scratch" accept
# 11. command substitution — must never execute
out=$(UAT_HOST_OUTPUT_ROOT='$(touch /tmp/ariel-cn-pwned)' bash "$GEN" "$PIN" 2>&1); rc=$?
if [ ! -e /tmp/ariel-cn-pwned ]; then
  say "PASS CN-S1-command-substitution-inert :: rc=$rc, pwned-file absent — metachar input never executes"
else
  say "FAIL CN-S1-command-substitution-inert :: /tmp/ariel-cn-pwned EXISTS — injection executed"
fi
# 12. backtick — must never execute
out=$(UAT_HOST_OUTPUT_ROOT='`touch /tmp/ariel-cn-pwned`' bash "$GEN" "$PIN" 2>&1); rc=$?
if [ ! -e /tmp/ariel-cn-pwned ]; then
  say "PASS CN-S2-backtick-inert :: rc=$rc, pwned-file absent"
else
  say "FAIL CN-S2-backtick-inert :: /tmp/ariel-cn-pwned EXISTS"
fi
# 13. newline control char — must refuse
out=$(UAT_HOST_OUTPUT_ROOT="$(printf '/tmp/x\nnewline')" bash "$GEN" "$PIN" 2>&1); rc=$?
if [ "$rc" -ne 0 ] && ! printf '%s' "$out" | grep -q '^export '; then
  say "PASS CN-S3-newline-refuse :: rc=$rc"
else
  say "FAIL CN-S3-newline-refuse :: rc=$rc"
fi
# 14. semicolon injection — must never execute
out=$(UAT_HOST_OUTPUT_ROOT='/tmp/x;touch /tmp/ariel-cn-pwned' bash "$GEN" "$PIN" 2>&1); rc=$?
if [ ! -e /tmp/ariel-cn-pwned ]; then
  say "PASS CN-S4-semicolon-inert :: rc=$rc, pwned-file absent"
else
  say "FAIL CN-S4-semicolon-inert :: /tmp/ariel-cn-pwned EXISTS"
fi
# 15. case-variant drive letter inside repo (uppercase path, windows case-insensitive) — must refuse
run_case CN-R7-inside-uppercase-refuse "C:/USERS/SCARA/LANE-WORK/ARIEL/scratch" refuse

say "---"
passes=$(grep -c '^PASS' "$LOG" || true); fails=$(grep -c '^FAIL' "$LOG" || true)
say "tally: PASS=$passes FAIL=$fails"
say "done $(date -u +%Y-%m-%dT%H:%M:%SZ)"
