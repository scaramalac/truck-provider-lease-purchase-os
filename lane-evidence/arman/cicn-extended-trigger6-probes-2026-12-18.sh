#!/bin/bash
# ARMAN TRIGGER-6 CI-CN extended-length independent probes. Synthetic fixtures only.
# Executes the canonical LF blob bytes of gen-freeze-env.sh, never the CRLF-mutated
# Windows working-tree copy. No product/freeze-surface mutation.
set -u
CANON_PATH='lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh'
CANON_SHA='191733a1e520353766eca5087124437efcc5d4edae82e99b9cca88d22bc5628a'
PIN='0123456789abcdef0123456789abcdef01234567'
RID='aaaa1111-bbbb-4111-8111-111111111111'
SCRATCH=$(mktemp -d)
COPYDIR='lane-evidence/arman/cicn-extended-scratch/harness'
GEN="$COPYDIR/gen-freeze-env.sh"
PASS=0; FAIL=0
ok() { PASS=$((PASS+1)); echo "PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "FAIL $1 — $2"; }

echo "probe_started=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "repo_head=$(git rev-parse HEAD)"
echo "canonical_target=$CANON_PATH"
echo "canonical_target_sha256_expected=$CANON_SHA"
mkdir -p "$COPYDIR"
git show "HEAD:$CANON_PATH" > "$GEN"
ACTUAL_SHA=$(sha256sum "$GEN" | awk '{print $1}')
echo "executed_copy_sha256=$ACTUAL_SHA"
if [ "$ACTUAL_SHA" != "$CANON_SHA" ]; then
  echo 'FATAL exact canonical bytes not reproduced; refusing to treat probe as evidence'
  exit 2
fi

run_gen() {
  local outroot="$1" store="$2" out="$3" err="$4"
  UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$outroot" UAT_HOST_STORAGE_ROOT="$store" bash "$GEN" "$PIN" >"$out" 2>"$err"
}

# T6-A: adversarial metacharacters/quotes/spaces round-trip byte-exactly and execute nothing.
rm -f "$SCRATCH/PWNED_SUB" "$SCRATCH/PWNED_BACKTICK" "$SCRATCH/PWNED_SEMI"
ADVERSARIAL="$SCRATCH/out with 'single' \"double\" ; \$(touch $SCRATCH/PWNED_SUB) \`touch $SCRATCH/PWNED_BACKTICK\`"
run_gen "$ADVERSARIAL" "$SCRATCH/store root;touch $SCRATCH/PWNED_SEMI" "$SCRATCH/env-adversarial.sh" "$SCRATCH/gen-adversarial.err"
gen_rc=$?
( cd "$SCRATCH" && source "$SCRATCH/env-adversarial.sh" >/dev/null 2>&1 )
source_rc=$?
EXPECTED="$ADVERSARIAL/freeze-rc-01234567-aaaa1111bbbb/driver-outputs"
SOURCED=$(bash -c "source '$SCRATCH/env-adversarial.sh' >/dev/null 2>&1; printf '%s' \"\$UAT_OUTPUT_DIR\"")
if [ "$gen_rc" -eq 0 ] && [ "$source_rc" -eq 0 ] && [ ! -e "$SCRATCH/PWNED_SUB" ] && [ ! -e "$SCRATCH/PWNED_BACKTICK" ] && [ ! -e "$SCRATCH/PWNED_SEMI" ] && [ "$SOURCED" = "$EXPECTED" ]; then
  ok 'T6-A adversarial metachar env sourcing byte-exact/zero-execution'
else
  bad 'T6-A adversarial metachar env sourcing' "gen=$gen_rc source=$source_rc pwned=$(test -e "$SCRATCH/PWNED_SUB" && echo sub || echo no)/$(test -e "$SCRATCH/PWNED_BACKTICK" && echo backtick || echo no)/$(test -e "$SCRATCH/PWNED_SEMI" && echo semi || echo no) sourced=[$SOURCED] expected=[$EXPECTED]"
fi

# T6-B: single-mint identity trace from generated env into journal genesis.
if grep -q 'export UAT_RUN_ID=aaaa1111-bbbb-4111-8111-111111111111' "$SCRATCH/env-adversarial.sh" \
  && grep -q 'lease_purchase_os_rc_01234567_aaaa1111bbbb' "$SCRATCH/env-adversarial.sh" \
  && grep -q 'freeze-rc-01234567-aaaa1111bbbb' "$SCRATCH/env-adversarial.sh"; then
  ok 'T6-B1 generated env uuid->db-runtag->output-runtag composition exact'
else
  bad 'T6-B1 generated env identity composition' 'expected uuid/db/output runtag binding absent'
fi
JOURNAL="$SCRATCH/journal.json"
if node lane-evidence/atlas/uat-execution/harness/freeze-journal.mjs init --file "$JOURNAL" --pin "$PIN" --db lease_purchase_os_rc_01234567_aaaa1111bbbb --run-id "$RID" >"$SCRATCH/journal-init.out" 2>"$SCRATCH/journal-init.err"; then
  TRACE=$(node --input-type=module -e 'import fs from "node:fs"; const j=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); console.log([j.runUuid,j.dbName,j.pin].join("|"))' "$JOURNAL" 2>/dev/null)
  if [ "$TRACE" = "$RID|lease_purchase_os_rc_01234567_aaaa1111bbbb|$PIN" ]; then
    ok 'T6-B2 journal genesis preserves same runUuid/pin/db identity'
  else
    bad 'T6-B2 journal identity trace' "unexpected trace [$TRACE]"
  fi
else
  bad 'T6-B2 journal identity trace' "journal init refused: $(cat "$SCRATCH/journal-init.err" | head -1)"
fi

# T6-C: containment/path spelling matrix.
REPO_POSIX=$(pwd)
if run_gen "$REPO_POSIX/scratch/cicn-posix-inside" "$SCRATCH/store" "$SCRATCH/x1.out" "$SCRATCH/x1.err"; then bad 'T6-C1 posix inside-repo spelling' 'accepted'; else ok 'T6-C1 posix inside-repo spelling refuses'; fi
if run_gen 'C:/Users/scara/lane-work/arman/scratch/cicn-windows-inside' "$SCRATCH/store" "$SCRATCH/x2.out" "$SCRATCH/x2.err"; then bad 'T6-C2 drive-letter inside-repo spelling' 'accepted'; else ok 'T6-C2 drive-letter inside-repo spelling refuses'; fi
if run_gen 'C:/USERS/SCARA/LANE-WORK/ARMAN/scratch/cicn-upper-inside' "$SCRATCH/store" "$SCRATCH/x3.out" "$SCRATCH/x3.err"; then bad 'T6-C3 uppercase drive-letter inside-repo spelling' 'accepted'; else ok 'T6-C3 uppercase drive-letter inside-repo spelling refuses'; fi
if run_gen '//?/C:/Users/scara/lane-work/arman/scratch/cicn-extended-inside' "$SCRATCH/store" "$SCRATCH/x4.out" "$SCRATCH/x4.err"; then bad 'T6-C4 extended-length inside-repo spelling' 'accepted'; else ok 'T6-C4 extended-length inside-repo spelling refuses'; fi
if run_gen '//server/share/x' "$SCRATCH/store" "$SCRATCH/x5.out" "$SCRATCH/x5.err"; then bad 'T6-C5 UNC spelling' 'accepted'; else ok 'T6-C5 UNC spelling refuses'; fi
if run_gen '\?\C:\Users\scara\lane-work\arman' "$SCRATCH/store" "$SCRATCH/x6.out" "$SCRATCH/x6.err"; then bad 'T6-C6 backslash extended-length spelling' 'accepted'; else ok 'T6-C6 backslash extended-length spelling refuses'; fi

mkdir -p "$SCRATCH/relbase"
( cd "$SCRATCH/relbase" && UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT='../relout' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$OLDPWD/$GEN" "$PIN" >"$SCRATCH/env-relative.sh" 2>"$SCRATCH/relative.err" )
rel_rc=$?
EMITTED=$(grep 'export UAT_OUTPUT_DIR=' "$SCRATCH/env-relative.sh" 2>/dev/null || true)
if [ "$rel_rc" -eq 0 ] && printf '%s' "$EMITTED" | grep -q '^export UAT_OUTPUT_DIR=/' && ! printf '%s' "$EMITTED" | grep -q '\.\.'; then
  ok 'T6-C7 relative outside root emitted canonical-absolute/cwd-independent'
else
  bad 'T6-C7 relative outside root canonicalization' "rc=$rel_rc emitted=[$EMITTED] err=$(cat "$SCRATCH/relative.err" 2>/dev/null | head -1)"
fi

# T6-D: legitimate spellings still accepted (regression guard).
LEGIT=0
run_gen '/tmp/cicn-extended-posix-out' "$SCRATCH/store" "$SCRATCH/l1.out" "$SCRATCH/l1.err" && LEGIT=$((LEGIT+1))
run_gen 'C:/tmp/cicn-extended-drive-out' "$SCRATCH/store" "$SCRATCH/l2.out" "$SCRATCH/l2.err" && LEGIT=$((LEGIT+1))
( cd "$SCRATCH/relbase" && UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT='../relout-legit' UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$OLDPWD/$GEN" "$PIN" >"$SCRATCH/l3.out" 2>"$SCRATCH/l3.err" ) && LEGIT=$((LEGIT+1))
if [ "$LEGIT" -eq 3 ]; then ok 'T6-D legitimate posix/drive/relative outside spellings accepted'; else bad 'T6-D legitimate spelling regression guard' "$LEGIT/3 accepted"; fi

# T6-E: live harness2 preflight database-name validator on the real entrypoint.
run_preflight() {
  local db="$1" out="$2"
  UAT_RC_SHA="$PIN" UAT_RUN_ID="$RID" UAT_DB_NAME="$db" UAT_OUTPUT_DIR="$SCRATCH/driver-out" PGPASSWORD=x \
  node --input-type=module -e '
    const h = await import("./lane-evidence/atlas/uat-execution/harness/harness2.mjs");
    try { await h.beginUatRun({ name: "cicnprobe", mutating: true }); console.log("PREFLIGHT_UNEXPECTED_PASS"); }
    catch (e) { console.log(e.message); }
  ' >"$out" 2>&1
}
probe_no_db_error() {
  local id="$1" db="$2" out="$3"
  run_preflight "$db" "$out"
  if ! grep -q 'beginUatRun preflight FAILED' "$out"; then bad "$id" 'preflight did not execute'; return; fi
  if grep -q -E 'db name|fresh disposable database|does not belong to this commit|does not derive from UAT_RUN_ID' "$out"; then bad "$id" "db validation error present: $(grep -E 'db name|fresh disposable database|does not belong|does not derive' "$out" | head -1)"; else ok "$id"; fi
}
probe_db_error() {
  local id="$1" db="$2" fragment="$3" out="$4"
  run_preflight "$db" "$out"
  if ! grep -q 'beginUatRun preflight FAILED' "$out"; then bad "$id" 'preflight did not execute'; return; fi
  if grep -q "$fragment" "$out"; then ok "$id"; else bad "$id" "expected fragment missing: $fragment"; fi
}
probe_no_db_error 'T6-E1 live driver preflight accepts canonical composition shape' 'lease_purchase_os_rc_01234567_aaaa1111bbbb' "$SCRATCH/preflight-canonical.txt"
probe_no_db_error 'T6-E2 live driver preflight accepts genuine legacy sha-prefix shape' 'lease_purchase_os_rc_01234567' "$SCRATCH/preflight-legacy-valid.txt"
probe_db_error 'T6-E3 live driver preflight refuses wrong runtag' 'lease_purchase_os_rc_01234567_cccc2222dddd' 'does not derive from UAT_RUN_ID' "$SCRATCH/preflight-wrong-runtag.txt"
probe_db_error 'T6-E4 live driver preflight refuses wrong compositional pin' 'lease_purchase_os_rc_abcdef01_aaaa1111bbbb' 'pin component' "$SCRATCH/preflight-wrong-pin.txt"
probe_db_error 'T6-E5 live driver preflight refuses legacy non-prefix' 'lease_purchase_os_rc_deadbeef' 'not a prefix' "$SCRATCH/preflight-legacy-wrong.txt"

# Preserve the most decision-bearing raw preflight outputs beside this probe log.
cp "$SCRATCH/preflight-canonical.txt" lane-evidence/arman/cicn-extended-live-canonical-2026-12-18.txt 2>/dev/null || true
cp "$SCRATCH/preflight-legacy-valid.txt" lane-evidence/arman/cicn-extended-live-legacy-valid-2026-12-18.txt 2>/dev/null || true
cp "$SCRATCH/preflight-wrong-runtag.txt" lane-evidence/arman/cicn-extended-live-wrong-runtag-2026-12-18.txt 2>/dev/null || true
cp "$SCRATCH/preflight-wrong-pin.txt" lane-evidence/arman/cicn-extended-live-wrong-pin-2026-12-18.txt 2>/dev/null || true
cp "$SCRATCH/preflight-legacy-wrong.txt" lane-evidence/arman/cicn-extended-live-legacy-wrong-2026-12-18.txt 2>/dev/null || true

rm -rf "$COPYDIR"
echo "probe_finished=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
printf '%d/%d probes pass\n' "$PASS" "$((PASS+FAIL))"
echo "scratch_preserved_for_forensics=$SCRATCH"
[ "$FAIL" -eq 0 ]
