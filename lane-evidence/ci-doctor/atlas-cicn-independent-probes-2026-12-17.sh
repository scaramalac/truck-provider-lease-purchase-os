#!/bin/bash
# CI Doctor independent probes for Atlas CI-CN-1/2 repair verification.
# Synthetic fixtures only; no product surfaces touched.
set -u
GEN="lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh"
PIN="0123456789abcdef0123456789abcdef01234567"
RID="aaaa1111-bbbb-4111-8111-111111111111"
SCRATCH=$(mktemp -d)
PASS=0; FAIL=0
ok() { PASS=$((PASS+1)); echo "PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "FAIL $1 — $2"; }

# Probe 1: combined spaces, single/double quotes, semicolons, command substitution,
# and backticks must survive as literal bytes and never execute when sourced.
rm -f "$SCRATCH/PWNED" "$SCRATCH/PWNED2"
ADVERSARIAL="$SCRATCH/out with 'single' \"double\" ; \$(touch $SCRATCH/PWNED) \`touch $SCRATCH/PWNED2\`"
UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$ADVERSARIAL" UAT_HOST_STORAGE_ROOT="$SCRATCH/store root" bash "$GEN" "$PIN" > "$SCRATCH/env.sh" 2>"$SCRATCH/gen.err"
gen_rc=$?
( cd "$SCRATCH" && source "$SCRATCH/env.sh" >/dev/null 2>&1 )
source_rc=$?
EXPECTED="$ADVERSARIAL/freeze-rc-01234567-aaaa1111bbbb/driver-outputs"
SOURCED=$(bash -c "source '$SCRATCH/env.sh' >/dev/null 2>&1; printf '%s' \"\$UAT_OUTPUT_DIR\"")
if [ "$gen_rc" -eq 0 ] && [ "$source_rc" -eq 0 ] && [ ! -e "$SCRATCH/PWNED" ] && [ ! -e "$SCRATCH/PWNED2" ] && [ "$SOURCED" = "$EXPECTED" ]; then
  ok 'combined quote/metacharacter path round-trips byte-exactly with zero execution'
else
  bad 'combined quote/metacharacter probe' "gen=$gen_rc source=$source_rc pwned=$(test -e "$SCRATCH/PWNED" && echo yes || echo no)/$(test -e "$SCRATCH/PWNED2" && echo yes || echo no) sourced=[$SOURCED] expected=[$EXPECTED]"
fi

# Probe 2: generated canonical database/output identities derive from the same UUID.
if grep -q 'export UAT_RUN_ID=aaaa1111-bbbb-4111-8111-111111111111' "$SCRATCH/env.sh" \
  && grep -q 'lease_purchase_os_rc_01234567_aaaa1111bbbb' "$SCRATCH/env.sh" \
  && grep -q 'freeze-rc-01234567-aaaa1111bbbb' "$SCRATCH/env.sh"; then
  ok 'pin8+runtag12 identity composition present in generated env'
else
  bad 'identity composition' 'generated env lacks expected runtag-bound db/output names'
fi

# Probe 3: POSIX-style inside-repo root refuses (control contrast).
REPO_POSIX=$(pwd)
if UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$REPO_POSIX/scratch/cicn-posix-inside" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad 'POSIX inside-repo refusal' 'inside-repo output root accepted'
else
  ok 'POSIX-style inside-repo output root refuses'
fi

# Probe 4: Windows drive-letter spelling of the SAME inside-repo location.
# Host-independent containment must canonicalize this spelling too. If accepted,
# the outside-repo enforcement claim is false on Windows hosts.
WINROOT='C:/Users/scara/lane-work/ci-doctor/scratch/cicn-windows-inside'
if UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$WINROOT" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >"$SCRATCH/windows-env.sh" 2>"$SCRATCH/windows-err"; then
  bad 'Windows drive-letter inside-repo containment' 'inside-repo output root ACCEPTED — realpath spelling bypass leaves outside-repo doctrine unenforced on Windows'
else
  ok 'Windows drive-letter inside-repo output root refuses'
fi


# Probe 5: relative output roots are cwd-dependent. Either they must refuse or
# the generated env must canonicalize them; emitting the relative spelling makes
# the execution location depend on the later consumer cwd.
if UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT='../cicn-relative-out' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >"$SCRATCH/relative-env.sh" 2>"$SCRATCH/relative-err"; then
  if grep -q "export UAT_OUTPUT_DIR=[.][.]/" "$SCRATCH/relative-env.sh"; then
    bad 'relative output-root handling' 'relative root accepted and emitted unresolved — generated env is cwd-dependent, not host-independent'
  else
    ok 'relative output root canonicalized before emission'
  fi
else
  ok 'relative output root refuses fail-closed'
fi

printf '\n%d/%d probes pass\n' "$PASS" "$((PASS+FAIL))"
echo "scratch=$SCRATCH"
[ "$FAIL" -eq 0 ]
