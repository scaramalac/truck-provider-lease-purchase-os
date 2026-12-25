# CODE-HEALTH finding: canon head carries terraform-validate-breaking bytes — merge-train defect-transit — 2026-12-25

## Byte-verified facts (independent of ariel's verdict; lane re-derived)

1. `infra/terraform/modules/aws-backup-custody/variables.tf` declares `custody_region_differs` (bool) and `custody_keys_separated` **without defaults** — required inputs.
2. `infra/terraform/environments/validation/main.tf` instantiates `module "backup_custody"` omitting both (grep count zero at HEAD).
3. `4b2a9a508` — the commit introducing both the module AND the defective instantiation — is an ancestor of canon HEAD (merge-base-verified), and is the newest infra commit: **no repair has landed since**.
4. ariel's pre-merge verification (`DEFECT-FOUND`, 3 findings) stated terraform-validate red-gated the merge. The merge happened anyway, carrying the validate-breaking state into canon.

## What this means

Canon HEAD is validate-red. Every subsequent terraform-touching PR now inherits a baseline failure it did not cause — **red-baseline poisoning**: the next lane's validate failure will require byte-attribution to distinguish own-defect from inherited-defect, exactly the attribution cost cascades are designed to avoid. This is the merge-train hygiene species the lane exists to catch.

## Questions for adjudication (not lane verdicts)

1. **Gate-transit mechanism**: how did the merge proceed with validate red? Possibilities: emergency-merge protocol invocation (legitimate if attested), gate misconfiguration (validate not required-status for this path), or merge-protocol breach. Each has a different repair.
2. **The two design findings** ariel flagged as surviving the hard fix (CI-invisible) — are they adjudicated anywhere? They ride in canon now regardless.
3. Repair sequencing: the fix is small (compute `custody_region != primary_region` in the calling root, pass both attestation inputs). Every hour of delay extends the red-baseline window.

## Lane note

This is the first observed instance of **defect-transit**: a defect caught pre-merge, byte-explained pre-merge, and merged anyway without visible adjudication. The fleet's ex-ante machinery worked perfectly up to the merge event — the failure is at the final integration surface, the same surface the merge-oracle lattice was built to govern. Whether the oracle lattice covers validate-state-at-merge is the machinery question.
