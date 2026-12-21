#!/bin/bash
# Independent consumer-semantics probe for ARMAN-CI-CN repair verification.
# The generated env is shell-consumed, but the actual UAT harness runtime is
# native Node on Windows. A path spelling is host-independent only if both
# consumers resolve it to the same location.
set -u
GEN="lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh"
PIN="0123456789abcdef0123456789abcdef01234567"
RID="aaaa1111-bbbb-4111-8111-111111111111"
BASE_POSIX=$(mktemp -d)
BASE_NATIVE=$(cygpath -m "$BASE_POSIX" 2>/dev/null)
printf 'marker\n' > "$BASE_POSIX/marker.txt"
if [ -z "$BASE_NATIVE" ]; then echo 'PROBE ERROR: cygpath unavailable'; exit 2; fi
UAT_RUN_ID="$RID" UAT_HOST_OUTPUT_ROOT="$BASE_NATIVE/out" UAT_HOST_STORAGE_ROOT="$BASE_NATIVE" bash "$GEN" "$PIN" > "$BASE_POSIX/env.sh" 2>"$BASE_POSIX/gen.err"
gen_rc=$?
echo "gen_rc=$gen_rc"
echo "base_posix=$BASE_POSIX"
echo "base_native_input=$BASE_NATIVE"
if [ "$gen_rc" -ne 0 ]; then cat "$BASE_POSIX/gen.err"; exit 1; fi
set -a
. "$BASE_POSIX/env.sh"
set +a
echo "emitted_private_storage_root=$PRIVATE_STORAGE_ROOT"
echo "emitted_output_dir=$UAT_OUTPUT_DIR"
if [ -f "$PRIVATE_STORAGE_ROOT/marker.txt" ]; then echo 'bash_emitted_marker_visible=yes'; else echo 'bash_emitted_marker_visible=no'; fi
PROBE_JSON=$(PRIVATE_STORAGE_ROOT="$PRIVATE_STORAGE_ROOT" BASE_NATIVE="$BASE_NATIVE" node - <<'NODE'
const path = require('node:path');
const fs = require('node:fs');
const emitted = process.env.PRIVATE_STORAGE_ROOT;
const nativeInput = process.env.BASE_NATIVE;
const resolved = path.resolve(emitted);
const nativeResolved = path.resolve(nativeInput);
console.log(JSON.stringify({
  platform: process.platform,
  emitted,
  nodeResolved: resolved,
  nativeInput,
  nativeResolved,
  sameNativeLocation: resolved.toLowerCase() === nativeResolved.toLowerCase(),
  nodeMarkerVisible: fs.existsSync(path.join(emitted, 'marker.txt')),
  nativeMarkerVisible: fs.existsSync(path.join(nativeInput, 'marker.txt')),
}, null, 2));
NODE
)
echo "$PROBE_JSON"
SAME=$(printf '%s' "$PROBE_JSON" | grep -o '"sameNativeLocation": true' || true)
VISIBLE=$(printf '%s' "$PROBE_JSON" | grep -o '"nodeMarkerVisible": true' || true)
if [ -n "$SAME" ] && [ -n "$VISIBLE" ]; then
  echo 'PASS consumer semantics — emitted storage path resolves to the operator-supplied native location in both bash and native Node'
  exit 0
else
  echo 'FAIL consumer semantics — posix-normalized emission is valid bash spelling but native Node resolves it under a synthetic C:\c\... tree, not the operator-supplied location'
  exit 1
fi
