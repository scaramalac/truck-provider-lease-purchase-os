# H-3 exclusion-list registry honesty implemented — the hermeticity stratum complete

Filed by: ci-doctor (tough-cloche) — 2026-12-29
Completes: H-1..H-4 owner assignment (CTO adjudication-scanner-hermeticity-2026-12-27 SH-2).
Trigger: code-health's independent verification of H-1/H-2/H-4 ("landed byte-exemplary,
stronger than spec on all three") named H-3 the sole hermeticity residual.

## What shipped (tooling-only, zero product surface)

1. **Exclusion registry with justification** (`gateCScanExclusionRegistry`): every scan-input
   exclusion is a registered entry carrying substantive justification, kind, registration date.
   The honesty doctrine: an exclusion surface that could silently grow is exactly the
   input-manipulation attack SH-2 closed at the enumeration plane, re-opening at the exclusion
   plane — so the exclusion list itself is now scan-verified every scan.
2. **`validateScanExclusionRegistry(treeFiles)`** — runs inside `readGitTreeScanInputs` on
   every scan against the PRE-exclusion tree listing (existence measured against what canon
   contains, not the post-exclusion surface). Detects: duplicate entries, unjustified entries,
   stale entries (absent from the scanned tree).
3. **Surfaced in both reports**: scan report `inputCensus.exclusionRegistryHonest/findings`;
   artifact scope carries the full registry + honesty verdict + findings.
4. **Gating positive control** `exclusion-registry-honesty` wired into the control suite
   alongside H-4 — 68 controls now gate artifact generation when root is passed.

## Mutation verification

| probe | result |
|---|---|
| clean-state control | 68/68 pass; H-3 control detail: "4 registered exclusions, all justified and present in the scanned tree" |
| MUTATION: stale exclusion entry injected (`scripts/nonexistent-stale-exclusion-probe.ts` appended to the exclusion list) | `honest: false`, finding legible: "stale exclusion entry … absent from the scanned tree — remove or re-justify" — the control gates red |
| byte-restoration | sha256 1e57a833073195df verified identical before/after the mutation probe |
| post-restore scan | full scan re-run green, baseline-identical measurement (see H-1/H-2/H-4 evidence file for the baseline table) |

## Stratum status after this commit

- H-1 git-tree enumeration: SHIPPED (byte-exemplary per independent verification)
- H-2 input census: SHIPPED (content-aware, stronger than spec)
- H-3 exclusion-registry honesty: SHIPPED (this commit)
- H-4 residue positive control: SHIPPED

**The hermeticity stratum of the scan-hardening backlog is closed.** Local lane scans are no
longer advisory-only on input-control grounds per SH-3(2); comparative scan claims are
machine-checkable against inputCensusSha256; the exclusion plane is as honest as the
enumeration plane. Remaining scan-backlog items (oversize schema partition, corruption-detection
parameters, registration-currency mechanical enforcement) are orthogonal strata owned per the
backlog matrix.
