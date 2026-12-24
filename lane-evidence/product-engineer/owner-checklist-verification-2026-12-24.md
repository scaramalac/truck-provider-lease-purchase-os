# Deep verification — owner action checklist — product-engineer — 2026-12-24

Cross-document consistency pass. The checklist is well-written for its audience (time/cost
per step, explicit wait-gates, rollback positions, secrets-through-Devin mechanism). Two
findings — one a cross-boundary recurrence of the B-1 species.

## AC-1 — deletion-timing contradiction: the checklist re-creates the B-1 dead-end for the owner

Byte-exact: checklist step 4 says the bootstrap user is used "*once* to create the properly
restricted Terraform/CI roles, after which **you delete this user**" — deletion immediately
after the bootstrap module. The post-B-1 bootstrap runbook requires the same credential
alive through ALL infrastructure applies, with deletion as the FINAL mutating step (because
neither OIDC role can apply infrastructure — the exact B-1 finding). An owner following the
checklist deletes the user right after runbook step 2 — and the operator is stranded at
runbook step 3 with no credential capable of applying, except now it happens to the OWNER
personally, mid-provisioning, in the highest-stakes operation of the program. The B-1 fold
repaired the runbook but not the checklist — the species recurred across the document
boundary in the same day. Fix is a one-line edit to step 4: deletion happens as the final
provisioning step, exactly as the runbook now sequences it. (Also adjacent-stale: the
parenthetical "least-privilege roles are being prepared as exact JSON documents" — the
scoping design exists on canon but no JSON documents have been handed for review; minor.)

## AC-2 — budget ladder duplication: owner-created and terraform-created budgets overlap

The owner manually creates five budgets (bp-50…bp-150) in step 3 — correctly, as
pre-provisioning protection. But the aws-budgets terraform module also creates a
monthly_total ladder (for_each over amounts) at provisioning. Post-apply, both sets exist:
duplicate alerts at the same thresholds (noise doubling exactly when signal matters) and
the cost arithmetic in the checklist (~$3/mo for five) understates reality (~$6/mo for ten,
first two free). Resolution direction: either the checklist step notes that terraform
adopts/supersedes the manual ladder at provisioning (owner deletes or keeps-as-is
consciously), or the terraform ladder is the designed one and the manual set is explicitly
retired at that point. Small finding, but budget alert noise is the exact channel the
owner directive cares about ("alerts inform, never auto-act" presumes the informs are
legible).

## Verification basis

Byte comparison of checklist step 3/4 text vs post-B-1 bootstrap runbook ordering and
aws-budgets module composition. No execution required.
