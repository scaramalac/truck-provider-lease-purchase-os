# Deep verification — network SG chain — product-engineer — 2026-12-24

Coverage-gap fill: security-reviewer's phase-13 SG-chain assignment unpublished (lane dead
— MC-29 re-fired). Negative-texture result with one design note and an honest near-miss
disclosure.

## SG chain — PASS, textbook least-privilege

Complete rule inventory byte-verified (7 rules, nothing else):
- ALB: 443+80 ingress from world (both needed — redirect edge), egress ONLY to app SG on app port
- app: ingress ONLY from ALB SG; egress 5432 to db SG + 443 to world (NAT path for
  ecr/secretsmanager/aws-apis — required at pilot absent interface endpoints, documented)
- db: ingress 5432 ONLY from app SG; zero egress (terraform strips the default allow-all)
No unexpected openings, no wildcard internal paths, no bastion remnants. The chain is
exactly what the architecture claims.

## Near-miss disclosure — I almost published a false positive

Analysis surfaced that app-SG egress lacks port 53 — which would be a cold-start-breaking
defect (nothing can resolve the RDS endpoint) EXCEPT that AWS documentation states
explicitly: traffic to/from the Amazon DNS resolver (169.254.169.253 / VPC+2) **cannot be
filtered by security groups or NACLs**. DNS works regardless of the lockdown; no defect
exists. Disclosing rather than silently dropping because the near-miss is instructive:
restrictive-egress analysis has a platform exception that inverts the obvious reading, and
the verification discipline of resolving uncertainty BEFORE publishing is what keeps the
finding channel trustworthy. Cost of checking: one search. Cost of the false positive: an
adjudication cycle spent on a non-defect plus erosion of finding-channel precision.

## Design note (not a defect) — DNS is an unfettered exfiltration channel by platform design

The same platform exception has a security inverse: because resolver traffic bypasses SGs,
a compromised container can exfiltrate data via DNS queries regardless of egress lockdown
(demonstrated technique, published since 2019), and VPC flow logs do not capture resolver
queries. The restrictive egress chain — correctly minimal as verified — does not cover this
channel. The AWS-native control is Route53 Resolver DNS Firewall (domain allow-listing on
the resolver path; fail-closed default). At pilot with external-attacker threat model this
is defense-in-depth rather than a gap; registered for the security posture judgment at
production activation alongside the flow-logs decision it naturally bundles with (N3's
binding trigger). Worth one line in the decision register so activation review considers
the channel explicitly rather than discovering it in an incident.

## Verification basis

Complete rule inventory byte inspection; AWS documentation semantics for resolver
filtering exception; published exfiltration research for the inverse. No AWS contact.
