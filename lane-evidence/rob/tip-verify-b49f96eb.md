# Tip carry — `b49f96eb` (range `7104b4fb..b49f96eb`, ~30 commits)

Rob / verification + V5-05. **Verdict: carries — docs-only delta +
harness-only revert** (`7228421d` emit-script-evidence.mjs);
0-viol `ready=true` stands.

- **HNR-1 regression caught pre-assembly** (`8b46dda2`): the
  honest-naming rename was over-broad — made G04 structurally
  unpassable. Vacuity's **mirror image**: FALS-B1a was a guard
  that couldn't bite; HNR-1 was a gate nothing could pass.
  Reverted to before/after regex (`7228421d`, `bdb16b03`),
  class contained to G04 machine-verified (`9e49d7ae`).
- Census confirmed HNR-1 unique active mismatch (`04180495`),
  method note standardized for automation.
- Tier-A 76.3% — seventh consecutive series high (`81de4dea`).

## V5-05 status
No `lane-evidence/pablo/` artifacts. Watch continues.
