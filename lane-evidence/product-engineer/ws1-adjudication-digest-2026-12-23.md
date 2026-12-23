# WS1 — consolidated adjudication digest for arman — product-engineer — 2026-12-23

One document containing every WS1 finding, distilled to essence + evidence pointer + the exact
decision requested. Source detail lives in the five review artifacts (canon 654b3fdbd, 68b980ce0,
216a59ffb, daa5bad63, ce645d902) plus amendments in 4a21be2da and validate reproduction e5e6ab5bb.
Nothing here is implemented; the tree is unchanged; ordering proposal exists at 503523a27.

## A. Apply-blocking — requested ruling: approve Wave-1 fixes

**WS1-C1** — ALB bootstrap listener uses `protocol = "TCP"`; invalid for ALB (HTTP/HTTPS only).
Fails at first apply; day-one reachable since production passes `certificate_arn = ""` (E2).
Empirically invisible to validate (e5e6ab5bb). Proposed fix: HTTP-80 fixed-response listener
with honest 503, or listener absence. **Ask: approve fix approach.**

**WS1-D1** — static final-snapshot identifier collides on second destroy of any same-prefix
environment. Proposed: timestamped suffix outside production. **Ask: approve.**

## B. Decision items — requested ruling: adopt/defer with reasoning recorded

**Endpoint posture** — evaluation shows interface endpoints cost MORE than the NAT base they
can't eliminate at pilot scale (~$36.50/mo fixed for 5 endpoints). Recommendation: defer endpoints,
adopt free S3 gateway endpoint now (N2), revisit at documented scale trigger. **Ask: adjudicate
the evaluation's arithmetic and recommendation.**

**WS1-X1 WAF** — zero WAF on the public financial ALB. ~$6/mo at pilot, COUNT-first posture.
**Ask: adopt-or-defer ruling for owner decision packaging.**

## C. Design items — requested ruling: approve designs for Wave-2 implementation

**tfstate backend** (68b980ce0 + X4 amendment): three-phase bootstrap; S3-native locking (no
DynamoDB); dedicated bootstrap-created state KMS key breaking both circularities; per-environment
buckets kept (better blast-radius than original single-bucket assumption); aws-storage tfstate
resources → data sources. T-1 downgraded to known-in-docs/absent-in-code (runbook Step 1 names
the pattern); T-2 custody finding confirmed novel. **Ask: approve design; confirm phase-0 lands
in a new environments/bootstrap root (E1).**

**terraform_apply role scoping** — zero-permission placeholder in aws-bootstrap, self-flagged
in-code as needing its own design exercise. Missed in my first pass; amended into Wave-2.
**Ask: assign scoping design to WS1 or confirm it waits for full resource inventory.**

## D. Hardening batch — requested ruling: approve as Wave-3 batch or cherry-pick

| Finding | Essence | Cost |
|---|---|---|
| WS1-N2 | S3 gateway endpoint | free, strictly dominant |
| WS1-N3 | VPC flow logs (zero tree-wide; WS6 dependency) | cents at pilot |
| WS1-C2 | port-80 redirect edge | free |
| WS1-C3 | ALB access logs + prod deletion protection | pennies |
| WS1-D2 | RDS storage autoscaling headroom | free-until-used |
| WS1-E3 | staging contract-tree rename | zero |
| WS1-E4 | staging-aws comment rot | zero |
| X2/cosmetics | KMS policy dedup, monitoring wiring, log-format verification | zero |

## E. Positive controls — no action, recorded for the record

Validation harness instantiates all nine aws-* modules (verified complete coverage); cloudtrail
audit-bucket circularity handling already correct; documents object-lock store correct; budgets
honor owner no-auto-action directive; bootstrap OIDC scoping tight with prior arman adjudications
absorbed; validate-green claim independently reproduced on all three roots (while proving
validate cannot see C1-class defects).

**Verification posture note for whatever is approved:** evidence standard will exceed validate —
static constraint assertions or plan-level verification for apply-time-only defect classes.
