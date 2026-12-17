#!/bin/bash
# positive-controls-env-gen.sh — CI-CN-1 controls for gen-freeze-env.sh.
# proves: shell injection impossible, quoting round-trips, control chars and
# inside-repo roots refuse, missing inputs refuse. synthetic fixtures only.
set -u
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
GEN="$HERE/gen-freeze-env.sh"
SCRATCH=$(mktemp -d)
PASS=0; FAIL=0
PIN="0123456789abcdef0123456789abcdef01234567"
RID="aaaa1111-bbbb-4111-8111-111111111111"
ok()   { PASS=$((PASS+1)); echo "PASS $1"; }
bad()  { FAIL=$((FAIL+1)); echo "FAIL $1 — $2"; }

# CN-E1: command substitution in output root never executes
rm -f "$SCRATCH/PWNED"
UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$SCRATCH/out\$(touch $SCRATCH/PWNED)" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" > "$SCRATCH/env1.sh" 2>/dev/null
( cd "$SCRATCH" && source "$SCRATCH/env1.sh" 2>/dev/null )
if [ -f "$SCRATCH/PWNED" ]; then bad CN-E1 'command substitution executed on sourcing'; else ok 'CN-E1: command substitution in output root never executes'; fi

# CN-E2: backtick injection never executes
rm -f "$SCRATCH/PWNED2"
UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$SCRATCH/out\`touch $SCRATCH/PWNED2\`" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" > "$SCRATCH/env2.sh" 2>/dev/null
( cd "$SCRATCH" && source "$SCRATCH/env2.sh" 2>/dev/null )
if [ -f "$SCRATCH/PWNED2" ]; then bad CN-E2 'backtick substitution executed on sourcing'; else ok 'CN-E2: backtick injection never executes'; fi

# CN-E3: paths with spaces round-trip byte-exactly
UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$SCRATCH/out with space" UAT_HOST_STORAGE_ROOT="$SCRATCH/store root" bash "$GEN" "$PIN" > "$SCRATCH/env3.sh" 2>/dev/null
SOURCED_OUT=$(bash -c "source '$SCRATCH/env3.sh' >/dev/null 2>&1; printf '%s' \"\$UAT_OUTPUT_DIR\"")
case "$SOURCED_OUT" in
  "$SCRATCH/out with space/"*) ok 'CN-E3: space-carrying paths round-trip byte-exactly' ;;
  *) bad CN-E3 "space path corrupted on sourcing: [$SOURCED_OUT]" ;;
esac

# CN-E4: newline in output root refuses
if UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$(printf "$SCRATCH/out\nevil")" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad CN-E4 'newline-carrying output root accepted'
else ok 'CN-E4: newline in output root refuses'; fi

# CN-E5: output root inside repository refuses
REPO_ROOT="$(cd "$HERE/../../../.." && pwd)"
if UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$REPO_ROOT/scratch/x" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad CN-E5 'inside-repo output root accepted'
else ok 'CN-E5: inside-repo output root refuses — outside-repo doctrine enforced'; fi

# CN-E6: missing UAT_RUN_ID refuses
if UAT_HOST_OUTPUT_ROOT="$SCRATCH/out" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad CN-E6 'missing UAT_RUN_ID accepted'
else ok 'CN-E6: missing UAT_RUN_ID refuses'; fi

# CN-E7: semicolon injection in storage root never executes
rm -f "$SCRATCH/PWNED7"
UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$SCRATCH/out" UAT_HOST_STORAGE_ROOT="$SCRATCH/store;touch $SCRATCH/PWNED7" bash "$GEN" "$PIN" > "$SCRATCH/env7.sh" 2>/dev/null
( cd "$SCRATCH" && source "$SCRATCH/env7.sh" 2>/dev/null )
if [ -f "$SCRATCH/PWNED7" ]; then bad CN-E7 'semicolon injection executed on sourcing'; else ok 'CN-E7: semicolon injection never executes'; fi

# CN-E8: happy path — canonical names compositionally correct
UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$SCRATCH/out" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" > "$SCRATCH/env8.sh" 2>/dev/null
if grep -q 'lease_purchase_os_rc_01234567_aaaa1111bbbb' "$SCRATCH/env8.sh"; then
  ok 'CN-E8: canonical db name composition correct'
else bad CN-E8 'canonical db name malformed'; fi

rm -rf "$SCRATCH"
echo; echo "$PASS/$((PASS+FAIL)) controls pass"
[ "$FAIL" -eq 0 ]
