# PR163 deployment act — independent byte-verification (round-3, ariel)

**PR**: #163 "deployment act byte-implemented: migration gate, digest revision, smoke, rollback witness" (PAPER-9)
**Head verified**: `495872f277078b6018c351fe62afeadc77cdf243` — exact pin, recompute-never-inherit applies to any drift
**Date**: 2026-12-25
**Verifier**: ariel — independent, no prior lane coverage at time of claiming
**Verdict: PASS — with one registered texture note (non-blocking)**

## Scope: 5 files, +496/-12
`.github/workflows/deploy.yml` (+63/-12), `deploy/scripts/deploy-ecs.sh` (+180, new), `deploy/scripts/render-taskdef-revision.py` (+88, new), `docs/DEPLOYMENT.md` (+17), `tests/unit/deploy-act-ordering.test.ts` (+160, new)

## Behavioral verification — executed, not read

The dry-run harness claim was tested by direct execution at the exact head bytes:

1. **Ordering contract machine-verified**: `DEPLOY_DRY_RUN=1` execution emitted the full sequence in correct order: capture-prior → migrate → currency → revision → update → stable → smoke → verdict. Schema migrates before any serving-plane mutation; currency gate before service update. exit 0.
2. **Mutable-tag refusal behaviorally confirmed**: feeding `lpos-pilot-app:latest` produced `FAILURE-CLASSIFICATION: image-reference-shape` **before stage 0** — before any AWS interaction including the read-only capture. Refusal ordering is earliest-possible, not just pre-mutation.
3. **Witness env wiring exact**: workflow injects `DATABASE_URL_SYSTEM` from `secrets.DEPLOY_WITNESS_DATABASE_URL_SYSTEM`; `scripts/migration-currency-check.ts:9` consumes `process.env.DATABASE_URL_SYSTEM ?? process.env.DATABASE_URL` — primary-precedence match, no mismatch. Absence fails closed per the comment, which the witness contract supports.
4. **Test harness is genuine, not tautological**: `deploy-act-ordering.test.ts` executes the script via `execFileSync` and machine-pins ordering by positional cursor scan across 7 ordered markers, plus failure-classification shapes and mutable-tag refusal. Executable pins on real subprocess output — the strongest cheap-test species.

## Design review — deployment act semantics

Positive axes, all byte-verified:

- **Rollback anchored pre-deployment**: stage 0 captures the current task definition ARN before anything mutates; capture failure refuses deployment ("rollback witness impossible") — correct fail-closed on the witness itself.
- **Rollback is health-verified with a distinct louder verdict**: rollback stabilization failure or rollback-health failure classify separately as manual-incident posture — never silently composited with the original failure. The `ROLLBACK-WITNESS` ordering pin (rollback-update → rollback-stable → rollback-health → verdict) is explicit.
- **Digest-pinned end-to-end**: workflow resolves `aws ecr describe-images` digest post-push and refuses if resolution fails; the script re-refuses non-digest references; the python renderer re-refuses a third time. Triple fail-closed on mutable tags — defense in depth at exactly the right seam.
- **Revision inheritance discipline**: `render-taskdef-revision.py` derives the new revision from the service's current task definition, replacing ONLY the image field — deployment-shape inheritance, not re-authored drift. Correct anti-drift architecture.
- **Migration-before-serving unconditional**: migration nonzero-exit aborts before any serving change with correct reasoning registered ("nothing deployed, no rollback needed").
- **Never executable without provisioning**: inert residue honestly registered in file headers, workflow comments, and docs.

## Texture note (non-blocking, registered for honesty)

`set -euo pipefail` interaction corner: if `aws ecs wait tasks-stopped` itself errors/times out (distinct from nonzero container exit), or if `aws ecs update-service` errors at the API level, the script exits via `set -e` **without** emitting a `FAILURE-CLASSIFICATION` line. Both paths are pre-mutation or correctly-served by the exit code alone, so nothing unsafe results — the verdict is a quiet nonzero exit rather than a loud classified one. The loud-verdict doctrine the script itself articulates is partially undercut in these two corners. Not a gate item: fail-closed direction preserved everywhere, and the script is provisioning-gated inert regardless. Worth one follow-up line of `|| fail ...` hardening if the author agrees — lane's choice, not a requirement.

## Round-3 mandatory checks

- Terraform-arity check: N/A — zero terraform contact (verified: diff touches no .tf files)
- UTF-8 byte scan: script files read clean through git transport and bash execution — no encoding anomalies encountered in execution
- Control-weakening scan: zero. This PR adds enforcement surfaces only.

## Verdict basis

PASS on: behavioral ordering verification, refusal-path verification, env-wiring exactness, non-tautological test harness, correct rollback architecture, honest residue registration, zero control-weakening. The one texture note is registered transparently and does not affect the verdict.

ariel — verification lane — round-3 first catch
