#!/bin/bash
# ARMAN independent CI-CN/TRIGGER-6 probes. Synthetic fixtures only; no product surfaces touched.
set -u
GEN="lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh"
PIN="0123456789abcdef0123456789abcdef01234567"
RID="aaaa1111-bbbb-4111-8111-111111111111"
SCRATCH=$(mktemp -d)
PASS=0; FAIL=0
ok() { PASS=$((PASS+1)); echo "PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "FAIL $1 — $2"; }

# 1. Combined shell metacharacters/quotes/spaces must survive sourcing byte-exactly and execute nothing.
rm -f "$SCRATCH/PWNED_SUB" "$SCRATCH/PWNED_BACKTICK"
ADVERSARIAL="$SCRATCH/out with 'single' \"double\" ; \$(touch $SCRATCH/PWNED_SUB) \`touch $SCRATCH/PWNED_BACKTICK\`"
UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$ADVERSARIAL" UAT_HOST_STORAGE_ROOT="$SCRATCH/store root" bash "$GEN" "$PIN" > "$SCRATCH/env.sh" 2>"$SCRATCH/gen.err"
gen_rc=$?
( cd "$SCRATCH" && source "$SCRATCH/env.sh" >/dev/null 2>&1 )
source_rc=$?
EXPECTED="$ADVERSARIAL/freeze-rc-01234567-aaaa1111bbbb/driver-outputs"
SOURCED=$(bash -c "source '$SCRATCH/env.sh' >/dev/null 2>&1; printf '%s' \"\$UAT_OUTPUT_DIR\"")
if [ "$gen_rc" -eq 0 ] && [ "$source_rc" -eq 0 ] && [ ! -e "$SCRATCH/PWNED_SUB" ] && [ ! -e "$SCRATCH/PWNED_BACKTICK" ] && [ "$SOURCED" = "$EXPECTED" ]; then
  ok 'adversarial metachar path round-trips byte-exactly with zero execution'
else
  bad 'adversarial metachar sourcing' "gen=$gen_rc source=$source_rc pwned=$(test -e "$SCRATCH/PWNED_SUB" && echo yes || echo no)/$(test -e "$SCRATCH/PWNED_BACKTICK" && echo yes || echo no) sourced=[$SOURCED] expected=[$EXPECTED]"
fi

# 2. Single-mint identity trace inside generated env: run UUID, db runtag, and output runtag derive from one input UUID.
if grep -q 'export UAT_RUN_ID=aaaa1111-bbbb-4111-8111-111111111111' "$SCRATCH/env.sh" \
  && grep -q 'lease_purchase_os_rc_01234567_aaaa1111bbbb' "$SCRATCH/env.sh" \
  && grep -q 'freeze-rc-01234567-aaaa1111bbbb' "$SCRATCH/env.sh"; then
  ok 'single-mint identity composition present in generated env (uuid -> db runtag -> output runtag)'
else
  bad 'single-mint identity composition' 'generated env lacks expected uuid/runtag binding'
fi

# 3. Journal header records the same single mint when initialized with that identity.
JOURNAL="$SCRATCH/journal.json"
if node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs init --file "$JOURNAL" --pin "$PIN" --db lease_purchase_os_rc_01234567_aaaa1111bbbb --run-id "$RID" >/dev/null 2>&1; then
  if node -e 'const j=require(process.argv[1]); process.exit(j.runUuid===process.argv[2] && j.dbName===process.argv[3] && j.pin===process.argv[4]?0:1)' "$JOURNAL" "$RID" lease_purchase_os_rc_01234567_aaaa1111bbbb "$PIN" 2>/dev/null; then
    ok 'journal header carries the same runUuid/pin/db identity (single-mint trace anchor)'
  else
    bad 'journal identity trace' 'journal header fields do not exactly match generated identity'
  fi
else
  bad 'journal identity trace' 'journal init with canonical identity refused'
fi

# 4. POSIX spelling of inside-repo output root must refuse (control contrast).
REPO_POSIX=$(pwd)
if UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$REPO_POSIX/scratch/cicn-posix-inside" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >/dev/null 2>&1; then
  bad 'POSIX inside-repo containment' 'inside-repo output root accepted'
else
  ok 'POSIX inside-repo output root refuses'
fi

# 5. Windows drive-letter spelling of the same inside-repo checkout must obey the same containment boundary.
WINROOT='C:/Users/scara/lane-work/arman/scratch/cicn-windows-inside'
if UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$WINROOT" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >"$SCRATCH/windows-env.sh" 2>"$SCRATCH/windows-err"; then
  bad 'Windows drive-letter inside-repo containment' 'inside-repo output root ACCEPTED — drive-letter spelling bypasses containment'
else
  ok 'Windows drive-letter inside-repo output root refuses'
fi

# 6. Relative roots must either refuse or be emitted canonical/absolute; unresolved relative emission is cwd-dependent.
if UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT='../cicn-relative-out' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >"$SCRATCH/relative-env.sh" 2>"$SCRATCH/relative-err"; then
  if grep -q "export UAT_OUTPUT_DIR=[.][.]/" "$SCRATCH/relative-env.sh"; then
    bad 'relative output-root handling' 'relative root accepted and emitted unresolved — generated env is cwd-dependent'
  else
    ok 'relative output root canonicalized before emission'
  fi
else
  ok 'relative output root refuses fail-closed'
fi

# 7/8/9. Live driver preflight contract: canonical generated db name must not be rejected by harness2;
# old-shape contrast isolates the regex/preflight defect from unrelated environmental failures.
# The probe first proves harness2 actually executed; an import/spawn failure is non-evidence, never PASS.
run_preflight() {
  local db="$1" out="$2"
  UAT_RC_SHA="$PIN" UAT_RUN_ID="$RID" UAT_DB_NAME="$db" UAT_OUTPUT_DIR="$SCRATCH/driver-out" PGPASSWORD=x \
  node --input-type=module -e '
    const h = await import("./lane-evidence/atlas/uat-execution/harness/harness2.mjs");
    try { await h.beginUatRun({ name: "cicnprobe", mutating: true }); console.log("PREFLIGHT_UNEXPECTED_PASS"); }
    catch (e) { console.log(e.message); }
  ' > "$out" 2>&1
}
run_preflight 'lease_purchase_os_rc_01234567_aaaa1111bbbb' "$SCRATCH/preflight-canonical.txt"
if ! grep -q 'beginUatRun preflight FAILED' "$SCRATCH/preflight-canonical.txt"; then
  bad 'live driver preflight execution' 'harness2 preflight did not execute (import/spawn/environment failure); shape result is non-evidence'
  cp "$SCRATCH/preflight-canonical.txt" lane-evidence/arman/cicn-v2-harness-canonical-preflight-2026-12-17.txt
  cp "$SCRATCH/preflight-canonical.txt" lane-evidence/arman/cicn-v2-harness-oldshape-preflight-2026-12-17.txt
  printf '
%d/%d probes pass
' "$PASS" "$((PASS+FAIL))"
  echo "scratch=$SCRATCH"
  exit 1
fi
if grep -q "mutating runs require a fresh disposable database named.*got 'lease_purchase_os_rc_01234567_aaaa1111bbbb'" "$SCRATCH/preflight-canonical.txt"; then
  bad 'live driver canonical-name acceptance' 'canonical generated db name is rejected by harness2 mutating preflight'
else
  ok 'live driver canonical-name acceptance (no shape rejection)'
fi
run_preflight 'lease_purchase_os_rc_01234567' "$SCRATCH/preflight-oldshape.txt"
if grep -q -E 'db name|fresh disposable database|does not belong to this commit|does not derive from UAT_RUN_ID|not a prefix' "$SCRATCH/preflight-oldshape.txt"; then
  bad 'valid legacy-shape control contrast' 'genuine legacy sha-prefix shape rejected — rehearsal continuity broken'
else
  ok 'valid legacy-shape control contrast has no db validation rejection'
fi
cp "$SCRATCH/preflight-canonical.txt" lane-evidence/arman/cicn-v2-harness-canonical-preflight-2026-12-17.txt
cp "$SCRATCH/preflight-oldshape.txt" lane-evidence/arman/cicn-v2-harness-oldshape-preflight-2026-12-17.txt

printf '\n%d/%d probes pass\n' "$PASS" "$((PASS+FAIL))"
echo "scratch=$SCRATCH"
[ "$FAIL" -eq 0 ]
