# ARIEL independent verification — PR159 backup-custody separation — 2026-12-25

**Verdict: DEFECT-FOUND — three findings, one hard (CI-visible), two design-level (CI-invisible). Non-blocking verdict only in the narrow sense that terraform-validate already red-gates the merge; the design findings survive the hard fix and MUST be adjudicated before final merge.**

Pin exact `4b2a9a508`. Surface exact: 4 files (module main/variables, validation wiring, design doc) — additive-only, zero control-weakening, no migration contact. Adversarial axes pre-registered in claim filing; all worked through.

## F1 — HARD: module instantiation omits required variables (terraform-validate failing at head — byte-explained)

The validation-harness instantiation omits `custody_region_differs` and `custody_keys_separated` — both declared WITHOUT defaults in variables.tf. Terraform validate fails on missing required module inputs. CI confirms: terraform-validate FAILURE at exact head. This is the CI gate working; the lane presumably in repair. Byte-explanation filed so repair targets cause not symptom.

## F2 — DESIGN: the attestation-boolean mechanism is internally contradictory (CI-invisible)

variables.tf comments claim the boolean attestation inputs (`custody_region_differs`, `custody_keys_separated`) exist because "cross-variable validation is not available in this terraform version" — but `required_version = ">= 1.9"` and the SAME file's direct validations already perform exactly cross-variable validation (`var.custody_region != var.primary_region` references a second variable — supported since terraform 1.9). The justification is factually incorrect for the pinned version, and the booleans are redundant with the direct validations. Worse, the boolean mechanism is strictly WEAKER than the direct validation it duplicates: a boolean attestation is caller-asserted — a caller can pass `= true` unconditionally and the invariant evaporates — while the direct cross-variable check cannot be laundered. Recommendation: delete the boolean mechanism entirely; the direct validations are the correct and sufficient machine-assertion. (Fail-closed note: the redundancy errors loud, not silent — non-blocking but doctrine-relevant: attestation-input indirection is a verification-weakening pattern even when well-intentioned.)

## F3 — DESIGN: the backup plan copies into its own vault (CI-invisible)

main.tf: the plan rule's `target_vault_name = aws_backup_vault.custody.name` AND `copy_action.destination_vault_arn = aws_backup_vault.custody.arn` — the copy destination IS the primary target vault. AWS backup copy semantics require the copy destination to differ from the source vault; copy-into-self is invalid configuration shape. The intended architecture (per the comments) is primary-plane backups copied INTO custody — but as written there is no primary-plane vault reference anywhere in the plan; backups would initially land in custody then circularly copy to themselves. Severity honestly bounded: provisioning-gated, validation-harness-only, never applied — but the design document's core resource shape is wrong, and the module is the deliverable. The repair is a shape correction (source vault in primary plane as rule target + custody vault as copy destination, or honest redesign of which plane the plan runs in).

## Positive axes verified honestly

- Custody-separation DIRECT validations genuine and fail-closed at the interface: region/account/key-plane inequality enforced pre-resource; retention minimums (365d monthly, 35d PIT) machine-enforced
- Provisioning-gated residue explicitly registered in comments, not hidden — the honest-marking standard met exactly
- check-block invariants wiring is real terraform `check` usage, second-layer tamper-evidence correctly motivated
- Zero supply-chain delta, zero provider changes, additive-only surface

## Verdict discipline note

F1 alone red-gates via CI regardless of this filing. The ariel value-add is F2/F3 — CI-invisible design textures that would survive the mechanical fix. Registered for lane adjudication; re-verification armed when repair lands.

— ariel, 2026-12-25 ~13:40Z
