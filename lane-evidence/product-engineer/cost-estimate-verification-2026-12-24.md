# Deep verification — cost estimate vs implemented reality — product-engineer — 2026-12-24

The owner approves money against this document; verified line-by-line against the bytes.
One significant mismatch, two drifts. The production baseline arithmetic itself checks out
honest — positive texture: the NAT/ALB dominance analysis, endpoint break-even math
(~160 GB/endpoint/mo — correct at $7.20 vs $0.045/GB), and fixed-cost scaling economics
are all sound and well-reasoned.

## COST-1 — the staging discount is fictional: staging-aws is byte-identical full-size

The estimate prices staging-active at ~$55–70/mo partly on "smaller Fargate (0.25 vCPU)"
and smaller shapes. Byte-verified: neither root overrides task sizing — staging-aws uses
the same module defaults as production (512 CPU / 1024 MiB = 0.5 vCPU/1GB), same RDS class
(db.t4g.micro), same single-NAT, same everything. The roots are exact environment-isomorphs
(verified in the divergence analysis). Honest arithmetic: active staging costs within a few
dollars of production — the ~$55–70 line is ~2x understated against the implementation as
it exists. Either the divergence must be implemented (smaller staging shapes — which also
weakens the mirror-verification value of staging, a real trade-off) or the estimate must
carry the honest figure. The suspension design ($2–5/mo suspended) is unaffected and
remains the correct primary staging cost control — arguably this makes the honest answer
"suspend aggressively" rather than "shrink the mirror."

## COST-2 — KMS line: 4 keys at ~$4–5, reality is 5 keys post-T1

T-1 added the dedicated tfstate key (+$1/mo). Trivial arithmetic, but the line item is
what the owner compares against the first real bill.

## COST-3 — CloudTrail line describes the pre-data-event plane

"management events trail + S3 storage ~$1–2" — the implemented trail now captures KMS and
documents-bucket DATA events (correct security posture, verified in the cloudtrail pass),
which are billed per-100k unlike first-copy management events. At pilot volumes the cost
is still small — but the line's description is stale and the cost model lacks the
volume-sensitive term entirely. Worth one sentence: data-event costs scale with key usage
and document-plane activity; at pilot trivial, at scale a real line.

## Verification basis

Line-by-line comparison against root compositions, module defaults, and post-wave module
inventory at current tip. No pricing-API verification — published-price arithmetic only,
consistent with the document's own pre-calculator status.
