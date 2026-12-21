# Code Health — orphan PR independent verification input (consolidation support)

**Date:** 2026-12-17 ~02:30 UTC
**Assignment:** CTO V5 workstream 3 — orphan PR analysis input for Noe's merge-train plan.
**Method:** independent pure-git verification against pinned integration tip `c9f0c01e6f4b0dfaf2d0f48382c0d7c1f44f8242`, executed BEFORE reading Noe's machine table (`orphan-adjudication-2026-12-17.json`), then cross-checked against it. No titles used as evidence; all claims verified by `git merge-base --is-ancestor`, blob SHA-1 comparison, and content diff.

## Verdict

**All nine CLOSE-AS-SUPERSEDED dispositions in Noe's table are independently corroborated as safe.** One closure (#114) carries a security-significant nuance documented below — verdict stands, but the closure rationale should cite the adjudicated widening so the narrower variant is never resurrected as "stricter". One evidence-citation imprecision in the original merge-train plan (#136 lineage) is corrected below; the verdict is unaffected and is in fact strengthened by blob-level proof.

## 1. Ancestor matrix — exact independent match

`git merge-base --is-ancestor <head> c9f0c01` executed for all nine heads:

| PR | head | ancestor of integration | matches Noe |
|---|---|---|---|
| #42 | `f2ebb40c` | no | yes |
| #44 | `c30953c4` | **yes** | yes |
| #55 | `e7ee76e9` | no | yes |
| #72 | `683c1482` | no | yes |
| #77 | `f41b0373` | **yes** | yes |
| #105 | `121146da` | **yes** | yes |
| #114 | `14ac5ccc` | no | yes |
| #132 | `2836d4e6` | no | yes |
| #136 | `3b984583` | no | yes |

For #44/#77/#105 ancestry alone disposes: the exact head commits are inside integration history; closing loses nothing.

## 2. Byte-identity matrix vs integration tip (independent reproduction)

Per-file blob SHA-1 comparison at PR head vs integration tip:

| PR | byte-identical | evolved | absent at integration | matches Noe counts |
|---|---:|---:|---:|---|
| #42 | 8 | 8 | 0 | yes exactly |
| #44 | 0 | 1 | 0 | n/a (ancestor) |
| #55 | 0 | 1 | 0 | yes |
| #72 | 2 | 0 | 0 | yes |
| #77 | 2 | 2 | 0 | n/a (ancestor) |
| #105 | 2 | 5 | 0 | yes |
| #114 | 0 | 2 | 0 | yes |
| #132 | 1 | 5 | 0 | yes |
| #136 | 1 | 5 | 0 | yes |

Zero files absent at integration across all nine PRs — no orphan carries any path that integration lacks entirely.

## 3. Per-PR deeper findings beyond the machine table

**#55 — rescue provenance verified in document text, not just blob presence.** Integration's `docs/INDEPENDENT_ASSURANCE_REGISTER.md` line 5 states verbatim: "Rescue source: unmerged PR #55 branch/head `e7ee76e91bcc178402370ac2ffda34b7d2ed83d5`" and line 12 confirms "The original PR #55 text is preserved verbatim in Appendix A." Content preservation is explicit and auditable.

**#72 — byte-identical despite non-ancestry.** Both files (`lib/operations/pilot-rollout.ts`, `tests/unit/operations-pilot-rollout.test.ts`) are byte-identical at integration tip even though head `683c1482` is not an ancestor — content was re-applied through the integration line. Nothing to rescue.

**#136 — evidence-citation correction (verdict unaffected, strengthened).** The merge-train plan states "integration history contains the correction lineage (`3b98458`/`29af538`)". Precise facts: `3b984583` itself is **NOT** in integration history (`git rev-list c9f0c01` membership count 0, corroborated by the ancestor check). `29af538`, `5a31b94`, `f08ffd3` **are** in history. Critically, `29af538` ("Correct runtime conformance management reference evidence") carries **byte-identical blobs** to #136's head for the harness core: `scripts/check-runtime-conformance.ts` blob `a721df1d1f19ee25b3c7c33142aea257bdd9c262` and `scripts/runtime-conformance-harness.ts` blob `4c940e0b4bd579e4be74550648753b5b6d3c32e1` are identical in both trees. Content absorption is proven at blob level; the mechanism was content re-application, not commit ancestry. `scripts/check-runtime-conformance.ts` remains byte-identical at current integration tip.

**#114 — the one security-significant closure; verdict stands with a rationale requirement.** `0230_auth_control_plane_forced_rls.sql`: PR head 262 lines, integration 268 lines, 25 lines unique to the PR head. Diff inspection shows the divergence is a **deliberate doctrine widening**, not content loss: the PR head grants the management reference-read policy on `roles` only; integration extends the same select-only policy shape to all three RBAC reference tables (`roles`, `permissions`, `role_permissions`) via loop, with matching validation blocks and exclusivity checks. This corresponds to the CTO's RBAC reference-read doctrine adjudication (`lane-evidence/cto/rbac-reference-read-doctrine-adjudication-2026-12-16.md`). **The integration version is more permissive, not less.** Closure rationale should cite the adjudicated widening explicitly, because the narrower roles-only variant must never be resurrected later under the mistaken theory that stricter is safer — the three-table reference read is sanctioned doctrine. Recommend Security concurrence on the close for exactly this reason; the forced-RLS surface is auth-control-plane critical.

**#42 — conflicting, all content represented.** 8 byte-identical + 8 evolved, zero absent. The conflicting paths (`ci.yml`, `.gitignore`, `migration-identity`, `release-workflow-outcomes`, `route-inventory`, `package.json`, `release-candidate-audit`, `phase12-traceability.test`) exactly match Noe's evolved set. Merging the stale head would resurrect pre-evolution content — close, never merge.

**#44, #77, #105** — trivially safe (ancestor).

**#132** — superseded by the same correction lineage as #136; core harness script byte-identical at integration; harness files evolved further. Safe.

## 4. Input to CTO decision

All nine closures are supported by independent exact evidence. Recommended closure ordering: #44/#77/#105 first (ancestor-trivial), then #55/#72/#132/#136 (content-verified), then #42 (content-verified, conflicting), with #114 closed last pending Security concurrence on the widening-aware rationale. No REWORK-ONTO-INTEGRATION or MERGE-CANDIDATE reclassification is indicated by any evidence found.
