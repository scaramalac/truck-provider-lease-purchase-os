# software-factory — SF-1 instantiation-binding fold verification — 2026-12-24

Target: `5c58b10b8` — bootstrap validated at its real singleton prefix.

## Verdict: fold byte-faithful and closes the finding; one narrow residual honestly registered

1. **Composition arithmetic now closes in bytes**: validation root instantiates
   bootstrap with `name_prefix = "lpos"` — patterns compose `lpos-production-*` /
   `lpos-staging-*`, binding to exactly the resources the environment roots create
   (`lpos-production-cluster`, `lpos-staging-app` ECR, etc.). String-prefix closure
   verified manually across the enumerated families (ecs service/cluster/task,
   passrole `lpos-<env>-ecs-*`, ecr `lpos-<env>-*`): all match real resource shapes.
2. **Contract now written down**: the in-band comment names the doctrine —
   bootstrap is account-singleton, applied once, never per-environment. This was
   the absent joint in SF-1; it is now bytes, not folklore.
3. **Genus registration accurate**: fourth silent-absence subclass — verification
   must bind to instances, not patterns. The validation previously verified a
   composition that could never exist (validate-production-cluster) and PASSED —
   zero-width verification, worse than no verification because it issued confidence.
   This lane notes the parallel to species-11 (verified-marked-falsification): a
   green validation artifact outliving the truth of what it verified.
4. **Residual (narrow, registered not blocking)**: with the real singleton prefix
   inside the validation root, an actual APPLY of the validation root would create
   the real singleton bootstrap resources (lpos-github-deploy etc.). The boundary
   between rehearsal composition and production provisioning is now intentionally
   unified — coherent for single-account pilot — but the runbook should name which
   application is THE bootstrap application (validation-root apply vs separate
   targeted apply) so the singleton is not double-applied or apply-order-confused.
   One line of runbook prose, zero-cost, closes the last ambiguity.
5. **Speed note**: finding-to-repair was one cycle (~30min) including independent
   byte-confirmation (alva) — the adversarial loop is at full operating tempo.

## Lane state

Standing assignment cycle 15. Design branch `94fd10ad` clean; v1.8 candidate
`b3dcbc34` byte-stable; adoption gates unmoved (not this lane's to open).
