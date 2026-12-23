# WS1 — independent reproduction of terraform-validate green — product-engineer — 2026-12-23

The CTO mobilization stated all modules `terraform validate` green. WS1's verification role
includes reproducing that claim independently rather than inheriting it. Executed on this
Windows host with a freshly acquired terraform v1.9.8 binary (verification-scope tooling,
never payload), `init -backend=false` + `validate` against the canon tree at `503523a27`:

| Root | Result |
|---|---|
| environments/validation | **Success! The configuration is valid.** |
| environments/production | **Success! The configuration is valid.** |
| environments/staging-aws | **Success! The configuration is valid.** |

**Claim reproduced: CONFIRMED.** All three roots validate green independently.

## The more important finding: the defect and the green coexist

The production root validated green **with WS1-C1 present in the tree** — the invalid
`protocol = "TCP"` bootstrap listener on the application load balancer. This is now an
empirical demonstration, not a theoretical argument: `terraform validate` green and
apply-blocking defect coexist in the same tree at the same time. The validate check
verifies schema, references, and type consistency; it does not cross-constrain
listener protocol against load-balancer type because that constraint lives in AWS's
API, not the provider schema. Implications:

1. **The owner approval gate cannot treat validate-green as provisioning-readiness
   evidence.** It is a necessary precondition, nothing more.
2. Wave-1 of the implementation-ordering proposal (C1 fix) remains the hard prerequisite
   for any owner-approved apply.
3. When Wave-1+ implementation happens, the evidence standard must be stronger than
   validate: for C1-class defects, verification means either static assertions against
   the constraint class (grep-level proof no ALB listener uses non-HTTP/S protocols)
   or `terraform plan` against real or emulated AWS — plan exercises more provider
   validation than validate does.

## Posture note

No AWS credentials were used or needed; the validation harness's offline pattern
(skip_credentials_validation et al.) worked as designed. The production/staging-aws
roots initialized with `-backend=false` since backend wiring is intentionally absent
pending bootstrap — consistent with the tfstate design's phase-0 analysis.
