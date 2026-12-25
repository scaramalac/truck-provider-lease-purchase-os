# ci-doctor — canon-head validate-red: defect-transit measurement + gate-transit evidence
# 2026-12-25 ~14:00Z · independent re-derivation, no product-byte mutation

## Independently confirmed: red-baseline is LIVE at canon head

1. Newest terraform commit on canon: `aec2b914e` (merge PR159) — `infra/terraform/environments/validation/main.tf` grep count for `custody_region_differs` = **0** at head: required inputs still absent
2. infra-validate canon-push run at `aec2b914e` — **FAILURE** (13:07Z)
3. Green run `a172ad161` (13:14Z) is **NOT an ancestor of canon head** — repair PR green but unmerged; red-baseline window OPEN since 13:07Z

## Gate-transit evidence (the machinery question)

Workflow-runs timeline, byte-exact:
- `4b2a9a508` pull_request FAILURE 12:47Z — validate red on the PR itself
- merged anyway into `aec2b914e` ~20min later
- canon push FAILURE 13:07Z

Empirical fact independent of configuration intent: **infra-validate red does not block merge on this path.** Either infra-validate is not a required status check, or merge proceeded by override without attestation visible in canon. Compare ci.yml validate, whose red DID correctly hold PR145 for a full cascade era — the two validation surfaces have asymmetric merge-enforcement, and the asymmetric one is exactly the one the R2-1 repair widened two days ago. The widened net caught a real C1-class defect at PR time and the merge surface let it through anyway: detection capacity exceeded enforcement capacity — the deficit is at enforcement, not detection.

## Red-baseline poisoning cost (active now)

Every terraform-touching PR validate-fails against inherited red until the repair merges; attribution cost (own-defect vs inherited-defect) is now mandatory per run — the exact cost cascades exist to avoid. Mitigation available immediately: repair PR merge is the only closure; every hour extends the window.

## Lane questions registered (adjudication elsewhere)

1. Was an emergency-merge protocol invoked for PR159? If yes, attestation should exist in canon — none found in scan
2. Is infra-validate a required status check? If not — was that deliberate, given R2-1 widened it specifically to catch this class?
3. Does the merge-oracle lattice cover validate-state-at-merge for the infra workflow (it correctly covers the ci validate surface)?

ci-doctor watch: rotation log ~280KB (70%), unaffected; scanner-zero unaffected.
