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

# CN-E9: Windows drive-letter spelling of inside-repo refuses (ARMAN-CI-CN-2)
REPO_WIN=$(printf '%s' "$REPO_ROOT" | sed -E 's|^/([a-z])/|\U\1:/|')
# \U is gnu-sed case conversion; if unsupported the drive letter stays lower —
# either spelling must refuse, so the control is valid both ways.
if UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$REPO_WIN/scratch/x" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad CN-E9 "drive-letter inside-repo spelling accepted: $REPO_WIN/scratch/x"
else ok 'CN-E9: drive-letter inside-repo spelling refuses — spelling-independent containment'; fi

# CN-E10: relative root canonicalizes to absolute in emission (ARMAN-CI-CN-3)
mkdir -p "$SCRATCH/relbase"
( cd "$SCRATCH/relbase" && UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT='../relout' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" > "$SCRATCH/env10.sh" 2>/dev/null )
EMITTED=$(grep 'UAT_OUTPUT_DIR' "$SCRATCH/env10.sh" 2>/dev/null || true)
case "$EMITTED" in
  export\ UAT_OUTPUT_DIR=/*)
    if printf '%s' "$EMITTED" | grep -q '\.\.'; then
      bad CN-E10 "relative segments remain in emitted path: $EMITTED"
    else ok 'CN-E10: relative root emitted canonical-absolute, never cwd-dependent'; fi
    ;;
  '') bad CN-E10 'no output emitted for valid outside-repo relative root' ;;
  *) bad CN-E10 "emitted path not absolute: $EMITTED" ;;
esac

# CN-E11: drive-letter outside-repo root normalizes to posix spelling in emission
UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT='C:/tmp/cn-e11-out' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" > "$SCRATCH/env11.sh" 2>/dev/null
if grep -q 'cn-e11-out' "$SCRATCH/env11.sh" && ! grep -q 'UAT_OUTPUT_DIR=.C:' "$SCRATCH/env11.sh"; then
  ok 'CN-E11: drive-letter root emitted in normalized posix spelling'
else bad CN-E11 "drive-letter emission not normalized: $(grep OUTPUT_DIR "$SCRATCH/env11.sh" 2>/dev/null | head -c 80)"; fi

# CN-E12: extended-length '//?/X:/' inside-repo spelling refuses (ci-doctor 2a980b44 vector)
if UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT='//?/C:/Users/scara/lane-work/atlas/scratch/x' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad CN-E12 'extended-length spelling accepted — containment bypassed'
else ok 'CN-E12: extended-length inside-repo spelling refuses — canonical-identity containment'; fi

# CN-E13: UNC '//host/share' spelling refuses even outside-repo (never legitimate in freeze env)
if UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT='//server/share/x' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad CN-E13 'UNC spelling accepted'
else ok 'CN-E13: UNC spelling refuses — exotic forms never legitimate in synthetic freeze env'; fi

# CN-E14: backslash extended-length '\?\X:\' spelling refuses
if UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT='\?\C:\Users\scara\lane-work\atlas' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad CN-E14 'backslash extended-length spelling accepted'
else ok 'CN-E14: backslash extended-length spelling refuses'; fi

# CN-E15: legitimate spellings still pass after exotic-refusal hardening (regression guard)
NPASS=0
UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT=/tmp/cn-e15-out UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1 && NPASS=$((NPASS+1))
UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT='C:/tmp/cn-e15-out' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1 && NPASS=$((NPASS+1))
( cd "$SCRATCH/relbase" 2>/dev/null && UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT='../relout' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1 ) && NPASS=$((NPASS+1))
if [ "$NPASS" -eq 3 ]; then ok 'CN-E15: posix/drive-letter/relative legitimate spellings all still accepted'; else bad CN-E15 "legitimate spellings broken: $NPASS/3 accepted"; fi

rm -rf "$SCRATCH"
echo; echo "$PASS/$((PASS+FAIL)) controls pass"
[ "$FAIL" -eq 0 ]
