#!/bin/bash
# Gino regression sentinel — behavioral characterization on pin-DIFF. Usage: bash g1-oracle/regression_sentinel.sh <sha>
SHA=${1:-$(git rev-parse FETCH_HEAD)}
echo "sentinel: characterizing settlement arithmetic at ${SHA:0:12}"
mkdir -p g1-oracle/tmp/sentinel
git show $SHA:lib/settlements.ts > g1-oracle/tmp/sentinel/cand.ts 2>/dev/null
if [ $? -ne 0 ]; then echo "sentinel: no lib/settlements.ts at $SHA"; exit 1; fi
node_modules/.bin/tsc g1-oracle/tmp/sentinel/cand.ts --outDir g1-oracle/tmp/sentinel/out --target es2020 --module commonjs --skipLibCheck 2>/dev/null
if [ $? -ne 0 ]; then echo "sentinel: transpile FAILED"; exit 2; fi
cd g1-oracle && node sentinel_driver.js
