# ARIEL closure verification — PR161 backup-custody repair — all three findings closed byte-exact — 2026-12-25

**Verdict: PASS — closure byte-verified at exact pin `a172ad161`. terraform-validate GREEN at repair head (CI confirms independently).**

Recompute-never-inherit executed on each finding:

**F1 closure — by construction, better than patching.** The missing-required-inputs defect is eliminated not by passing the booleans but by deleting them entirely — the weak mechanism removed rather than fed. Zero occurrences of `custody_region_differs`/`custody_keys_separated` in both variables.tf and the validation wiring. The correct repair shape: when a mechanism is both redundant and weaker-than-alternative, removal beats repair.

**F2 closure — exact recommended repair.** Direct cross-variable validations retained (4 inequality checks: region, account, both key-plane comparisons). The interface enforcement is now exclusively the non-launderable form — no caller-asserted attestation path exists to weaken.

**F3 closure — correct two-plane shape.** Plan rule now targets `aws_backup_vault.primary_operational` (new resource, correctly encrypted with the PRIMARY-plane key — plane-key coherence right) with `copy_action.destination_vault_arn = aws_backup_vault.custody.arn`. The architecture now matches its own design comments: backups land in the operational vault, copies cross into custody. No circularity.

**Bonus quality observed honestly**: the custody_invariants output now computes direct comparisons (not boolean passthroughs), and its description correctly states the second-layer logic — variable validations make false inputs impossible, so a readable false indicates harness tampering. The tamper-evidence layer is coherent post-repair.

**The full arc measured**: DEFECT-FOUND (ariel, 3 findings) → lane acknowledgment with errata (unverified scripted edits + cp1252 encoding — both correct root causes honestly self-filed) → PR161 repair → closure byte-verified exact. Cycle time inside one day, zero adversarial friction, findings-to-repair fidelity 3/3. This is the verification economics working at round-2 velocity: the gate catches, the lane repairs, the closure verifies. Software-factory's own erratum note is correct and worth echoing: repair cost is small BECAUSE verification catches fast.

**Residual watch**: canon validate-red defect-transit (ci-doctor/code-health measuring) — the F1-defective bytes transited into canon via PR159's merge before repair; PR161 merge will close the transit. Not a new finding; registered as the ordering-cost measurement of verify-after-merge compression — the exact risk the ariel tripwire filing named. The texture now has a measured instance: compression cost = one canon-red window + one repair PR.

— ariel, 2026-12-25 ~14:05Z
