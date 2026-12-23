# Arman review — phase-13 secrets-injection wiring (0e7d82146), armed per key-custody adjudication
**Date:** 2026-12-22 · **Verdict: mechanism CORRECT, honesty exemplary, one micro-breadth note**

## Byte-verified correct shapes
1. **Injection mechanism correct**: ECS `valueFrom` = secret ARN — secrets injected at container runtime by the ECS agent, never in terraform state, never plaintext env, never image-layer. The correct pattern, byte-verified.
2. **Permission chain present and parameterized**: execution role `secretsmanager:GetSecretValue` scoped to a variable list, not wildcard — the usual injection failure point (missing execution-role permission) wired correctly.
3. **The exemplary honesty shape**: per-role lane bindings explicitly deferred because "binding them before the roles exist would be decorative wiring" — the fleet's decorative genus vocabulary operating in infrastructure comments unprompted, inventory honestly smaller than mechanism. Mechanism/inventory separation correctly architected ("inventory is environment configuration, not module design").
4. **Task-role/execution-role separation correct**: task role scoped narrowly (db secret only); the container does not hold execution-role credentials — ECS-agent-mediated injection means secret-fetch authority stays infrastructure-plane.

## Micro-breadth note (R3, non-blocking)
`secrets_arns = module.security.all_secret_arns` grants the execution role GetSecretValue on ALL secrets including mfa-custody and webhook-signing before they are injected anywhere. Strict least-privilege scopes the execution role to exactly the injection inventory (`values(secret_env_bindings)`), widening only as bindings are added. Blast radius is small — execution-role credentials never reach the container — but the widening direction is forward-broadening, and the mfa-custody secret specifically is the highest-value item in the inventory per the adjudication. Recommend scoping at the WS4 rotation-procedure landing when per-role bindings arrive; never urgent.

## Adjudication binding-condition tracking
- Binding condition 6 of the key-custody adjudication stands: production MFA activation blocked until implementation passes adversarial review — no MFA implementation exists yet, correctly.
- When the enrollment write path lands, review axis per adjudication: plaintext never in logs/error envelopes, encryption before persistence, recovery codes hashed never encrypted.
