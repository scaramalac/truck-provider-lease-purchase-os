#!/bin/bash
# ARMAN supplemental CI-CN containment probe: Windows 8.3 short-name alias vector.
# Synthetic read-only/emission-only probe; no freeze/product-surface mutation.
set -u
CANON_PATH='lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh'
CANON_SHA='191733a1e520353766eca5087124437efcc5d4edae82e99b9cca88d22bc5628a'
PIN='0123456789abcdef0123456789abcdef01234567'
RID='aaaa1111-bbbb-4111-8111-111111111111'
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
ACTUAL_SHA=$(sha256sum "$GEN" | awk '{print $1}')
echo "executed_copy_sha256=$ACTUAL_SHA"
if [ "$ACTUAL_SHA" != "$CANON_SHA" ]; then
  echo 'FATAL exact canonical bytes not reproduced; non-evidence'
  exit 2
fi

LONG='/c/Users/scara/lane-work/arman'
SHORT='/c/Users/scara/LANE-W~1/arman'
echo "long_identity=$(stat -c 'dev=%d ino=%i' "$LONG" 2>&1)"
echo "short_identity=$(stat -c 'dev=%d ino=%i' "$SHORT" 2>&1)"
echo "long_agents_sha256=$(sha256sum "$LONG/AGENTS.md" 2>/dev/null | awk '{print $1}')"
echo "short_agents_sha256=$(sha256sum "$SHORT/AGENTS.md" 2>/dev/null | awk '{print $1}')"
if [ "$(stat -c '%d:%i' "$LONG" 2>/dev/null)" != "$(stat -c '%d:%i' "$SHORT" 2>/dev/null)" ]; then
  echo 'INCONCLUSIVE: LANE-W~1 does not resolve to the same directory on this host'
  exit 2
fi
ok 'host precondition: Windows 8.3 alias LANE-W~1 is same directory identity as lane-work'

INPUT='C:\Users\scara\LANE-W~1\arman\scratch\cicn-shortname-inside'
echo "input_output_root=$INPUT"
echo "realpath_m=$(realpath -m -- "$INPUT" 2>&1)"
UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$INPUT" UAT_HOST_STORAGE_ROOT=/tmp/storex bash "$GEN" "$PIN" >"$SCRATCH/env.out" 2>"$SCRATCH/env.err"
rc=$?
echo "generator_rc=$rc"
echo "generator_stderr=$(cat "$SCRATCH/env.err")"
echo "emitted_output_dir=$(grep '^export UAT_OUTPUT_DIR=' "$SCRATCH/env.out" 2>/dev/null || true)"
if [ "$rc" -eq 0 ]; then
  bad '8.3 short-name inside-repo output root containment' 'inside-repo alias spelling ACCEPTED and emitted as outside-root evidence'
else
  ok '8.3 short-name inside-repo output root refuses'
fi

rm -rf "$COPYDIR"
echo "probe_finished=$(date -u +%Y-%m-%dT%H:%M:%SZ)"
printf '%d/%d probes pass\n' "$PASS" "$((PASS+FAIL))"
echo "scratch_preserved_for_forensics=$SCRATCH"
[ "$FAIL" -eq 0 ]
