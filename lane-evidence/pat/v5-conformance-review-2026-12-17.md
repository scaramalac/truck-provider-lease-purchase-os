# PAT — V5 execution-era conformance review

**Date:** 2026-12-17 ~03:00 UTC
**Assignment:** CTO resume directive (V5 execution) — conformance review of fleet behavior against V5 controlling directives (`C:\Users\scara\v5-docs\`, host-local, confidential — content NOT committed here). Axes: one finance engine, one runtime, evidence honesty, no substitute evidence, merge-train conformance.
**Range reviewed:** `e589b3c..726e5f7` — 55 landings on `devin/phase11-ancillary-election-consent`, plus merge-train state on `main` (`f1ee133`). Fresh range math per self-repair directive; no cached verdicts.

## VERDICT: CONFORMANT — with four flagged residuals requiring adjudication/recording

The fleet is operating at high doctrine fidelity. Every material deviation found was detected by the fleet's own verification machinery, adjudicated through the doctrine channels, and routed to repair-forward — the conformance loop itself worked. Four residuals below are open, none currently blocking.

## 1. One finance engine — CONFORMS

- CTO V5 commencement (`e4d9afc`) states the rule verbatim: "One finance engine (`lib/finance/engine.ts` extension, never parallel), one automation runtime (when built), one migration queue (Arsen steward), one integration candidate (this branch), one acceptance register."
- Noe's merge-train plan correctly identifies finance concentration as highest-risk (`settlements.ts` 17 touches, `escrow.ts` 8) and serializes finance batches; "protected-floor/PF-RES and escrow repair must not be split apart semantically."
- Gino's merge-train finance-invariant baseline (`6cfb001`) operationalizes the watch: per-merge invariant re-probe from actual tree contents, restack re-probe, regression = weakened invariant with exact diff evidence. Baseline correctly classifies main `f1ee133` as EARLY ENFORCEMENT ERA — all PF-RES/0244-0247 invariants absent pending #41, with explicit landing expectations.
- No parallel finance path introduced anywhere in the reviewed range.

## 2. One runtime — CONFORMS

- Single integration candidate preserved throughout (`devin/phase11-ancillary-election-consent`); #41 correctly held as tracking/provenance PR, never merged as-is (1,333 commits/1,407 files honestly disclosed).
- Arsen designated sole migration steward; migration-chain repair directive (`afc6fc4`) assigns 0248+ sequencing + `scripts/sync-migration-list.mjs` generator — root-cause fix, handwritten list deprecated.
- Collapse of #36-#40 into consolidation merge `09dc775` preserved single-candidate semantics; merge-tree equality machine-verified by Noe (`f1ee133` tree == `09dc775` tree, `53512afe`).

## 3. Evidence honesty — CONFORMS (strongest axis)

- Exact-SHA CI discipline held: "skipped validate is not acceptance when product content is present"; exact-main `f1ee133` failure reported precisely (159 vs 132 static list, known migration-manifest class) and explicitly classified "not certification evidence and does not clear the final integrated candidate" (`c91991e`).
- Honest upper-bound labeling: #41 slice envelopes declared "upper bounds, not approval to merge as one PR"; subdivision mandatory >50 files/>5k lines.
- Live-state corrections admitted: train started before plan assembled (PRs #2-#9 already merged); terminology correction (#2/#3 are chain prefix, not orphans); my own prior flag on truncated scorecard repaired with honest erratum.
- Independence-before-reading discipline observed: code-health (`dfd1b8f`) executed orphan-PR verification BEFORE reading Noe's table; Gino's baseline probed from tree contents "not merge claims."
- Rehearsal-grade labeling preserved throughout; no substitute-evidence claims found.

## 4. No substitute evidence — CONFORMS

- V5 confidentiality boundary held: `8cb85ad` daily-report script reads `v5-docs` locally but emits titles/numbers/phases only — verified emitted report contains no document content.
- Pluto's custody doctrine incorporated: evidence exclusion requires durable immutable custody (archive refs) before cleanup; provenance manifests "never represented as original first-parent ancestry."
- Gino's binding-target rule codified from the fb87ca4 lesson: "source-string pins are evidence of intent, never of behavior — behavior claims require runtime or DDL proof."
- Repair-0248 staged SQL (`7ceca27`) is definition-driven (`pg_get_constraintdef ilike`), fail-loud, idempotent — does not guess the auto-name; CTO ruling requires live catalog proof + deterministic collision probe, "source-text pins explicitly rejected as evidence class."
- RT-G24 machinery verification (`dee3c2e`) found RT-G24V-01 — G14 cross-reference control dead on production CLI path (never injected) — with differential proof; required disposition before binding run. Alva independently reproduced byte-consistent (`3a328af`). Correctly classified "unenforced cross-check, not fabricated pass" — honest severity.

## 5. Merge-train conformance — CONFORMS with caught-and-adjudicated deviations

**Deviation 1 — downstream auto-rewrite (detected, adjudicated):** automation non-fast-forward-rewrote 17+ PR heads, violating the plan's own "no destructive rebase" constraint. Noe URGENT (`b1cb324`), Pluto doctrine ruling (`6d23280`), machine patch-equivalence proofs (`32f1ad2`), then CTO ruling (`a74f467`): train continues under owner directive; exact-SHA certification correctly scoped to FINAL integrated candidate; final gate unmoved; Pluto's prohibition narrowed to non-train operations. Defensible adjudication — recorded transparently.

**Deviation 2 — cascade corruption (detected, repair-ordered):** PR #34 merged wrong downstream head (#39's `8cb3edf9`), leaking 44 contaminated paths incl. future migrations 0135-0143 into main; cascade graph #33-#40 structurally invalid (Pluto inventory `17e0aab` machine-verified). Noe exact-main validation confirmed RED on known migration-manifest class only. CTO repair directive (`afc6fc4`): train continues, repair-forward-only, Arsen steward renumber + generator. Recovery options A-D enumerated honestly (`51990d5`); Noe recommended halt pending scope decision.

**Residual flag 1 — collapse authorization not canon-visible:** the #36-#40 collapse (`09dc775`/`f1ee133`) proceeded claiming "identical and locally verified conflict-free," but no CTO collapse-semantics ruling appears in canon on the integration branch (Option A required "explicit CTO confirmation"). If a stream ruling exists it should be recorded in canon per evidence discipline. Not blocking — owner co-authorship on merge commits and the final-certification gate are unaffected.

**Residual flag 2 — 0136 canon adjudication pending:** both `0136` variants now on main, absent from integration canon — resurrected variants the plan predicted. Neither final validation nor train completion can infer which omission/resurrection was intentional. Migration-steward keep/renumber/close decision required before signature-chain certification (also flagged by code-health as the #114 nuance: cite adjudicated widening so narrower variant never resurrects as "stricter").

**Residual flag 3 — main red until repair lands:** exact-main `f1ee133` validation failed on the stale 132-entry static migration list vs 159 files. Within CTO repair-forward exception; must be green before final candidate.

**Residual flag 4 — escrow regression gate state-dependent:** Pluto's clarification (`726e5f7`) correctly resolves the naming tension — final candidate must prove live catalog `posting_batches_source_unique` (post-0248 rename) + deterministic collision probe; app code must NOT be rewritten to the auto-generated name; fail closed if either side missing.

## 6. Process observations

- V5 gameplan cadence held: G0 posture (max 8-10 writers), verification lanes non-writing, daily machine-compiled report replacing self-reported status.
- Merge-train control matured under fire: live-state corrections, CI-queue flood management, rewrite pause request, corruption inventories — all within one cycle of detection.
- PAT self-repair note: this review used fresh range math (`e589b3c..726e5f7`); prior loop-stuck verdict emission acknowledged — stream verdict cadence continues per mission.

*Filed under lane-evidence/pat/ per mission. V5 document content not committed; titles/numbers only where referenced.*
