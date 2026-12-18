#!/bin/bash
# ARMAN supplemental CI-CN probe: does harness2 downstream containment catch the
# Windows 8.3 alias that gen-freeze-env.sh accepts? Read-only preflight activation only.
set -u
PIN='0123456789abcdef0123456789abcdef01234567'
RID='aaaa1111-bbbb-4111-8111-111111111111'
DB='lease_purchase_os_rc_01234567_aaaa1111bbbb'
LONG='C:\Users\scara\lane-work\arman\scratch\cicn-long-inside'
SHORT='C:\Users\scara\LANE-W~1\arman\scratch\cicn-shortname-inside'
SCRATCH=$(mktemp -d)
PASS=0; FAIL=0
ok() { PASS=$((PASS+1)); echo "PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "FAIL $1 — $2"; }

echo "probe_started=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "repo_head=$(git rev-parse HEAD)"
echo "harness2_worktree_sha256=$(sha256sum lane-evidence/atlas/uat-execution/harness/harness2.mjs | awk '{print $1}')"
echo "long_identity=$(stat -c 'dev=%d ino=%i' /c/Users/scara/lane-work/arman 2>&1)"
echo "short_identity=$(stat -c 'dev=%d ino=%i' /c/Users/scara/LANE-W~1/arman 2>&1)"

run_preflight() {
  local outroot="$1" outfile="$2"
  UAT_RC_SHA="$PIN" UAT_RUN_ID="$RID" UAT_DB_NAME="$DB" UAT_OUTPUT_DIR="$outroot" PGPASSWORD=x \
  node --input-type=module -e '
    const h = await import("./lane-evidence/atlas/uat-execution/harness/harness2.mjs");
    try { await h.beginUatRun({ name: "cicnprobe", mutating: true }); console.log("PREFLIGHT_UNEXPECTED_PASS"); }
    catch (e) { console.log(e.message); }
  ' >"$outfile" 2>&1
}

run_preflight "$LONG" "$SCRATCH/long.txt" & P1=$!
run_preflight "$SHORT" "$SCRATCH/short.txt" & P2=$!
wait "$P1"; wait "$P2"

echo '--- long-spelling control raw preflight ---'
cat "$SCRATCH/long.txt"
echo '--- short-alias raw preflight ---'
cat "$SCRATCH/short.txt"

if ! grep -q 'beginUatRun preflight FAILED' "$SCRATCH/long.txt"; then
  bad 'long-spelling control execution' 'preflight did not execute'
elif grep -q 'UAT_OUTPUT_DIR must be outside the repository' "$SCRATCH/long.txt"; then
  ok 'long-spelling inside-repo output root is rejected downstream by harness2'
else
  bad 'long-spelling control' 'expected outside-repository refusal missing'
fi

if ! grep -q 'beginUatRun preflight FAILED' "$SCRATCH/short.txt"; then
  bad 'short-alias downstream execution' 'preflight did not execute'
elif grep -q 'UAT_OUTPUT_DIR must be outside the repository' "$SCRATCH/short.txt"; then
  ok 'short-alias inside-repo output root is rejected downstream by harness2'
else
  bad 'short-alias downstream containment' 'harness2 emits NO outside-repository refusal for same-identity 8.3 alias path'
fi

cp "$SCRATCH/long.txt" lane-evidence/arman/cicn-shortname-harness2-long-control-2026-12-18.txt 2>/dev/null || true
cp "$SCRATCH/short.txt" lane-evidence/arman/cicn-shortname-harness2-short-alias-2026-12-18.txt 2>/dev/null || true
echo "probe_finished=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
printf '%d/%d probes pass\n' "$PASS" "$((PASS+FAIL))"
echo "scratch_preserved_for_forensics=$SCRATCH"
[ "$FAIL" -eq 0 ]
