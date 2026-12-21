#!/usr/bin/env bash
set -euo pipefail

environment="${1:-staging}"
if [[ "$environment" != "staging" ]]; then
  echo "usage: $0 [staging] — this smoke wrapper intentionally supports only synthetic staging" >&2
  exit 64
fi

bash deploy/scripts/validate-environment.sh "$environment" controlled-operations

if [[ -z "${SEED_OWNER_PASSWORD:-}" ]]; then
  echo "refusing staging smoke: SEED_OWNER_PASSWORD is required for synthetic seed creation" >&2
  exit 1
fi

echo "running migrations twice for repeatability"
npm run db:migrate
npm run db:migrate

echo "applying least-privilege runtime database grants"
bash deploy/scripts/grant-runtime-access.sh
bash deploy/scripts/check-runtime-role-topology.sh
for variable in DATABASE_URL DATABASE_URL_MANAGEMENT DATABASE_URL_CONTRACTOR DATABASE_URL_SYSTEM; do
  url="${!variable:-}"
  if [[ -n "$url" ]]; then
    DATABASE_URL="$url" bash deploy/scripts/check-runtime-privileges.sh
  fi
done

echo "seeding synthetic fixtures only"
npm run db:seed

echo "running lightweight validation"
npm run scan:secrets
npm run validate:legal
npm run verify:audit-chain

echo "building production request server for staging-like environment attestation"
npm run build
npm run test:request-server-env
npm run attest:request-server-env

if [[ "${RUN_FULL_VALIDATE:-0}" == "1" ]]; then
  echo "RUN_FULL_VALIDATE=1: running lint, typecheck, and unit tests after the attestation build"
  npm run lint
  npm run typecheck
  npm run test
else
  echo "skipping full validation; set RUN_FULL_VALIDATE=1 to run lint, typecheck, and unit tests after the attestation build"
fi

echo "staging smoke completed for synthetic fixtures only; request-server environment attestation was written locally; no production activation or external write-back was performed"
