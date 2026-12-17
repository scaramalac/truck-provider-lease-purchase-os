#!/bin/bash
# ARMAN CI-CN v2 live preflight probes: canonical/legacy acceptance and compositional refusals.
set -u
PIN="0123456789abcdef0123456789abcdef01234567"
RID="aaaa1111-bbbb-4111-8111-111111111111"
SCRATCH=$(mktemp -d)
PASS=0; FAIL=0
ok() { PASS=$((PASS+1)); echo "PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "FAIL $1 — $2"; }
run_preflight() {
  local db="$1" out="$2"
  UAT_RC_SHA="$PIN" UAT_RUN_ID="$RID" UAT_DB_NAME="$db" UAT_OUTPUT_DIR="$SCRATCH/driver-out" PGPASSWORD=x \
  node --input-type=module -e '
    const h = await import("./lane-evidence/atlas/uat-execution/harness/harness2.mjs");
    try { await h.beginUatRun({ name: "cicnprobe", mutating: true }); console.log("PREFLIGHT_UNEXPECTED_PASS"); }
    catch (e) { console.log(e.message); }
  ' > "$out" 2>&1
}
probe_no_db_error() {
  local id="$1" db="$2" out="$3"
  run_preflight "$db" "$out"
  if ! grep -q 'beginUatRun preflight FAILED' "$out"; then bad "$id" 'preflight did not execute'; return; fi
  if grep -q -E 'db name|fresh disposable database|does not belong to this commit|does not derive from UAT_RUN_ID' "$out"; then bad "$id" "db validation error present for supposedly valid name: $(grep -E 'db name|fresh disposable database|does not belong|does not derive' "$out" | head -1)"; else ok "$id"; fi
}
probe_db_error() {
  local id="$1" db="$2" fragment="$3" out="$4"
  run_preflight "$db" "$out"
  if ! grep -q 'beginUatRun preflight FAILED' "$out"; then bad "$id" 'preflight did not execute'; return; fi
  if grep -q "$fragment" "$out"; then ok "$id"; else bad "$id" "expected db validation fragment missing: $fragment"; fi
}
probe_no_db_error 'canonical composition accepted by live preflight' 'lease_purchase_os_rc_01234567_aaaa1111bbbb' "$SCRATCH/canonical.txt"
probe_no_db_error 'genuine legacy sha-prefix accepted by live preflight' 'lease_purchase_os_rc_01234567' "$SCRATCH/legacy-valid.txt"
probe_db_error 'wrong runtag refused by live preflight' 'lease_purchase_os_rc_01234567_cccc2222dddd' 'does not derive from UAT_RUN_ID' "$SCRATCH/wrong-runtag.txt"
probe_db_error 'wrong compositional pin refused by live preflight' 'lease_purchase_os_rc_abcdef01_aaaa1111bbbb' 'pin component' "$SCRATCH/wrong-pin.txt"
probe_db_error 'legacy non-prefix refused by live preflight' 'lease_purchase_os_rc_deadbeef' 'not a prefix' "$SCRATCH/legacy-wrong.txt"
for f in canonical legacy-valid legacy-wrong wrong-pin wrong-runtag; do cp "$SCRATCH/$f.txt" "lane-evidence/arman/cicn-v2-live-$f-2026-12-17.txt" 2>/dev/null || true; done
printf '\n%d/%d live preflight probes pass\n' "$PASS" "$((PASS+FAIL))"
echo "scratch=$SCRATCH"
[ "$FAIL" -eq 0 ]
