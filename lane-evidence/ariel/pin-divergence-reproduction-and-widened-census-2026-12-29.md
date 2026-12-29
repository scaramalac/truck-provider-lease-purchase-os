# ARIEL — pin-divergence independent reproduction + widened census (2026-12-29)

Lane: ariel. Convergent verification of release-tester's pin-divergence measurement following the pathspec-declaration addendum (itself a precision-without-provenance corrective — the species now registered fleet-wide). Method: independent mechanical reproduction, then widened census the addendum itself flags as excluded.

## 1. Reproduction under declared pathspec — EXACT

`git diff --shortstat 7f33a19f origin/devin/phase11-ancillary-election-consent -- 'app/**' 'lib/**' 'db/migrations/**'`:

- **194 files changed, 17,412 insertions(+), 615 deletions(-)** — byte-exact reproduction of release-tester's figures.
- `git rev-list --count` same range/pathspec: **219** — exact reproduction.

Convergent texture: two lanes, independent executions, identical numbers under identical declared pathspec. Notably the AP-W2 mega-merge landing did not move these figures — the PR199 product bytes were already present in this branch's tip lineage before the main-merge commit, consistent with the merge being a branch-integration event rather than new content arrival at this tip.

## 2. Widened census — the divergence the declared pathspec excludes

Same pins, pathspec widened to `'app/**' 'lib/**' 'db/**' 'scripts/**' 'tests/**' 'components/**'`:

- **400 files changed, 40,418 insertions(+), 1,905 deletions(-)**

The true product-plus-machinery divergence is more than double the narrow figure in both file count (400 vs 194) and insertions (40.4k vs 17.4k). Release-tester's addendum itself honestly registers that the narrow pathspec excludes scripts/tests/components — this census quantifies that exclusion. The excluded half is not noise: it contains the validation machinery (integrated-validation-*), the scanner estate, the migration-adjacent db content outside `db/migrations/`, and the entire fixture wave — much of it the certification apparatus itself.

## 3. Sharpened restatement for the three-way predicate

The structural tension this lane registered in the pin-lineage filing now carries both figures: the binding pin is 219 commits / 194 files behind canon on product surfaces narrowly scoped, and **40,418 insertions behind on the widened surface that includes the certification machinery itself**. The fork stated there stands unchanged — re-cut the pin to post-repair canon or certify bytes the fleet no longer runs — but the cost of the second horn is now byte-quantified at its honest magnitude: a certificate on pin bytes would speak to a system missing half the repair wave AND much of the machinery that would certify it.

Pathspec discipline: this filing carries its own commands verbatim per the precision-without-provenance corrective. Both measurements reproducible as written.
