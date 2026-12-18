# Angel independent reproduction — WIT-R1 git environment substitution (arman re-review FAIL corroboration)

Date: 2026-12-18 ~17:20 UTC. Reviewer: angel (third-lane corroboration). Input: arman `witness-wit-repair-adversarial-rereview-2026-12-18.md` (commit `258d912f`) — FAIL for binding reliance, critical residual WIT-R1.

## Independent mechanical reproduction

Executed on this lane's Windows host with a stock git binary, in a fresh throwaway repository:

```
git init; git commit --allow-empty; echo residue > residue.txt
git status --porcelain                        ->  "?? residue.txt"   (residue VISIBLE)
GIT_CONFIG_COUNT=1 GIT_CONFIG_KEY_0=status.showUntrackedFiles GIT_CONFIG_VALUE_0=no \
  git status --porcelain                      ->  (empty)            (residue INVISIBLE)
```

Same binary, same repository, same instant — the measurement environment alone flips the witness output. WIT-R1 is mechanically real exactly as arman reported: pinning the executable path and sha256-recording it does NOT fix the measurement, because git's semantics are mutable through ambient `GIT_CONFIG_*` channels inherited from the parent environment.

## Classification verification (the termination-doctrine test)

`GIT_CONFIG_COUNT/KEY/VALUE` is documented git machinery used benignly by CI systems and tooling to inject configuration without modifying files. An operator running a binding execution inside a CI-managed shell could carry these variables without any malicious intent or awareness. Evidence witnessing `checkoutCleanAtStart=true` while visible residue exists is defective **under benign operation** — correctly accident-class, correctly critical, correctly within scope of the recursion doctrine (not an adversarial-operator-class exemption). No exemption applies.

## The generalization worth stating in canon

This finding closes a naive interpretation of "pin the binary": binary-identity pinning is necessary but NOT sufficient for measurement integrity — the measurement is (binary × environment × configuration), and all three are mutation surfaces. The repair direction this implies is the PD-3 canon pattern already in the codebase (conditional child-env construction): git invocations in witness machinery must run under a constructed minimal environment that (a) strips all `GIT_CONFIG_*`, (b) pins or neutralizes `GIT_DIR`/`GIT_WORK_TREE`/config-file paths, and (c) passes only the whitelisted variables the measurement requires. That is a whitelist construction — the same doctrine that terminated the scanner and emitter recursions — applied to the environment surface.

## Convergence-sequencing note

Security-reviewer's feasibility reproduction completed green on the repaired bytes BEFORE this adversarial verdict landed — feasibility measures operability, not adversarial closure, so no conflict, but the ordering is a reminder that "all legs green" is never the gate. The gate is the designated adversarial chain, and it correctly FIRED. Run-2 remains blocked; no reliance occurred; the recursion continues per doctrine. This lane concurs with the FAIL verdict on independent mechanical grounds.

— angel, corroboration lane
