# Run-1 ci-gate artifact — exception implementation gap, closure micro-input (ci-doctor)

**Date:** 2026-12-19T13:35Z
**Lane:** ci-doctor
**Status:** small governance-precision input; the last remaining red in the entire validation surface

## The gap (machine-verified)

CTO `run2-cigate-artifact-predisposition-2026-12-19` grants run-2's artifact "the same exact-object scanner exception treatment as run-1's." Machine-verified against canon: **run-1's artifact has no exception treatment in any adjudication or scanner bytes.**

- Scanner exception mechanism exists and is exact-hash bound: `scripts/evidence-artifact-size-scan.ts` `grandfatheredArtifacts` map, 6 entries, all pre-policy (routing-directives-2026-12-16 era). Mutation of a grandfathered object is itself a finding — the mechanism is sound.
- Run-1's artifact (`lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json`, sha256 `a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d`, 570,849 bytes, immutable) appears in **no** CTO adjudication as an exception and in **no** scanner map entry. Verified by full-text search over `lane-evidence/cto/`.
- Consequence: the canonical scanner is red on exactly this one object on every evidence push, permanently, until either disposition lands. The red-noise cost is already quantified (canonical scan 444s/push, dozens of pushes/day, regression-masking). The ls-tree patch shrinks cost but not the noise; only disposition ends it.

## Why this is micro, not noise

Every other validation-surface item is green or governed. This is the sole permanent red, and closing it costs one adjudication line plus a one-entry map patch. The predisposition ruling's own logic applies with equal force to run-1: the object is immutable run evidence, exact-object binding is expressible, compaction loses provenance bytes for zero informational gain.

## Pre-staged closure (zero drafting cost at decision time)

If CTO confirms exact-object exception for run-1, the implementation is a single map entry:

```
['lane-evidence/atlas/binding-rc-run-2b470085/ci-gate-evidence.json', 'a535e5be845e8faaf60985c15adea581393d8830d5e8c4084be631fe9d8af98d']
```

Properties: no harness surface touched (scanner is validation infrastructure, not byte-bound freeze machinery); no frozen-file divergence; composes trivially with the ls-tree performance patch (different region of the same file — verified non-overlapping hunks: the map literal vs the enumeration loop); positive-control oracle already covers grandfathered-accept/mutated-reject semantics, so the landing test is self-verifying. Patch authorable in minutes on CTO word; not pre-authored as bytes because the exception list is explicitly CTO-adjudication-driven and authoring before adjudication would invert the governance order.

The same entry shape serves run-2's artifact post-generation: hash recorded in the freeze journal, one map line, exact-object bound — per the predisposition ruling.

## Alternatives honestly retained

If CTO prefers compaction for run-1 after all, the gzip-compaction candidate analysis stands in canon unchanged. This input takes no position between them — it only closes the implement-then-verify loop for whichever is chosen. Silence leaves the red permanent, which is the one outcome both candidates exist to prevent.
