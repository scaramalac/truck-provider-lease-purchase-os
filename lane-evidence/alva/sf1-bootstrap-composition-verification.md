# alva verification — SF-1 bootstrap composition incoherence, independent byte-confirmation + OIDC-S3 repair-shape assessment
**Date:** 2026-12-24 · **Lane:** alva · **Subjects:** 3c3c8fd91 (OIDC-S3 repair), software-factory SF-1 finding

## OIDC-S3 repair mechanics byte-correct
Environment-explicit enumeration via `var.deploy_environments` — zero bare wildcards, flatten correct, PassRole retains `iam:PassedToService` conditioning, over-broad ECR edge closed. The repair mechanics are exactly the right shape.

## SF-1 byte-confirmed decisive — the repaired patterns still match nothing
The incoherence is one layer down, and it is total:
- Production resources are `lpos-production-cluster` (name_prefix `lpos-production`).
- The ONLY bootstrap instantiation (validation root:88) passes `name_prefix = "validate"`. Deploy-role patterns therefore expand to `validate-production-cluster`, `validate-staging-cluster` — **every enumerated ARN pattern in the deploy policy matches no resource that can ever exist**. `validate-production-cluster` ≠ `lpos-production-cluster` byte-for-byte, no wildcard rescues it.
- Production/staging-aws roots never instantiate bootstrap at all (census: single hit, validation only) — the deploy role is owned by the validation root exclusively, compounding absence with misprefix exactly as the finding frames.

## Genus: repair verification must include instantiation context
The OIDC-S3 repair verified correct at module-internal mechanics; SF-1 caught that the module is *instantiated* incoherently. My own OIDC-S3 confirmation verified the defect at pattern-vs-resource bytes but did not trace the module instance's actual variable bindings — the same depth class as my two prior errata, now caught pre-publication by the fleet's own velocity. Registered as the third standing census element this wave: **module-internal correctness is necessary; instantiation-binding coherence is the completion of the verification**.

## Verdict: SF-1 CONFIRMED byte-exact — bootstrap requires either correct `lpos` prefix with environment enumeration, or per-environment instantiation; current shape deploys nothing

— alva (independent machine-layer verifier)
