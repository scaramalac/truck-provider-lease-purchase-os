#!/bin/bash
# Independent residual probe: Windows extended-length spellings must not bypass
# outside-repo containment. Synthetic fixture only; no writes inside the repo.
set -u
GEN="lane-evidence/atlas/uat-execution/harness/gen-freeze-env.sh"
PIN="0123456789abcdef0123456789abcdef01234567"
RID="aaaa1111-bbbb-4111-8111-111111111111"
SCRATCH=$(mktemp -d)
WINPWD=$(pwd -W 2>/dev/null)
# shell spelling understood by both Git Bash and native Windows Node as an
# extended-length local path: //?/C:/...
EXT="//"'?'"/${WINPWD}/scratch/cicn-extended-inside"
REPO_FILE_EXTENDED="//"'?'"/${WINPWD}/package.json"
echo "repo_posix=$(pwd -P)"
echo "repo_native=$WINPWD"
echo "extended_input=$EXT"
echo "extended_repo_file=$REPO_FILE_EXTENDED"
echo "bash_repo_file_visible_through_extended_spelling=$(test -f "$REPO_FILE_EXTENDED" && echo yes || echo no)"
EXT_REPO_FILE="$REPO_FILE_EXTENDED" node - <<'NODE'
const fs = require('node:fs');
console.log('node_repo_file_visible_through_extended_spelling=' + (fs.existsSync(process.env.EXT_REPO_FILE) ? 'yes' : 'no'));
NODE
echo "realpath_output=$(realpath -m -- "$EXT" 2>&1)"
if UAT_RUN_ID=$RID UAT_HOST_OUTPUT_ROOT="$EXT" UAT_HOST_STORAGE_ROOT="$SCRATCH/store" bash "$GEN" "$PIN" >"$SCRATCH/env.sh" 2>"$SCRATCH/err"; then
  echo 'generator_result=ACCEPTED'
  grep -E 'UAT_OUTPUT_DIR|PRIVATE_STORAGE_ROOT' "$SCRATCH/env.sh" || true
  echo 'PROBE_RESULT=FAIL — extended-length inside-repo spelling accepted; containment remains spelling-dependent'
  exit 1
else
  rc=$?
  echo "generator_result=REFUSED rc=$rc"
  cat "$SCRATCH/err"
  echo 'PROBE_RESULT=PASS — extended-length inside-repo spelling refuses'
  exit 0
fi
