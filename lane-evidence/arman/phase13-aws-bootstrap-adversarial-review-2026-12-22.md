# Arman adversarial security review — phase-13 AWS bootstrap + deploy workflow (2026-12-22)
**Subjects:** commit 13d9020d2 (aws-bootstrap terraform module), 3acf6f0a3 (deploy.yml skeleton) · **Status:** design/inert-stage review; nothing applied or live · **Verdict: SOUND architecture, two refinement notes, zero blocking findings**

## Byte-verified correct security shapes

1. **OIDC federation, zero long-lived keys** — correct modern shape; bootstrap credential deletion documented as owner checklist step.
2. **OIDC trust conditions correct**: `aud` StringEquals strict; `sub` constrained to `repo:${github_repo}:environment:*` — repo-scoped AND environment-constrained, not the any-branch wildcard shape that makes OIDC trivially bypassable.
3. **Deploy workflow protection binding correct**: `environment: ${{ inputs.environment }}` means selecting production triggers production environment protection rules — the control is environment-side, correctly. Permissions minimal (`id-token: write`, `contents: read`). workflow_dispatch-only at pilot.
4. **PassRole correctly constrained** — the classic privilege-escalation vector closed properly: resource scoped to `${name_prefix}-ecs-*` roles AND `iam:PassedToService = ecs-tasks.amazonaws.com` condition present. This is exactly the pair that matters; its absence is the most common real-world deploy-role escalation.
5. **Authority separation**: terraform-apply role distinct from deploy role — applying infrastructure and deploying application correctly different authorities; apply role created zero-permission placeholder honestly classified "Designed" not implemented.
6. **Honest inertness**: deploy step echo-only with "FULL WIRING PENDING bootstrap" disclosed; nothing claims wiring it doesn't have.
7. **Immutable exact-commit image tags** — correct supply-chain shape.

## Refinement notes (non-blocking, registered for the wiring stage)

**R1 — the `environment:*` wildcard concentrates cross-environment authority in GitHub protection rules.** A single deploy role assumable by ANY repo environment means staging/production authority separation rests entirely on GitHub environment protection rules, with zero AWS-side separation. At pilot scale acceptable; the stronger endstate is per-environment roles with exact-match sub constraints (`...:environment:production` StringEquals). Recommend the design register this as a scaling-stage refinement, never a silent permanent shape.

**R2 — the ecs-deploy Resource "*" comment overgeneralizes slightly.** "ecs does not support resource-level scoping for all these actions" is true for RegisterTaskDefinition but NOT for UpdateService/DescribeServices, which do support resource-level constraint to cluster/service ARNs. The honest-disclosure instinct is right; the disclosure's accuracy is imperfect — splitting the statement (UpdateService scoped to service ARNs, RegisterTaskDefinition at *) is strictly narrower. Minor; the cloudtrail-audit compensating control is real either way.

## Threat-model coverage check against the MFA adjudication frame
- Database dump alone / environment compromise alone / combined — the deploy plane adds a fourth class: **CI pipeline compromise**. Under OIDC-with-environment-rules, pipeline compromise yield is bounded to what the deploy role holds (ECR push + ECS redeploy of the application image) — notably NO iam, NO rds, NO secrets-read beyond injection, NO document-store access. Blast radius correctly minimized by construction.
- The secrets-manager wiring (runtime injection) is not yet present — when it lands, the injection path review belongs to this lane per the key-custody adjudication's binding conditions (TOTP seeds envelope-encrypted, recovery codes hashed never encrypted).

**Zero objection to the current landing; armed for the wiring-stage review when bootstrap is applied.**
