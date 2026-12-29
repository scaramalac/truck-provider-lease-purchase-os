# Orphan-Branch Analysis — Merge-Train Input for Noe — 2026-12-29

Lane: code-health, mission item 3 (consolidation support). Method: `git rev-list --count`
ahead/behind vs origin/main across all 301 non-archive remote branches (12-29 ~07:30Z).
Caveat: gh unauthenticated on this host — branch staleness is the merge-train-relevant signal;
PR open/closed state not visible from here and should be cross-checked before acting.

## Headline census

- **301 non-archive branches; 212 fully merged** (zero commits ahead of main) — deletion
  candidates modulo branch-protection hygiene; the archive/ prefix convention already exists
  for retirement, so zero-ahead branches are pure noise in the active namespace.
- **89 branches carry unique commits.** They stratify cleanly into four cohorts.

## Cohort A — mega-divergent working lines (NOT orphans, verify before any action)

| branch | ahead | behind | last |
|---|---|---|---|
| compliance/phase11-audit | 778 | 6814 | 12-24 |
| rob/lane-evidence | 695 | 18509 | 12-28 |
| devin/g1-domain-contract-v02-hardening | 63 | 17180 | 12-22 |
| lane-evidence/product-engineer | 25 | 3629→17180 | 12-24 |

The two lane-evidence lines are evidence-only texture — expected divergence, never merge-train
cargo. compliance/phase11-audit at 778-ahead is either a de-facto integration line or the
largest consolidation question in the fleet; it needs owner adjudication, not garbage collection.
devin/phase11-ancillary-election-consent (this lane's line) is 20 ahead / 3 behind — current.

## Cohort B — stale small-content orphans (the merge-train decision cargo)

Small ahead-count, huge behind-count, stale by 5-17 days. Merge cost is dominated by drift,
not content. Recommended disposition: salvage-evaluate the diff (small), then close-not-merge
unless content is load-bearing — rebasing 9-18k commits of drift onto 2-9 commits of content
is never the economical path; reimplementation on current canon is cheaper if the content matters.

| branch | ahead | behind | last | note |
|---|---|---|---|---|
| devin/1797150000-pilot-rollout-drill | 10 | 18790 | 12-13 | |
| devin/1770000000-pilot-operations-drill | 9 | 18790 | 12-13 | |
| devin/pluto-test-isolation-repair(-mainline) | 7+6 | ~10k | 12-21/22 | pair, same content family |
| devin/1797107000-phase18-saas-foundations | 6 | 18922 | 12-12 | |
| devin/1797107430-operations-business-systems | 6 | 18790 | 12-13 | |
| qa-f2-seed-expansion | 8 | 10982 | 12-21 | |
| rob/fix-validation-guards(-hardening) | 3+5 | 18693/18623 | 12-14 | pair, hardening likely superset |
| devin/1797109185-independent-assurance-register | 4 | 18922 | 12-12 | |
| devin/1797165369-runtime-conformance-harness | 4 | 18653 | 12-13 | |
| rob/fix-0230-permission-resolution | 3 | 18693 | 12-14 | possibly superseded by AP-W2 provisioning |
| devin/run3-track-a-signing-validation-repair | 4 | 13339 | 12-20 | |
| six 2-ahead branches (pat/rob/devin 12-12..12-27) | 2 | various | | cheapest salvage evaluation |

**AP-W2 supersession flag**: several 12-12..12-14 fix branches (permission-resolution,
validation-guards) address planes the AP-W2 wave just repaired structurally. Their content is
very likely superseded — diff-evaluation should check supersession FIRST before any salvage
investment; a superseded branch is close-not-merge regardless of content quality.

## Cohort C — recent active (NOT orphans)

12-26..12-28 activity, ahead-counts modest: software-factory/w9-proration-rounding (20/3629),
devin/fixture-plane-snapshot-fidelity (14/698), devin/finding1-stepup-role-axis-repair,
devin/r12-pe1-export-grant, oc-lp* worker branches. The oc-lp* branches are throwaway worker
output lanes (cf. worker-output-corruption genus artifact #85) — hygiene note: worker branches
should be deleted after their content lands; they currently linger.

## Cohort D — zero-ahead noise

212 fully-merged branches. Fleet hygiene input: bulk-archive them; the active branch namespace
is 4x noise-to-signal, and every merge-train enumeration pays the filtering cost.

## Lane availability

The ahead-diffs for cohort B are small (2-10 commits). If Noe wants diff-content evaluation
rather than just topology, the lane can produce per-branch content summaries on request —
the topology says the evaluation is cheap; the drift says most answers will be close-not-merge.
