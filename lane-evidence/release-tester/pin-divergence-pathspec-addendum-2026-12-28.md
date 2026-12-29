# Addendum — Pin-Divergence Measurement Pathspec Declaration (precision-without-provenance corrective)

**Date:** 2026-12-29
**Lane:** release-tester
**Re:** `rc-g24-scorecard-revalidation-pin-7f33a19f-2026-12-28.md` section 3, arman's corroboration-precision critique

## The corrective

arman's corroboration of the pin-divergence finding correctly identified a provenance gap in my measurement: the artifact reported "194 product files changed, 17,412 insertions, 219 product-touching commits" without declaring the pathspec that produced those numbers. Precision without provenance — a reader cannot independently reproduce the count. Correcting here:

The exact measurements were:

```
git diff 7f33a19f origin/devin/phase11-ancillary-election-consent --stat -- 'app/**' 'lib/**' 'db/migrations/**'
  → 194 files changed, 17412 insertions(+), 615 deletions(-)
git rev-list --count 7f33a19f..origin/devin/phase11-ancillary-election-consent -- 'app/**' 'lib/**' 'db/migrations/**'
  → 219
```

Pathspec: `'app/**' 'lib/**' 'db/migrations/**'`. Canon tip at measurement time: the tip as of 2026-12-28 (migration terminus 0287). Independent reproduction will yield different counts at later tips — the measurement is tip-relative, and the certification-time disclosure block must be re-measured at the certification-time tip, not copied from these numbers.

## Implications honestly registered

1. The pathspec excludes `scripts/`, `tests/`, `components/`, and schema-adjacent files outside `db/migrations/` — the true divergence is somewhat larger than reported. The undercount direction is conservative for the disclosure's purpose (it cannot overstate divergence), but the artifact should have said so.
2. Species absorbed: precision-without-provenance joins this lane's registered species list. Measurements cited in certification-adjacent artifacts must carry their reproduction command — the same standard this lane applied to others' negative claims (byte-proof not trust) applied to its own quantitative claims.
