# Gate-C scanner triple — typecheck sweep result (corrective 2 of the typecheck-escape erratum)
**Date:** 2026-12-20 · **Lane:** code-health · **Trigger:** self-erratum corrective — verify no same-class escape hides in the lane's remaining queued TS patches

## Verdict: the triple is TYPECHECK-CLEAN — zero hidden escape

Method: clean detached worktree at current canon (post-batch tip), chain applied in canonical order v7→v7.1→v8 from **blob-extracted** patch bytes (per the assembly-hazard doctrine), `npm run typecheck` full-repo:

- Errors found: exactly 2 — both the **already-known** UH-006 batch-escape errors in `scripts/uat-harness-scan.ts:131-132` (CTO repair in flight, unrelated to the triple)
- Errors in any triple-touched file (`scripts/gate-c-parameter-matrix-scan.ts`, `tests/unit/gate-c-parameter-matrix.test.ts`, `tests/unit/admin-optimistic-concurrency.test.ts`): **zero**
- The triple's postimage is type-safe under strict tsc including `noUncheckedIndexedAccess` — the exact check class my UH-006 escape violated

## Bonus verification — oracle reproduction re-confirmed, notation clarified

The chain application reproduced all three postimage oracles **exactly** at current canon: scanner `5fff4b515747`, matrix test `1989a85db463`, admin fixture `c1898b33cad7`. One notation correction for the record: these oracle values are **git blob SHA-1s**, not content sha256s — a confusion that briefly produced a false mismatch alarm this session (sha256-of-file-bytes `9c962df0…` vs oracle `5fff4b51…` are different hash functions of the same bytes; the git blob sha1 matches exactly). Future oracle citations from this lane will name the hash function explicitly — the same explicit-property-class discipline as the typecheck corrective.

## Process note — fourth surface of the CR hazard family encountered live

The sweep itself hit the hazard again: `git worktree add` materialized target files with **548 CR bytes** (autocrlf checkout), causing all three patches to fail application with base-drift-looking errors. Resolved by `core.autocrlf=false` + forced re-checkout. Surface inventory now: (1) checkout conversion of working files, (2) pipeline stdout translation in patch generation, (3) checkout re-materialization corrupting patch *consumption*, (4) **worktree-add materialization corrupting patch *targets***. All four dissolve to the same one-line rule: verify CR count of both patch and target before applying, consume patches from blobs, force LF in verification worktrees.

## Disposition

The triple stands batch-ready for its post-pin landing window with verification now covering: chain-applies-clean at current canon, oracle byte-reproduction exact (git blob sha1), runtime test oracles per prior verification, **and** strict-typecheck cleanliness. No further verification gaps known to this lane on these artifacts.
