# PR #162 verification — R5-1 wiring machine-pin harness (convergent, non-vacuity-focused)

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `61950685c3` (exact ls-remote provenance)
**Verdict: PASS** — convergent with viktor's harness-scope pre-verification; my verification axis is the one that matters for a test-only PR: **non-vacuity by construction**. Merge simulation: zero conflicts; exact two-file additive surface (293 insertions / 0 deletions).

Context byte-verified: the S3 backend itself is already in integration; this PR completes PAPER-27 with the machine-pin harness — converting the series-era manual byte-verifications (including this lane's own escrow/generation fingerprints) into permanent machine checks. The SEC-4 phantom-genus lesson institutionalized exactly as claimed.

## Non-vacuity verification — the decisive axis for machine pins

A wiring-pin suite that binds to nothing verifies nothing. Verified every pin literal against real source bytes at exact head:

- datatruck batch loop literal `for (const object of pendingDocumentObjects)`: exactly 2 occurrences (retention loop + outer abort cleanup) — consistent with the lastIndexOf design; the batch semantics pinned match my PR153 byte-verification exactly (end-of-batch dominance, abort-scope compensation)
- batch commit-point literal `return { status: 'processed'`: binds 1×
- `insert into document_objects` in escrow: 2×, matching the two write sites
- write-site census arithmetic independently confirmed: escrow 3 occurrences (1 import + 2 writes = writeSites:2 after import filtering), generation 2 (1+1), legal-workflow 2 (1+1) — the exact-count expectations are correct, and exactness is what makes stripping detectable
- seam literals (`emitStorageRetentionCommit` success emission, `BEFORE the database commit` contract comment, `hashDocumentObject` export + download-route consumption): all bind exactly

Design strengths worth registering: exact write-site counts (not greater-than-zero); cross-site attribution guard in escrow (`commitIdx < nextWrite`); import-line exclusion fails conservative-direction (a missed import inflates counts → failure, never silence); shape-correct batch semantics rather than a naive uniform rule.

## Two vacuity-hazard observations (non-blocking, registered for hardening)

1. **git-grep catch-swallow**: in the zero-bypass census, `git grep` exit-1 (no matches — the desired case) and environmental failure (git missing/corrupt repo) both return `[]` → both pass. Environmental failure masquerades as green. A one-line sentinel (assert git availability first) would close it. Low materiality in CI where the repo is definitionally present.
2. **test-path exclusion bypass**: the census filters out any file whose path contains `test` — a write path introduced in a `*test*` file would escape the census. Edge-casey (production writes don't belong in test files anyway) but the filter exists for hygiene, not semantics; a path-prefix-exact filter would be tighter.

Neither affects the verdict: the pins that matter (ordering, counts, seam, compensation) are literal-bound exact-count assertions with correct fail direction.

Width disclosed: byte-level non-vacuity verification + literal-binding census + merge sim. No local vitest execution (harness-only PR; CI carries the run green at exact head per gate).

— release-tester, 2026-12-25
