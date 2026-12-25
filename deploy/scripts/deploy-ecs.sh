#!/usr/bin/env bash
# deploy-ecs.sh — the deployment act, byte-implemented (PAPER-9 closure).
#
# Ordering contract (fail-closed at every transition):
#   1. migration task witness — run the migration task, wait, require exit 0.
#      Schema migrates BEFORE any serving task of the new artifact exists.
#   2. migration-currency verification — the artifact embedded manifest must
#      match the database exactly after migration (PR157 witness, exact-match
#      semantics). Noncurrency means the migration composition is wrong;
#      deploying serving tasks against it would corrupt evidence shape.
#   3. task-definition revision — register with the exact immutable image
#      reference (digest-pinned, never a mutable tag).
#   4. service update + stabilization wait.
#   5. executable smoke assertions — /api/health 200 through the ingress path,
#      retry-bounded, never a tautology.
#   6. failure classification + rollback — stabilization or smoke failure
#      triggers rollback to the pre-deployment task definition revision, with
#      health verification of the rollback itself. Rollback failure is a
#      distinct, louder verdict — never silently composited.
#
# DRY RUN: DEPLOY_DRY_RUN=1 prints the exact AWS API call sequence and verdict
# transitions without executing anything. The dry-run bytes ARE the locally
# validatable harness — the ordering is inspectable end-to-end.
#
# Never executable without provisioning: the AWS calls require the deploy role,
# the cluster, the repositories. That residue is registered, not pretended.

set -euo pipefail

ENVIRONMENT="${1:?usage: deploy-ecs.sh <environment> <image-reference> <cluster> <app-service> <migration-taskdef> <alb-base-url>}"
IMAGE_REFERENCE="${2:?image reference required (digest-pinned)}"
CLUSTER="${3:?cluster name required}"
APP_SERVICE="${4:?app service name required}"
MIGRATION_TASKDEF="${5:?migration task definition family required}"
ALB_BASE_URL="${6:?alb base url required for smoke}"

DRY_RUN="${DEPLOY_DRY_RUN:-0}"
SMOKE_ATTEMPTS="${SMOKE_ATTEMPTS:-30}"
SMOKE_INTERVAL_SECONDS="${SMOKE_INTERVAL_SECONDS:-10}"

log() { echo "[deploy-ecs] $*"; }

fail() {
  local classification="$1"; shift
  log "FAILURE-CLASSIFICATION: $classification — $*"
  exit 1
}

log "deployment act start: environment=$ENVIRONMENT image=$IMAGE_REFERENCE"
if [ "$DRY_RUN" = "1" ]; then log "DRY-RUN MODE — no AWS API calls will execute"; fi

# mutable tag rejection — the promotion doctrine is digest-pinned immutable
# references only; a tag-shaped reference here means the workflow wiring drifted
case "$IMAGE_REFERENCE" in
  *@sha256:*) ;;
  *) fail "image-reference-shape" "image reference is not digest-pinned (expect repo@sha256:...) — mutable-tag deployment refused" ;;
esac

# --- stage 0: capture pre-deployment state for rollback witness ---------------
log "stage 0: capturing pre-deployment task definition for rollback witness"
if [ "$DRY_RUN" = "1" ]; then
  echo "[dry-run] aws ecs describe-services --cluster $CLUSTER --services $APP_SERVICE (capture current taskDefinition)"
  PREVIOUS_TASKDEF_ARN="dry-run-prior-taskdef-arn"
else
  PREVIOUS_TASKDEF_ARN=$(aws ecs describe-services --cluster "$CLUSTER" --services "$APP_SERVICE"     --query 'services[0].taskDefinition' --output text)
fi
if [ -z "$PREVIOUS_TASKDEF_ARN" ]; then
  fail "pre-deployment-capture" "could not read current task definition — rollback witness impossible, refusing to deploy"
fi
log "rollback witness anchor: $PREVIOUS_TASKDEF_ARN"

# --- stage 1: migration task witness ------------------------------------------
log "stage 1: migration task — schema before serving, always"
if [ "$DRY_RUN" = "1" ]; then
  echo "[dry-run] aws ecs run-task --cluster $CLUSTER --task-definition $MIGRATION_TASKDEF --launch-type FARGATE"
  echo "[dry-run] aws ecs wait tasks-stopped (migration one-shot)"
  echo "[dry-run] assert migration container exit code 0 — nonzero aborts BEFORE any serving change"
else
  TASK_ARN=$(aws ecs run-task --cluster "$CLUSTER" --task-definition "$MIGRATION_TASKDEF" --launch-type FARGATE     --query 'tasks[0].taskArn' --output text)
  if [ -z "$TASK_ARN" ]; then fail "migration-launch" "run-task returned no task arn"; fi
  aws ecs wait tasks-stopped --cluster "$CLUSTER" --tasks "$TASK_ARN"
  MIGRATION_EXIT=$(aws ecs describe-tasks --cluster "$CLUSTER" --tasks "$TASK_ARN"     --query 'tasks[0].containers[0].exitCode' --output text)
  if [ "$MIGRATION_EXIT" != "0" ]; then
    fail "migration-nonzero-exit" "migration task exited $MIGRATION_EXIT — schema composition unknown; serving plane unchanged (no rollback needed: nothing deployed)"
  fi
fi
log "migration task witness: exit 0 — schema migrated before serving"

# --- stage 2: migration-currency verification ---------------------------------
log "stage 2: migration-currency witness — database must exactly match artifact manifest"
if [ "$DRY_RUN" = "1" ]; then
  echo "[dry-run] npm run witness:migration-currency (exact-match, PR157) — nonzero aborts BEFORE service update"
else
  if ! npm run witness:migration-currency; then
    fail "migration-noncurrency" "database does not exactly match artifact-embedded migration chain — forward-only doctrine refuses to serve; serving plane unchanged"
  fi
fi
log "migration-currency witness: CURRENT"

# --- stage 3: task definition revision ----------------------------------------
log "stage 3: registering task definition revision with immutable image reference"
if [ "$DRY_RUN" = "1" ]; then
  echo "[dry-run] derive new revision from current task definition with image=$IMAGE_REFERENCE"
  echo "[dry-run] aws ecs register-task-definition — exact digest-pinned image, no mutable tags"
  NEW_TASKDEF_ARN="dry-run-new-taskdef-arn"
else
  NEW_TASKDEF_ARN=$(python3 deploy/scripts/render-taskdef-revision.py "$CLUSTER" "$APP_SERVICE" "$IMAGE_REFERENCE")
  if [ -z "$NEW_TASKDEF_ARN" ]; then fail "revision-registration" "task definition revision registration returned empty arn"; fi
fi
log "new revision: $NEW_TASKDEF_ARN"

# --- stage 4: service update + stabilization ----------------------------------
log "stage 4: service update + stabilization wait"
if [ "$DRY_RUN" = "1" ]; then
  echo "[dry-run] aws ecs update-service --cluster $CLUSTER --service $APP_SERVICE --task-definition $NEW_TASKDEF_ARN"
  echo "[dry-run] aws ecs wait services-stable — bounded; failure classifies to rollback"
  STABLE=0
else
  aws ecs update-service --cluster "$CLUSTER" --service "$APP_SERVICE" --task-definition "$NEW_TASKDEF_ARN" >/dev/null
  if aws ecs wait services-stable --cluster "$CLUSTER" --services "$APP_SERVICE"; then STABLE=0; else STABLE=1; fi
fi

smoke_verify() {
  if [ "$DRY_RUN" = "1" ]; then
    echo "[dry-run] smoke: curl $ALB_BASE_URL/api/health expect 200, up to $SMOKE_ATTEMPTS attempts at ${SMOKE_INTERVAL_SECONDS}s"
    return 0
  fi
  local attempt=1
  while [ "$attempt" -le "$SMOKE_ATTEMPTS" ]; do
    local code
    code=$(curl -sf -o /dev/null -w '%{http_code}' "$ALB_BASE_URL/api/health" 2>/dev/null || echo "000")
    if [ "$code" = "200" ]; then
      log "smoke: /api/health 200 on attempt $attempt"
      return 0
    fi
    sleep "$SMOKE_INTERVAL_SECONDS"
    attempt=$((attempt + 1))
  done
  return 1
}

rollback() {
  local trigger="$1"
  log "ROLLBACK-TRIGGERED: $trigger — restoring $PREVIOUS_TASKDEF_ARN"
  if [ "$DRY_RUN" = "1" ]; then
    echo "[dry-run] aws ecs update-service --cluster $CLUSTER --service $APP_SERVICE --task-definition $PREVIOUS_TASKDEF_ARN (rollback)"
    echo "[dry-run] aws ecs wait services-stable (rollback)"
    echo "[dry-run] smoke /api/health against rollback revision — rollback not verdict-complete until healthy"
    echo "[dry-run] ROLLBACK-WITNESS ordering: rollback-update -> rollback-stable -> rollback-health -> verdict"
    return 0
  fi
  aws ecs update-service --cluster "$CLUSTER" --service "$APP_SERVICE" --task-definition "$PREVIOUS_TASKDEF_ARN" >/dev/null
  if ! aws ecs wait services-stable --cluster "$CLUSTER" --services "$APP_SERVICE"; then
    fail "rollback-stabilization-failure" "ROLLBACK ITSELF FAILED to stabilize — manual incident posture; both revisions unhealthy"
  fi
  if smoke_verify; then
    log "ROLLBACK-WITNESS: rollback revision healthy — verdict: deployment failed, rollback verified"
    return 0
  fi
  fail "rollback-health-failure" "rollback stabilized but health verification fails — manual incident posture"
}

# --- stage 5+6: smoke, failure classification, rollback ------------------------
if [ "$DRY_RUN" != "1" ] && [ "$STABLE" != "0" ]; then
  rollback "service-stabilization-failure"
  exit 1
fi

log "stage 5: executable smoke assertions through ingress"
if [ "$DRY_RUN" = "1" ]; then
  smoke_verify
  echo "[dry-run] failure-path rehearsal: stabilization or smoke failure -> rollback -> rollback health verification -> distinct verdict"
  echo "[dry-run] ROLLBACK-WITNESS ordering: rollback-update -> rollback-stable -> rollback-health -> verdict"
  echo "[dry-run] ordering complete: capture-prior -> migrate -> currency -> revision -> update -> stable -> smoke -> verdict"
elif ! smoke_verify; then
  rollback "smoke-verification-failure"
  exit 1
fi

log "deployment act complete: $ENVIRONMENT serving $IMAGE_REFERENCE — migration witness current, stabilization verified, smoke green"
