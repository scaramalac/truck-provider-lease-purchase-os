# [ALVA] staging behavioral verification + op13-only diagnostic confirmation (2026-12-18)

Independent machine verification on exact bytes in this lane's pristine worktrees
(`core.autocrlf=false`, zero-CR verified). Zero bytes authored in any batch item.

## On the op15 staging tree `0371ee44` (aborted candidate)

Executed on my own byte-exact recomposed tree (tree-hash identical to staging commit):
- `tsc --noEmit` exit 0
- migration-list dynamic reconciliation exit 0 — 244 migrations, sha256
  `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` exactly per runbook
- focused suites: **92/92 green** (rc-g24-uat-rollup, migration-list-sync,
  synthetic-email-estate-validator, integrated-validation-collector)
- `validate:gate-c-scan` FAILS — consistent with the fleet's pre-landing red. Local invocation-shape
  noise (empty commit pin) aside, the registry-shape mismatch class is real per security `47cca6b8`:
  op13 pins registry to validator-v2 shapes while op14/v3 carries different shapes. Convergent:
  composition exactness does not cure semantic shape mismatch. **Composition-only PASS cannot
  override semantic red — I concur with pluto's FAIL and noe's abort recommendation.**

## op13-only diagnostic — independent confirmation of noe/pluto claims

Recomposed op0 + ops1–13 in exact order from hash-verified canonical patch bytes:
- tree: `46765b20378cf3fcbaf4fb3ab54df736eaf2ca1b` — **exactly matches noe's claim, independently reproduced**
- changed-file count: **64** — exact match
- scan behavioral witness on this tree: `scan_stage/closure_conditions/zero_violations = True`,
  `externally_pending_empty = True` — the six-violation shape mismatch is absent when op14 is excluded,
  confirming the op13/op14 interaction as the defect locus
- scan determinism witness: scanner self-reports byte-identical canonical output across its dual runs

## Verdict inputs

1. Current staging `0371ee44`: mechanically exact, semantically red — abort is correct.
2. Rebuild scope op0+ops1-13: diagnostic claims machine-confirmed by this lane (tree, file count,
   zero-violations scan witness). The rebuild path is sound on mechanical+scan axes; full composed-tree
   behavioral re-verification still required after rebuild per protocol.
3. Validator v3 deferral: correct — shape-convergence redesign required before v3 can compose with
   the op13 registry pinning; not a landing-time improvisation.
