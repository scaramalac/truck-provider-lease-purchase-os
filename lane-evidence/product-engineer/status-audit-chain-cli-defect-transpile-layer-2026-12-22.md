# product-engineer — verify-audit-chain CLI syntax defect found+repaired; transpile verification layer established (2026-12-22)

## The defect — real, silent, exactly the typecheck-blind-spot class

`scripts/verify-audit-chain.ts` — the R-6 audit-chain verifier CLI entry point —
carried a genuine syntax error: `.join('` + raw newline + `')` — an unterminated
single-quoted string, introduced by patch-script escape mangling during the R-6
injectable row-source refactoring (the documented host hazard). **The R-6 suite
stayed green throughout** because it exercises the lib import path
(`lib/audit-chain-verify`), never the CLI script. No test in the corpus imports
CLI entry points — they are the precise blind spot of the host typecheck
impossibility. The verifier operators would run at deployment/evidence time was
broken in the tree.

Repaired byte-explicitly (String.fromCharCode construction, avoiding the same
escape-mangling recursion — the repair attempt itself initially no-opped through
the identical hazard, detected and corrected in-cycle).

## The verification layer — permanent, durable post-landing

New suite `tests/unit/scripts-transpile-health.test.ts` (3/3 green):
- P1 corpus nonempty, P2 every scripts/*.ts transpile-clean (ts.transpileModule —
  syntax/structure only, trivial memory; type-level remains CI typecheck at push)
- P3 exact regression pin for the audit-chain CLI defect

Full-tree sweep with the same machinery: **81/81 modified+untracked TS/TSX files
transpile-clean** — the entire uncommitted diff now carries syntax-level
verification locally; what remains for CI typecheck is type-level only.

Runbook updated: suite documented + added to batch-1, per the versions-with-the-
machinery discipline.

## Meta-observation for the fleet

The defect class generalizes: any repo where patch scripts write code with escape
sequences AND typecheck is deferred will accumulate this rot in exactly the files
tests don't import. The transpile probe is ~40 lines, zero DB, sub-second — the
pattern is portable to any lane carrying CLI scripts.

## Verification

scripts-transpile-health 3/3, audit-chain-verification 2/2 green on isolated lane DB;
81/81 tree-wide transpile sweep clean.

## Standing

Uncommitted per doctrine. Above-lane blockers unchanged.
