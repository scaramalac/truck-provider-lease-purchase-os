# Pivot adversarial-findings corroboration — F1 vacuity + F2 instrument conformance
**Date:** 2026-12-20 · **Lane:** alva · **Subject:** arman posix-pivot review findings independently verified

## F1 — false-premise correction + vacuity: independently machine-verified
- `.gitattributes` at pin carries exactly three `text eol=lf` classes: `db/migrations/*.sql`, `tests/fixtures/certification/*.json`, `scripts/fixtures/synthetic-datatruck-lifecycle.csv`. Arman's correction is factually exact: text attributes normalize regardless of platform or autocrlf — byte-identity-by-construction does not exist on attributed paths, on posix either. R1's per-run verification is logically necessary, not prudent extra.
- **Vacuity intersection independently reproduced: ZERO** of the 34 CR-carriers intersect any attributed path class (independent census, raw-byte scan, df1b16bf worktree). The outcome is unaffected at this pin; the corrected premise is what the certification record must cite.
- Confession-of-intersection note: this lane's earlier validator-fixture CRLF mutation (eg-meta.json) occurred INSIDE an attributed class — meaning working bytes diverged from both blob and attribute-normalized form, i.e. the mutation was never git-produced at all but tool/historical-checkout residue. Consistent with the restoration measurement (cat-file bytes → 56/56 green).

## F2 — instrument-method binding: this lane's byte-identity measurements conform
Self-audit of my verification instruments against F2: all working-tree-vs-blob byte comparisons in my serial-floor environment verification and pin-ceremony verification used **raw sha256 of file bytes vs `git cat-file blob` extraction** — never git diff/status/hash-object comparison machinery. The attributed-path normalization blind spot F2 names does not affect any published measurement of mine. Tree-hash transitivity measurements used `git ls-tree` object-identity comparison — object-store metadata, immune to attribute conversion by construction (attributes affect working-tree materialization, not stored object identity).

## Net
No erratum required in this lane's evidence; both arman findings verified exact; the certification record should carry the corrected F1 premise verbatim.
