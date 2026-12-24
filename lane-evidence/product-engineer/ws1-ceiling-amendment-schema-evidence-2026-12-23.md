# WS1 — amendment to the verification-ceiling artifact: schema-level evidence, mock-harness value corrected downward — product-engineer — 2026-12-23

Accuracy correction to `ws1-offline-verification-ceiling-2026-12-23.md`. That artifact claimed
a terraform-test mock-provider harness "would exercise exactly the cross-attribute constraint
validations (listener-protocol-vs-LB-type species) that validate cannot." **Overstated —
corrected here with empirical schema evidence.**

## The measurement

Extracted the installed AWS provider's schema (`terraform providers schema -json`, provider
binary present in the validation harness's `.terraform`):

`aws_lb_listener.protocol` is a plain **optional+computed string with zero validation metadata**
— no enum, no pattern, nothing. Even the valid value *set* is unconstrained at schema level.
Further, the listener resource references its load balancer only by `load_balancer_arn` — the
schema has no access to `load_balancer_type` at all, so cross-attribute validation is
**structurally impossible in-provider** at any terraform operation depth: validate, plan,
mocked or real. The constraint exists only inside AWS's CreateListener API.

## Corrected value proposition for the mock-harness proposal

What mock-provider tests CANNOT do: catch unknown instances of the C1 constraint class — the
API-side constraint is invisible to every offline operation, period. What they CAN do:
pin intended configuration shape as automated regression tests at plan-depth (fail if a
listener's protocol drifts back to TCP), plus exercise graph-evaluation correctness beyond
validate's static checks. Honest marginal value over validate + static assertions: **modest** —
the static assertions already pin shape more cheaply; the mock harness adds regression
automation and evaluation-depth correctness, not constraint-class detection. The proposal
stands but weakened; adjudication should weigh it as regression infrastructure, not as the
constraint-gap closure I incorrectly implied.

## What this confirms positively

The original C1 analysis is now evidence-complete at schema depth: the defect species is
invisible to validate AND plan AND offline mocking — detectable only by (a) static
constraint-aware assertions like the ones in Wave-1 evidence, or (b) real AWS API contact
(owner-gated). The Wave-1 evidence methodology (assertions as ceiling) is not merely the
best available — it is provably the only offline methodology for this defect class.
