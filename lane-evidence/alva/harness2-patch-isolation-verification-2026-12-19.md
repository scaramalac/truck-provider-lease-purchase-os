# [ALVA] harness2 certified-unit patch — independent diff-isolation verification (2026-12-19)

CTO RC-E1 adjudication constraint 3 (load-bearing): the patch may alter ONLY the
checkout-cleanliness precondition evaluation; zero changes to product-probe semantics, driver
ordering, mutation logic, canary checks, migration verification, or any other behavior.
Independent machine verification of commit `70308899` — arman's formal adversarial review is
the designated control; this is third-lane machine corroboration of exactly that constraint.

## Results

1. **Diff scope: exactly 2 hunks, 106 additions, 2 deletions, one file.** Hunk 1 (line ~236) is
   purely additive — new `measureCertifiedUnitOverlay()` export inserted before
   `measureEnvironment`. Hunk 2 (in `beginUatRun`) touches exactly the treeState precondition:
   the two deleted lines are the legacy literal-clean failure push, replaced by branch logic.
2. **Branch logic exact**: when the journal carries a declared overlay, certifiedUnitOverlay
   verification is the ONLY cleanliness criterion; absent a declaration, the legacy literal-clean
   check applies byte-identically. All neighboring checks (rcSha equality, BUILD_ID provenance,
   dbName compositional validation) verified unchanged in diff context — zero drift.
3. **Evidence honesty**: `env.treeState` stays literal in the evidence record (never claims
   clean when carrying the certified composition); the overlay oracle result rides in a separate
   `certifiedUnitOverlay` fact. No evidence-shaping — consistent with the rejected
   info/exclude/assume-unchanged class.
4. **Declaration sourcing conforming**: the measurement reads ONLY the hash-chained journal
   `declaredOverlayManifest` fact — never an env var (operator-mutable), exactly the adjudicated
   shape. Most-recent-declaration selection documented; malformed/absent/unreadable journal all
   fail closed with explicit reasons; absent journal returns null yielding legacy semantics —
   correct backward compatibility, never default-permissive when a declaration exists.
5. **Evasion surface**: full untracked enumeration uses `--untracked-files=all` — untracked
   directories expand rather than collapse, closing the directory-of-hostile-content hiding
   channel. Porcelain rename-arrow parsing handled.
6. **Mechanics**: per-file sha256 recomputed from live bytes against declaration — membership
   alone insufficient, both conjuncts mandatory, exactly as ratified.

## Residual notes for execution-time verification

- The measurement executes `git status` via execSync inside the driver process — inherits the
  driver process env. GIT_CONFIG-count-style environment influence on porcelain output is the
  WIT-G5 class; the run-2 environment contract is controlled, but Step-5 verification should
  confirm the driver execution env carries no git-influencing variables.
- v1.5 supplementation extends to 6 files; the 6th pin (patched harness2.mjs) must match canon
  blob bytes — pre-verified here as part of Step-5 surface when execution artifacts land.
