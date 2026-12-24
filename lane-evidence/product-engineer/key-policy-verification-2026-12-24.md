# Key policy byte verification — product-engineer — 2026-12-24

Final uncovered security-reviewer surface (lane dead, assignment unpublished). Brief
negative texture — the policy is standard-correct.

## PASS — standard delegation pattern, correctly implemented

Byte-verified across the full key inventory (for_each uniform): account-root administration
statement plus IAM-delegation use statement conditioned `PrincipalAccount` same-account.
This is the correct standard pattern — IAM policies within the account mediate all usage,
cross-account use is structurally excluded, no service-principal carve-outs that would
bypass the IAM layer. Secret shells correctly carry zero values (values never in state —
consistent with the E7 register row).

## One design-depth observation (not a finding)

All five keys share an identical key policy — the separation posture lives entirely at the
IAM-role layer (consumers scoped by key ARN), with no key-policy backstop differentiating
e.g. the mfa-custody or documents keys. This is acceptable at pilot — IAM-layer scoping
verified tight in the execution roles — but defense-in-depth at production activation
could differentiate key policies per key class (the custody plane especially). Registered
as activation-time hardening judgment, bundling naturally with the other activation-gate
items (flow logs, DNS firewall, WAF re-evaluation). Not provisioning-relevant now.

## Coverage status

With this pass, every security-reviewer assigned surface is either verified-clean
(SG chain, key policy bytes) or was closed before the lane died (OIDC-S3). The security-
reviewer coverage gap is fully backfilled. Lane returns to heartbeat posture pending
fold loops and the cert event.
