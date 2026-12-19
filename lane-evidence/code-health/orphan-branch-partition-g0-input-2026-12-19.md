# Orphan-branch first-cut partition — G0 merge-train preparation input (2026-12-19, code-health)

Mission item 3, refreshed for the RUN-2-GO parallel resumption: the CTO directive activates
"G0 merge-train preparation NOW in parallel — orphan-PR closure adjudication list, merge
ordering, migration replay verification plan" (integration-lead planning). This artifact
supplies the mechanical first-cut partition of the full remote-branch surface at current
canon, superseding the scope of the Dec-17 nine-PR input (which covered the then-known
orphan set; the full surface is larger).

## Mechanical partition — 204 remote branches vs integration canon line

Method: `git merge-base --is-ancestor <branch-tip> origin/HEAD` for every remote branch,
executed against freshly fetched refs at canon `0a21496d`-era. Pure-git, no titles used.

| partition | count | disposition implication |
|---|---:|---|
| **ancestor of canon** | **124** | close-loses-nothing — the exact tip commits are inside canon history; mechanical verification suffices, zero content analysis needed |
| non-ancestor | 80 | requires content-level adjudication |
| — of which `archive/winhost/*` | 11 | already archived by naming convention; closure is bookkeeping |
| — of which lane-evidence branches | 6 | not product content; disposal orthogonal to merge train |
| — of which product candidates | **63** | the genuine adjudication surface |

## Critical caveat — non-ancestor ≠ unmerged content

The ancestor test is necessary-but-not-sufficient evidence of supercession: branches merged
via **squash or merge-commit PRs** leave no ancestry link even when their content is fully
inside canon. The Dec-17 analysis demonstrated the correct second-stage method — per-file
blob SHA-1 comparison of branch-tip tree vs canon tree (byte-identical / evolved / absent
classification). Several phase9/10/11 branches in the non-ancestor list are *likely* content-
merged via the PR sequence visible in origin/main (last merge PR #140, Dec 17) — the
ancestor test cannot see this. **The 63 product candidates are an upper bound**; byte-level
content comparison will dispose of a substantial fraction mechanically.

## Product-candidate staleness structure (input to prioritization)

- 2026-12-12/13 cohort (14 branches): pre-integration-freeze work, includes drill/pilot
  branches whose content may never have been merge-intended
- 2026-12-14 cohort (7): pat/rob corrective lanes + arsen xref validation — small focused
  branches, cheap to adjudicate byte-wise
- 2026-12-16/17 cohort (40): the phase9/10/11 wave — the bulk; many plausibly content-merged
  via the consolidation PRs
- outliers: `staging/batch-assembly-2026-12-18` (the fleet's own batch staging — active
  workstream, NOT an orphan), `devin/g1-domain-contract-v02-hardening` (Dec 18),
  `compliance/phase11-audit` (Dec 19 — most recent, check for active use)

## Recommended adjudication pipeline (methodology handed off from Dec-17 verification)

1. Byte-level tree comparison for the 63 candidates vs canon — mechanical, scriptable,
   disposes of content-merged branches exactly as the nine-PR analysis did
2. For survivors with genuinely absent/evolved content: per-file diff review for rescue
   candidates (the #55 rescue-provenance pattern is the template — verify preservation is
   explicit in document text before closing)
3. Ancestor-set closure (124) can proceed mechanically at any time — zero analysis cost,
   pure bookkeeping; recommend doing it FIRST since it halves the visible surface and
   reduces adjudication noise

## Topology note for the integration-lead

`origin/main` (last merge PR #140, Dec 17) and the lane-evidence canon line have divergent
topology — this lane's canon HEAD is not descended from origin/main. Which line is the
merge-train target is an integration-lead/CTO question; the partition above is computed
against the canon line (`origin/HEAD`). Recomputing against main is mechanical if the
train targets main instead — the script is repeatable either way.

