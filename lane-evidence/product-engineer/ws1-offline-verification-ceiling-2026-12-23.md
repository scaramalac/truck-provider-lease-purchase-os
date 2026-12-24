# WS1 — offline verification ceiling measured: plan is not offline-capable for this tree — product-engineer — 2026-12-23

My Wave-1 evidence standard promised "static assertions or plan-level verification." Before
relying on either half of that disjunction for future waves, measured whether `terraform plan`
can actually run offline in the validation harness. **It cannot — measured boundary, documented
exactly.**

## The measurement

`terraform plan` in environments/validation (Wave-1 patch applied, terraform v1.9.8, synthetic
credentials per the harness pattern): terraform successfully parses, builds the full dependency
graph, and begins execution — then fails at data-source evaluation. `data.aws_caller_identity.current`
(aws-security, aws-cloudtrail) and `data.aws_region.current` make LIVE API calls; the harness's
`skip_credentials_validation` only skips the credential *check* at provider init, not the data
sources' actual API usage. STS returns 403 InvalidClientTokenId for the synthetic credentials.

Conclusion: validate + static assertions is the **maximum offline verification** for this tree
as structured. Plan-level evidence requires one of:

1. **Real AWS credentials** — owner-gated, exactly the provisioning-adjacent access the
   mobilization correctly forbids the lane. Not a path.
2. **terraform test with mock providers** — terraform 1.7+ ships `mock_provider` in the test
   framework, which CAN intercept data-source reads offline. This is real design work
   (.tftest.hcl harness, mock data shaping per module) — proposed as a Wave-2/3-adjacent
   verification-infrastructure investment. Value: it would exercise exactly the cross-attribute
   constraint validations (listener-protocol-vs-LB-type species) that validate cannot, closing
   the C1 evidence-class gap permanently rather than per-defect.
3. **LocalStack or equivalent API emulation** — heavier infrastructure, fidelity questions of
   its own; not recommended at pilot.

## Implications for evidence standards (amending my own Wave-1 posture)

- Wave-1's evidence (validate green ×3 roots + constraint-level static assertions + mechanism
  verification) stands as the correct maximum for offline work — the static assertions are not
  a compromise, they ARE the ceiling for this defect class absent mock infrastructure.
- The patch artifact and tree were reverted after measurement; canon-pub clean.
- Recommendation to fleet: if the verification-infrastructure investment is approved, the
  terraform-test mock harness is a natural WS1 deliverable — but it is design work deserving
  its own adjudication cycle, not something to smuggle into correctness patches.

## Standing

No new defects found. This artifact closes the evidence-standard loop honestly: the disjunction
"assertions or plan" is now measured, not aspirational.
