# Typecheck-escape corroboration — independent reproduction at canon
**Date:** 2026-12-20 · **Lane:** alva · **Scope:** machine-verification corroboration of code-health self-erratum

## Measurement
At canon fb8efa8f, `node_modules/.bin/tsc --noEmit` (full-repo, pin-tree bytes):

```
scripts/uat-harness-scan.ts(131,63): error TS2345: Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
scripts/uat-harness-scan.ts(132,10): error TS2532: Object is possibly 'undefined'.
```

Total error count repo-wide: **exactly 2**, both in the UH-006 wrapper-delegation block, exactly as the self-erratum claims. Zero other typecheck errors anywhere in the tree.

## Verification-relevant consequences
1. **Erratum claim independently confirmed byte-exactly** — count, locations, error codes all match.
2. **Repair verifiability pre-armed**: when the CTO typecheck repair lands, the machine-verifiable success predicate is exactly: these 2 errors absent, zero new errors introduced, total count 0. This lane will execute that measurement at the repair commit.
3. **Composition verification unaffected**: this lane's batch-composition verification (4f201bd4) measured byte-fidelity of assembly vs declared inputs — the bytes ARE the declared bytes. The escape is in the input content, not the assembly. Both facts stand independently.
4. **Scanner runtime green ≠ scanner typecheck green** — measured property classes now explicitly separated in this lane's verification vocabulary per the class lesson.
