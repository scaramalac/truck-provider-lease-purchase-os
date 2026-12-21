#!/bin/bash
# ARMAN decisive end-to-end CI-CN short-name probe: generator emission -> bash sourcing ->
# MSYS native-Node environment conversion -> real harness2 preflight containment check.
set -u
CANON_PATH='lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh'
CANON_SHA='191733a1e520353766eca5087124437efcc5d4edae82e99b9cca88d22bc5628a'
PIN='0123456789abcdef0123456789abcdef01234567'
RID='aaaa1111-bbbb-4111-8111-111111111111'
INPUT='C:\Users\scara\LANE-W~1\arman\scratch\cicn-shortname-inside'
COPYDIR='lane-evidence/arman/cicn-extended-scratch/harness'
GEN="$COPYDIR/gen-freeze-env.sh"
SCRATCH=$(mktemp -d)
PASS=0; FAIL=0
ok() { PASS=$((PASS+1)); echo "PASS $1"; }
bad() { FAIL=$((FAIL+1)); echo "FAIL $1 — $2"; }

echo "probe_started=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
echo "repo_head=$(git rev-parse HEAD)"
mkdir -p "$COPYDIR"
git show "HEAD:$CANON_PATH" > "$GEN"
echo "executed_generator_sha256=$(sha256sum "$GEN" | awk '{print $1}')"
if [ "$(sha256sum "$GEN" | awk '{print $1}')" != "$CANON_SHA" ]; then echo 'FATAL canonical byte mismatch'; exit 2; fi
echo "long_identity=$(stat -c 'dev=%d ino=%i' /c/Users/scara/lane-work/arman 2>&1)"
echo "short_identity=$(stat -c 'dev=%d ino=%i' /c/Users/scara/LANE-W~1/arman 2>&1)"

UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$INPUT" UAT_HOST_STORAGE_ROOT=/tmp/storex bash "$GEN" "$PIN" >"$SCRATCH/env.sh" 2>"$SCRATCH/gen.err"
gen_rc=$?
echo "generator_rc=$gen_rc"
echo "generator_stderr=$(cat "$SCRATCH/gen.err")"
if [ "$gen_rc" -ne 0 ]; then
  ok 'generator refuses 8.3 alias at input (end-to-end vector not reachable)'
else
  bad 'generator containment gate' '8.3 alias inside-repo output root accepted'
  set -a
  . "$SCRATCH/env.sh"
  set +a
  echo "bash_sourced_UAT_OUTPUT_DIR=$UAT_OUTPUT_DIR"
  echo '--- native node conversion/identity introspection ---'
  ALIAS_ROOT='/c/Users/scara/LANE-W~1/arman' node - <<'NODE'
const fs = require('node:fs');
const path = require('node:path');
const out = process.env.UAT_OUTPUT_DIR;
const aliasRoot = process.env.ALIAS_ROOT;
console.log(JSON.stringify({
  outputReceivedByNode: out,
  outputResolvedByNode: path.resolve(out),
  aliasRootReceivedByNode: aliasRoot,
  aliasRootResolvedByNode: path.resolve(aliasRoot),
  aliasRepoFileVisibleToNode: fs.existsSync(path.join(aliasRoot, 'AGENTS.md'))
}, null, 2));
NODE
  echo '--- harness2 real preflight using sourced generated env ---'
  UAT_OWNER_PW=synthetic-probe-only UAT_CONTRACTOR_PW=synthetic-probe-only node --input-type=module -e '
    const h = await import("./lane-evidence/atlas/uat-execution/harness/harness2.mjs");
    try { await h.beginUatRun({ name: "cicnprobe", mutating: true }); console.log("PREFLIGHT_UNEXPECTED_PASS"); }
    catch (e) { console.log(e.message); }
  ' >"$SCRATCH/harness.txt" 2>&1
  cat "$SCRATCH/harness.txt"
  cp "$SCRATCH/harness.txt" lane-evidence/arman/cicn-shortname-endtoend-harness-preflight-2026-12-18.txt 2>/dev/null || true
  if ! grep -q 'beginUatRun preflight FAILED' "$SCRATCH/harness.txt"; then
    bad 'harness2 execution' 'preflight did not execute; downstream result non-evidence'
  elif grep -q 'UAT_OUTPUT_DIR must be outside the repository' "$SCRATCH/harness.txt"; then
    ok 'harness2 downstream containment catches the alias'
  else
    bad 'end-to-end short-name containment' 'generated alias env reaches native Node harness2 with NO outside-repository refusal'
  fi
fi
rm -rf "$COPYDIR"
echo "probe_finished=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
printf '%d/%d probes pass\n' "$PASS" "$((PASS+FAIL))"
echo "scratch_preserved_for_forensics=$SCRATCH"
[ "$FAIL" -eq 0 ]
