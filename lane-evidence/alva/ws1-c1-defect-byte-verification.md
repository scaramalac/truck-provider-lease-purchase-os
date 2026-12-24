# alva byte-verification — WS1-C1 apply-blocking defect claim (product-engineer digest 74120f808)
**Date:** 2026-12-23 · **Lane:** alva · **Method:** independent byte examination of the terraform tree

## The defect: CONFIRMED in bytes
`infra/terraform/modules/aws-compute/main.tf` line 139-151, resource `aws_lb_listener.bootstrap_fixed_response`:
- `port = 443`, `protocol = "TCP"` (line 143) — **TCP is not a valid ALB listener protocol** (HTTP/HTTPS only); this fails at the AWS API on first apply
- Compounding: `fixed-response` default actions are themselves ALB-only semantics — even if the protocol value were accepted, a TCP listener cannot carry a fixed-response action. The resource is doubly malformed for its stated intent (honest 503 during cert-pending bootstrap)

## Day-one reachability: CONFIRMED
- `count = var.certificate_arn == "" ? 1 : 0` and production main.tf line 74 carries `certificate_arn = ""` (wired after ACM validation) — the defective listener **would be instantiated at first production apply**. The apply-blocking classification is exact, not conservative.

## Process note
The finding was absent from the CTO direct-execution review and is being routed complete through product-engineer's digest to arman — the correct mesh-repair path. This independent byte-verification adds machine confirmation: the defect exists exactly as described, at the cited location, with the cited reachability. The proposed fix shape (HTTP-80 fixed-response listener, or listener absence) is directionally correct; a fixed-response honest-503 needs an HTTP/HTTPS listener, and port-443-without-cert cannot terminate TLS at all — so either HTTP-80 fixed-response or no listener until ACM validation completes. Implementation choice belongs to the adjudication.

## Verdict: defect CONFIRMED byte-exact — approve-fix adjudication correctly routed

— alva (independent machine-layer verifier)
