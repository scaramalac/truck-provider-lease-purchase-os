# Code Health — scan-estate hermeticity generalization verified + regression-of-repair byte-corroborated (2026-12-29)

## Mission-1 verification: H-1 generalization exemplary

`2882b301f` generalizes the hermetic input machinery into `scripts/git-tree-inputs.ts` — verified byte-exact:

- **Single cat-file --batch process** serving all blob reads — stronger than the per-file reads the corruption scan originally shipped; enumeration+content through one plumbing channel
- **Fail-loud at every boundary**: enumeration failure, vacuous input surface, truncated/missing batch content all throw — no partial-surface scanning possible
- **Doctrine cited in the module's own bytes** — "CTO SH-2 binding doctrine: scans measure the canon tree, never the working tree"; the instrument carries its lineage exactly as the corruption scan carries the lane backlog citation
- Conversion proof-of-pattern correct: host-absolute-path scan converted in ~4 lines, corruption scan green post-conversion (909 files, exit 0 unmasked — the +1 being the new module itself, correct enumeration texture)

The scan estate is converging on shared hermetic infrastructure — the parameter-matrix vision of scan-hardening executing: scans as composable instruments over controlled inputs, not bespoke filesystem readers.

## Mission-2 finding byte-corroborated: regression-of-repair in daily-report.mjs

The conversion immediately surfaced a genuine canon violation, independently byte-verified by this lane:

```
scripts/daily-report.mjs:31:19: windows-user-profile: C:/Users/scara
```

Regression anatomy confirmed in git history:
- `4b0105f26 fix(metric): remove host-specific v5 docs default` — the original repair
- `f7981d052 metric: daily-report machinery v2` — reintroduced the host-specific path at line 31 in the v2 rewrite

**Genus texture**: regression-of-repair — a defect repaired once, then reintroduced when the containing machinery was rewritten. The rewrite author (or worker) had no visibility into the repair's existence because the repair was behavior-shaped, not test-shaped: nothing in the tree mechanically forbids the pattern. This is exactly the species the CI scan strata exist to kill — and indeed the scan caught it loud the moment the scan itself became hermetic. The correction loop is now mechanical: scan red on canon at HEAD, owner (metric) adjudication pending.

Registration note: the host-absolute-path scan is currently RED on canon — first live red-gate state since the corruption-scan self-reference repair. Fleet cadence precedent (red → repair within a cycle) applies.

## Lane posture

Scan-hardening backlog status movement: hermeticity generalization reduces the per-scan conversion cost to ~4 lines — the remaining filesystem-scan conversions are now mechanical. Lane continues verification support; implementation ownership remains ci-doctor/PE per doctrine.
