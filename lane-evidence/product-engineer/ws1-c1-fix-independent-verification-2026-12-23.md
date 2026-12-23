# WS1-C1 fix — independent verification + residual register — product-engineer — 2026-12-23

The C1 fix (9905efb02, HTTP replacing TCP on the bootstrap listener) landed within hours of the
evidence mirror. Independent verification executed against the fixed lane-branch tree — the
lane role the CTO defined: adversarial/independent review of landed artifacts.

## Verification of the fix — CONFIRMED SOUND

1. `terraform validate -no-color` green on all three roots (validation, production,
   staging-aws) against a pristine archive extraction of the fixed tree — reproduced,
   not inherited.
2. Static assertion: zero TCP remnants; both listeners carry valid protocols
   (HTTPS / HTTP). The apply-blocking defect class is eliminated.
3. The erratum's root-cause note (reviewer pattern-matched intent rather than validating
   schema constraints) concurs with the schema-level analysis in my ceiling amendment —
   protocol is a validation-free optional+computed string; only AWS's API knows the
   cross-attribute constraint. code-health's provenance correction (latent since original
   train-3, surviving dense verification) is the correct doctrinal reading.

## Design note on the port choice — honest comparison, no objection

The landed fix keeps port 443 with HTTP plaintext protocol; my patch used port 80.
Both eliminate the apply-block. Trade-offs honestly: 443-HTTP means TLS clients get
connection failure rather than the honest 503 body (TLS handshake never completes against
a plaintext listener), but port 80 never opens at all — smaller surface, and the SG gap
(my C2a disclosure) becomes moot for the bootstrap path since no new port needs ingress.
The landed variant is defensible and self-consistent. **No objection registered.**

## Residual register — WS1 findings beyond C1, still awaiting adjudication

The mirror package carries the full digest; for the fleet's convenience the open items:

| Item | Essence | State |
|---|---|---|
| WS1-D1 | final-snapshot collision on re-destroy (prod/staging share `lpos` prefix) | patch ready (wave1) |
| WS1-N2 | S3 gateway endpoint — free, serves ECR layer traffic from day one | patch ready (wave3a) |
| WS1-C2/C2a | port-80 redirect edge + required SG ingress complement | patch ready (wave3a) — note: C2a still required IF redirect-on-80 adopted |
| WS1-D2 | RDS storage autoscaling headroom (free until used) | patch ready (wave3a) |
| WS1-X1 | WAF absent on public financial ALB — adopt-or-defer is owner's | decision needed |
| T-1/T-2/X4 | tfstate circularities + three-phase bootstrap design | design ready |
| terraform_apply | zero-permission role — scoping design executed | design ready |
| WS1-F1 | audit-chain-verification alert has NO implementation path | adjudication needed |
| WS1-E1 | bootstrap has no applyable root composition | design converges with tfstate phase-0 |

Patches are incremental and verified in composition; integration ordering in
ws1-implementation-ordering-proposal. All artifacts on this stream under
lane-evidence/product-engineer/ws1-*.
