# Noe — V5 G0 PR consolidation and merge-train plan

**Time:** 2026-12-17 ~00:10 UTC  
**Assignment:** CTO V5 G0 consolidation lead; seat 01 integration lead.  
**Machine inventory:** `lane-evidence/noe/v5-g0-pr-dag-inventory-2026-12-17.json` contains exact full SHAs, ahead/behind counts, exact three-dot file lists, migration IDs, and exact overlapping-path arrays for every open/merged PR in scope.

## 0. Live-state correction

The train has already started while this plan was being assembled:

- PR #2 merged at 2026-12-17 00:00:50 UTC, merge commit `deac482ae0cb9d8cc2a524a5cc61e4f9ce0dee4e`.
- PR #3 merged at 00:01:49 UTC, merge commit `31cc4d58141e306a8a7095257be484480af7127a`.
- PR #5 merged at 00:02:17 UTC, merge commit `4e59d8e1aef183b44842e85152db09d0a605b7dc`.
- `main` therefore advanced from stale `025e2d2cd1f778920527187398831e55b19dff47` to `4e59d8e1aef183b44842e85152db09d0a605b7dc`.
- `main` validation at `4e59d8e` subsequently completed green. CTO stream then confirmed that Stan explicitly ordered immediate merge execution and that the automated bottom-up train was CTO-authorized. PR #6 merged at `7c7557e762bb48e0ec3197dfbcf87e6c108b00dd`, #7 at `53576035e01d81a08f81caa38f44c45960b58eba`, #8 at `c8e1d0696b2313b44bb7f18a445c93762ed55e8d`, and #9 at `707dd0a5bc1b85ce8741334ca5dad0614f054961`.
- **Live bottleneck correction at 00:12 UTC:** exact-push validations for merge commits #6–#9 exist but were still queued. Mass base retargeting of downstream PRs triggered a repo-wide pull-request validation queue flood (15 queued PR runs and 4 in-progress PR runs in the sampled top 30). Recommended train control: do not cancel validations indiscriminately; prioritize exact main merge validation and the next candidate's validation, and avoid retargeting/revalidating all downstream PRs simultaneously unless their checks are required.

Terminology correction: the structural chain is 39 PRs only when #2 and #3 are included as the prefix: `main ← #2 ← #3 ← #5 ← … ← #41`. Numerically, #5–#41 alone is 37 PRs. #2/#3 are not true orphans; they are the first two chain segments. The true orphan set is #42, #44, #55, #72, #77, #105, #114, #132, and #136.

## 1. Exact PR DAG snapshot

`ahead/behind` is computed against the PR's nominal base ref at inventory time. `files` is the exact three-dot merge-base-to-head file count. `overlap` is the count of paths that also appear in at least one other scoped open PR; because #41's head is the live integration branch, its overlap is structurally huge. Full exact arrays are in the JSON artifact.

| PR | current/structural base ← head | author/owner | state at snapshot | commits | files | migration IDs | overlap paths |
|---|---|---|---|---:|---:|---|---:|
| #2 | `main` ← `devin/phase9-design-foundation` | app/devin-ai-integration | merged | +11/−0 | 49 | — | 9 |
| #3 | `main` ← `devin/phase9-executive-dashboard` | app/devin-ai-integration | merged | +4/−0 | 11 | — | 5 |
| #5 | `main` ← `devin/phase9-profitability-equipment` | app/devin-ai-integration | merged | +2/−0 | 16 | — | 6 |
| #6 | `main` ← `devin/phase9-contractor-portal-services` | app/devin-ai-integration | mergeable | +11/−0 | 40 | — | 13 |
| #7 | `devin/phase9-contractor-portal-services` ← `devin/phase9-legal-workspace` | app/devin-ai-integration | mergeable | +2/−2 | 21 | — | 6 |
| #8 | `devin/phase9-legal-workspace` ← `devin/phase9-workflow-standardization` | app/devin-ai-integration | mergeable | +1/−0 | 30 | — | 19 |
| #9 | `devin/phase9-workflow-standardization` ← `devin/phase9-final-validation` | app/devin-ai-integration | mergeable | +2/−0 | 24 | — | 14 |
| #10 | `devin/phase9-final-validation` ← `devin/phase10-performance-foundation` | app/devin-ai-integration | mergeable | +1/−0 | 11 | 0098,0099 | 8 |
| #11 | `devin/phase10-performance-foundation` ← `devin/phase10-performance-pipeline` | app/devin-ai-integration | mergeable | +1/−0 | 14 | 0100,0101 | 10 |
| #12 | `devin/phase10-performance-pipeline` ← `devin/phase10-performance-ui` | app/devin-ai-integration | mergeable | +2/−0 | 25 | 0102 | 15 |
| #13 | `devin/phase10-performance-ui` ← `devin/phase10-performance-operations` | app/devin-ai-integration | mergeable | +1/−0 | 13 | 0103 | 11 |
| #14 | `devin/phase10-performance-operations` ← `devin/phase10-performance-analytics` | app/devin-ai-integration | mergeable | +5/−0 | 45 | 0104,0105 | 29 |
| #15 | `devin/phase10-performance-analytics` ← `devin/phase10-rolling-recency` | app/devin-ai-integration | mergeable | +1/−0 | 19 | — | 17 |
| #16 | `devin/phase10-rolling-recency` ← `devin/phase11-legal-foundation` | app/devin-ai-integration | mergeable | +1/−0 | 6 | — | 5 |
| #17 | `devin/phase11-legal-foundation` ← `devin/phase11-legal-rules` | app/devin-ai-integration | mergeable | +1/−0 | 9 | 0106,0107 | 7 |
| #18 | `devin/phase11-legal-rules` ← `devin/phase11-legal-ui` | app/devin-ai-integration | mergeable | +1/−0 | 12 | 0108 | 11 |
| #19 | `devin/phase11-legal-ui` ← `devin/phase11-legal-signature` | app/devin-ai-integration | mergeable | +2/−0 | 28 | 0109,0110,0111,0112,0113 | 21 |
| #20 | `devin/phase11-legal-signature` ← `devin/phase11-execution-gates` | app/devin-ai-integration | mergeable | +2/−0 | 5 | 0114,0115,0116 | 2 |
| #21 | `devin/phase11-execution-gates` ← `devin/phase11-signature-lifecycle` | app/devin-ai-integration | mergeable | +1/−0 | 2 | — | 2 |
| #22 | `devin/phase11-signature-lifecycle` ← `devin/phase11-signing-ui` | app/devin-ai-integration | mergeable | +1/−0 | 16 | 0117 | 15 |
| #23 | `devin/phase11-signing-ui` ← `devin/phase11-legal-exports` | app/devin-ai-integration | mergeable | +3/−0 | 8 | 0136 | 7 |
| #24 | `devin/phase11-legal-exports` ← `devin/phase11-lifecycle-operations` | app/devin-ai-integration | mergeable | +1/−2 | 9 | — | 9 |
| #25 | `devin/phase11-lifecycle-operations` ← `devin/phase11-security-identity-hardening` | app/devin-ai-integration | mergeable | +1/−0 | 3 | — | 3 |
| #26 | `devin/phase11-security-identity-hardening` ← `devin/phase11-signature-rls-proof` | app/devin-ai-integration | mergeable | +1/−0 | 2 | — | 2 |
| #27 | `devin/phase11-signature-rls-proof` ← `devin/phase11-webhook-intake-hardening` | app/devin-ai-integration | conflicting | +1/−0 | 9 | 0118,0119,0120 | 6 |
| #28 | `devin/phase11-webhook-intake-hardening` ← `devin/phase11-review-security-corrections` | app/devin-ai-integration | mergeable | +1/−0 | 8 | 0121 | 7 |
| #29 | `devin/phase11-review-security-corrections` ← `devin/phase11-webhook-closure-corrections` | app/devin-ai-integration | mergeable | +1/−0 | 18 | 0122,0123,0124,0125,0126 | 13 |
| #30 | `devin/phase11-webhook-closure-corrections` ← `devin/phase11-contract-rendering-injection` | app/devin-ai-integration | mergeable | +1/−0 | 5 | — | 5 |
| #31 | `devin/phase11-contract-rendering-injection` ← `devin/phase11-document-access-hardening` | app/devin-ai-integration | mergeable | +1/−0 | 17 | 0127 | 16 |
| #32 | `devin/phase11-document-access-hardening` ← `devin/phase11-export-governance` | app/devin-ai-integration | mergeable | +1/−0 | 10 | — | 10 |
| #33 | `devin/phase11-export-governance` ← `devin/phase11-contractor-portal-boundary` | app/devin-ai-integration | unknown | +7/−0 | 14 | 0128,0129,0130,0131,0134 | 8 |
| #34 | `devin/phase11-contractor-portal-boundary` ← `devin/phase11-output-download-hardening` | app/devin-ai-integration | unknown | +6/−3 | 25 | 0132,0133 | 21 |
| #35 | `devin/phase11-output-download-hardening` ← `devin/phase11-signature-concurrency-hardening` | app/devin-ai-integration | unknown | +5/−2 | 12 | 0135,0136,0137 | 8 |
| #36 | `devin/phase11-signature-concurrency-hardening` ← `devin/phase11-mutation-idempotency-identity` | app/devin-ai-integration | unknown | +2/−1 | 14 | 0138 | 9 |
| #37 | `devin/phase11-mutation-idempotency-identity` ← `devin/phase11-mutation-idempotency-payments` | app/devin-ai-integration | unknown | +4/−1 | 8 | 0139 | 7 |
| #38 | `devin/phase11-mutation-idempotency-payments` ← `devin/phase11-legal-generation-immutability` | app/devin-ai-integration | unknown | +3/−1 | 7 | 0140 | 6 |
| #39 | `devin/phase11-legal-generation-immutability` ← `devin/phase11-document-upload-idempotency` | app/devin-ai-integration | unknown | +3/−2 | 11 | 0141,0142,0143 | 7 |
| #40 | `devin/phase11-document-upload-idempotency` ← `devin/phase11-evidence-approval-primitives` | app/devin-ai-integration | unknown | +5/−0 | 22 | 0144,0145,0146,0147,0148,0149,0150,0151,0152,0153,0154,0156,0157,0158 | 5 |
| #41 | `devin/phase11-evidence-approval-primitives` ← `devin/phase11-ancillary-election-consent` | app/devin-ai-integration | unknown | +1333/−0 | 1407 | 0027,0159,0160,0161,0162,0163,0164,0165,0166,0167,0168,0169,0170,0171,0172,0173,0174,0175,0176,0177,0178,0179,0180,0181,0182,0183,0184,0185,0186,0187,0188,0189,0190,0191,0192,0193,0194,0195,0196,0197,0198,0199,0200,0201,0202,0203,0204,0205,0206,0207,0208,0209,0211,0212,0213,0214,0215,0221,0222,0223,0224,0225,0226,0227,0228,0229,0230,0231,0233,0234,0235,0236,0237,0238,0239,0240,0241,0242,0243,0244,0245,0246,0247 | 165 |
| #42 | `devin/phase11-ancillary-election-consent` ← `devin/phase12-release-audit` | app/devin-ai-integration | unknown | +1/−1181 | 16 | — | 16 |
| #44 | `devin/1797101697-phase12-integration-lifecycle` ← `devin/1797102253-phase12-portfolio-snapshot` | scaramalac | mergeable | +3/−0 | 1 | — | 1 |
| #55 | `devin/phase11-ancillary-election-consent` ← `devin/1797109185-independent-assurance-register` | scaramalac | unknown | +4/−1284 | 1 | — | 1 |
| #72 | `devin/1770000000-pilot-operations-drill` ← `devin/1797150000-pilot-rollout-drill` | scaramalac | mergeable | +1/−0 | 2 | — | 2 |
| #77 | `devin/1797126982-performance-concurrency-evidence` ← `devin/1797128862-performance-scale-fixture` | app/devin-ai-integration | mergeable | +1/−0 | 4 | — | 4 |
| #105 | `devin/1797142300-cut-admin-governed-functions` ← `devin/1797238860-auth-admin-console-projection` | app/devin-ai-integration | mergeable | +1/−0 | 7 | 0229 | 7 |
| #114 | `devin/phase11-ancillary-election-consent` ← `devin/1797161066-auth-rls-prerequisite` | app/devin-ai-integration | unknown | +1/−1055 | 2 | 0230 | 2 |
| #132 | `devin/phase11-ancillary-election-consent` ← `devin/1797165369-runtime-conformance-harness` | app/devin-ai-integration | unknown | +4/−1015 | 6 | — | 6 |
| #136 | `devin/phase11-ancillary-election-consent` ← `devin/1797165369-runtime-conformance-correction-local` | app/devin-ai-integration | unknown | +1/−985 | 6 | — | 6 |

### DAG findings that control the plan

1. **#41 is not a reviewable small PR.** Its head is the live integration branch itself. Against nominal base `devin/phase11-evidence-approval-primitives`, it is 1,333 commits ahead and touches 1,407 files. It contains not only ancillary consent work but also the later closed-PR program, auth control plane, runtime conformance, Phase-12/RC machinery, protected-floor/PF-RES, escrow changes, and lane evidence.
2. **The integration branch is 1,419 commits ahead of old `main`, with 105 merge commits.** The mainline diff at inventory was 1,647 files, about 634k insertions. Most later bulk is lane evidence, not product code.
3. **Several intermediate chain PRs are not clean fast-forward units:** #7 and #24 are 2 behind; #34 is 3 behind; #35 2 behind; #36–#39 each 1–2 behind. #27 is GitHub-conflicting. #33–#41 have unknown mergeability. These cannot be merged mechanically without rehearsal.
4. **Some original PR branch content was not carried verbatim into integration.** Notably #23 adds `0136_legal_audit_export_event_index.sql` and #35 adds `0136_signature_envelope_document_immutability.sql`, but neither file exists at the current integration tip. Literal bottom-up merging could resurrect migration variants that integration later omitted. This must be adjudicated before those segments land.
5. **Current integration migration numbering is not clean:** z-suffix migrations `0158z`, `0181z`, `0204z`; gaps include `0136`, `0155`, `0210`, `0216`–`0220`, and `0232`. There was a historical duplicate `0237` in integration history; final tree uses `0237_controlled_export_rate_count_scoped.sql` and `0238_org_scoped_pending_invitations.sql`. `0230_auth_control_plane_forced_rls.sql` was modified five times in first-parent history. Arsen's migration-steward role must disposition these before migration-heavy consolidation batches are treated as final.

## 2. Orphan adjudication

| PR | verdict | evidence | recommended action |
|---|---|---|---|
| #2 | **integrate — already merged** | structural chain prefix, merged into `main` at `deac482` | no orphan action; verify main CI green |
| #3 | **integrate — already merged** | structural chain prefix, merged into `main` at `31cc4d5` | no orphan action; verify main CI green |
| #42 | **close as superseded/content landed in evolved form** | all 16 paths exist at integration; 8 are byte-identical and 8 have evolved integration versions (`ci.yml`, `.gitignore`, `migration-identity`, `release-workflow-outcomes`, `route-inventory`, `package.json`, `release-candidate-audit`, `phase12-traceability.test`); PR is conflicting | close after CTO approval; do not merge stale head |
| #44 | **close as already integrated** | exact head `c30953c4` is an ancestor of integration; only path is `scripts/simulate-lifecycle.ts` | close after CTO approval |
| #55 | **close as rescued/superseded** | integration's `docs/INDEPENDENT_ASSURANCE_REGISTER.md` explicitly identifies PR #55 head `e7ee76e` as rescue source and preserves the original as Appendix A | close after CTO approval |
| #72 | **close as content-integrated byte-identically** | both files (`lib/operations/pilot-rollout.ts`, `tests/unit/operations-pilot-rollout.test.ts`) diff empty against integration even though the original commit is not an ancestor | close after CTO approval |
| #77 | **close as already integrated** | exact head `f41b0373` is an ancestor of integration | close after CTO approval |
| #105 | **close as already integrated** | exact head `121146da` is an ancestor of integration; migration `0229_auth_admin_identity_console_projection.sql` is present | close after CTO approval |
| #114 | **close as superseded/stale** | migration `0230_auth_control_plane_forced_rls.sql` exists at integration in a broader evolved form; PR head is not an ancestor and PR is conflicting | close after CTO approval; do not merge stale migration |
| #132 | **close as superseded** | same runtime-conformance paths as #136; #136 is the correction lane and integration carries further evolved versions; PR is conflicting | close after CTO approval |
| #136 | **close as absorbed/superseded in evolved form** | integration history contains the correction lineage (`3b98458`/`29af538`) plus later remediation (`5a31b94`, `f08ffd3`); current harness differs further | close after CTO approval |

No orphan should be merged as-is. Closing is recommended only after CTO approval; this plan does not execute closes.

## 3. Merge-train proposal

### Binding constraints

- No merge executes without explicit CTO batch approval.
- No destructive rebase or force-push. GitHub base retargeting and non-destructive merge-update commits are allowed.
- One integration candidate remains `devin/phase11-ancillary-election-consent`.
- Every product/migration/test/harness batch must have exact-SHA `scan` and heavy `validate` green. A skipped validate job is not acceptance when product content is present.
- Per-SHA CI concurrency remains load-bearing: push-triggered validation must not cancel in-progress validation for the same SHA.
- Migration batches require Arsen migration-steward signoff; auth/finance batches require Security review; doctrine shape requires Pluto review.
- Escrow repair `0248` and fresh heavy validation must land before any final RC-oriented consolidation is certified. Consolidation planning/early UI batches may proceed only if CTO keeps them independent of the freeze-critical repair.

### Recommended train shape

**Phase T0 — control gate, before any further merge**
1. Confirm CTO authorization for already-merged #2/#3/#5.
2. Wait for exact main validation at `4e59d8e` to go green.
3. CTO approves orphan closures in one batch.
4. Arsen dispositions migration numbering hazards and the omitted `0136` variants.

**Phase T1 — continue the live original chain, #6 through #40**
Use the existing logical PR units because they are already relatively small and dependency ordered:

1. Merge #6 next only after T0 is green.
2. Continue serially in numeric order: #7, #8, #9, #10, …, #40.
3. After every merge, GitHub will normally retarget the next PR when its base branch is merged/deleted. Verify the next diff remains the intended incremental scope before approval.
4. For clean rows, merge as-is. For divergent rows (#7, #24, #34–#39), first run a local rehearsal merge. If stale content conflicts or would resurrect omitted content, do not force-rebase; either make a non-destructive merge-update branch or have CTO re-scope that PR from canonical integration content.
5. Treat #27 as a hard stop until its conflict is rehearsed and dispositioned.
6. Keep batches small: maximum one chain PR at a time for migration/auth/legal-security rows; at most three UI-only rows may be approved as a batch if their file overlap is low and CI is green after each merge.

**Phase T2 — do not merge #41; split it**
#41 must be held open as a tracking/provenance PR, not merged. Replace its effective content with post-#40 consolidation slices built from canonical integration checkpoints. Ordered ancestry was mechanically verified for these checkpoints:

| slice | checkpoint range | intended scope | product-only diff envelope |
|---|---|---|---|
| A1 | `abefef4..d1de54c` | ancillary consent evidence, legacy quarantine, charge blocking through migration 0174 | 29 files +2061/−64 |
| A2 | `d1de54c..5545d4b` | verification chain, independence, reconciliation prerequisites through 0186 | 23 files +1644/−26 |
| A3 | `5545d4b..c578c4b` | activation authority, financial corrections, holds, reversal lineage through 0203 | 29 files +3528/−48 |
| A4 | `c578c4b..0e00a13` | exact reversal/approval/scoped permission closure through 0214 | 17 files +1821/−14 |
| I1 | `0e00a13..06939be` | already-merged parallel assurance/performance/integration/operations slices through runtime privilege 0221 | 77 files +6166/−136; subdivide using closed PR units #43–#62 |
| I2 | `06939be..6f2f533` | diagnostics, correction governance, runtime identity, signing-write isolation through 0224 | 88 files +7701/−593; subdivide using closed PR units #66–#75 |
| I3 | `6f2f533..1c722ba` | auth control plane, audit/session/webhook/identity projections through 0229 | 101 files +13044/−626; subdivide using closed PR units #89–#110 |
| I4 | `1c722ba..6555485` | forced RLS, runtime conformance, fixture-lane/auth hardening through 0233 | 245 files +11879/−1189; must subdivide using closed PR units #111–#139 plus evolved #114 content |
| F1 | `6555485..4e33c75` | purchase settlement/payment linkage 0234 | 9 files +2286/−50 |
| F2 | `4e33c75..bb453b1` | purchase-credit deferred application and adjacent finance/canon work through 0235 | 180 files +11471/−876; subdivide before execution |
| H1 | `bb453b1..548756c` | provider-neutral signature slots, export hardening, invitation scoping, runtime/RC harness through 0238 | 153 product files +15134/−546; subdivide; excludes 336 lane-evidence files |
| H2 | `548756c..ca6a76e` | lifecycle submission/approval identity and admin optimistic concurrency through 0241 | 67 product files +4635/−453; excludes 221 lane-evidence files |
| F3 | `ca6a76e..51ab1cf` | protected-floor waterfall and reconciliation exception gate through 0243 | 65 product files +7984/−334; excludes 83 lane-evidence files |
| F4 | `51ab1cf..237c45d` | PF-RES lifecycle repair, posting activation, final closure through 0247 | 30 product files +4984/−158; excludes 174 lane-evidence files |
| E1 | `237c45d..post-0248 repair tip` | escrow constraint repair 0248, live probe, final RC machinery corrections | TBD; current post-0247 product delta is only 3 files +92/−20, but 0248 is not landed yet |

The large envelopes are **upper bounds**, not approval to merge them as one PR. Any envelope over roughly 50 product files or 5k changed lines must be subdivided along the already-merged closed-PR units or migration/domain boundaries before CTO approval.

### Extraction mechanics, if CTO accepts the path-filtered train

- Never mutate the original PR branches or integration branch.
- Build each consolidation branch from the current accepted train base.
- Materialize the product tree at the exact source checkpoint, excluding `lane-evidence/` and raw `docs/evidence/` artifacts.
- Include a small provenance manifest in the PR: source checkpoint range, exact integration SHA, migration IDs, excluded evidence paths, generator/date, and validation evidence.
- This is not a destructive rebase. It creates new consolidation branches and leaves all source history intact. The tradeoff is that original git ancestry is represented by provenance manifests rather than preserved as first-parent ancestry.
- If Pluto/CTO rule that exact git ancestry must be preserved, fallback is direct cumulative checkpoint merges. That preserves ancestry but imports lane evidence and produces much larger diffs; evidence would then need separate batching or explicit acceptance.

### Lane-evidence disposition recommendation

Exclude `lane-evidence/` and raw evidence artifacts from the product merge train. They are operational fleet canon, not runtime product. Later evidence segments dwarf product changes — for example `bb453b1..548756c` contains 336 lane-evidence files and about 370k inserted lines versus 153 product files and about 15k inserted lines. If CTO requires canon in `main`, use separate evidence-only consolidation PRs after product consolidation, with compressed artifacts and no production validation claims derived from evidence presence alone.

## 4. Conflict-risk inventory

Highest-risk shared or repeatedly mutated paths:

| risk | evidence | train control |
|---|---|---|
| requirements traceability churn | `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md` appears in 22 original chain PR diffs and 33 first-parent integration touches | never text-merge by hand; take canonical checkpoint version and require traceability validation |
| foundation test churn | `tests/unit/database-foundation.test.ts` appears in 18–19 original chain diffs | re-run unit DB suite at every migration batch |
| route inventory churn | `docs/ui-inventory/ROUTE_INVENTORY.md` appears in 10 original chain diffs | regenerate/validate rather than manual merge |
| legal/signature overlap | `lib/legal-workflow/signature-service.ts` appears in 6 original PRs and 10 first-parent touches; legal workflow e2e/unit files overlap heavily | single legal-signature reviewer; no parallel consolidation of signature batches |
| auth/identity overlap | `lib/actions/admin-users.ts` appears in 4 original PRs and 7 first-parent touches; auth control plane spans migrations 0225–0233 | Security review mandatory; forced-RLS/runtime conformance probes required |
| finance engine concentration | `lib/actions/settlements.ts` has 17 first-parent touches; `lib/actions/escrow.ts` 8; `lib/finance/equipment-group-accounting.ts` 5; `lib/finance/engine.ts` 3 | finance batches must stay serial; protected-floor/PF-RES and escrow repair must not be split apart semantically |
| seed fixture churn | `scripts/seed.ts` has 21 first-parent touches | seed-readiness check before any migration batch; canonical seed semantics must be stable |
| migration collision/staleness | duplicate historical `0136` across #23/#35; both absent at integration tip; z-suffix and numbering gaps noted above | Arsen migration steward disposition before migration-heavy train execution |
| #41 structural overlap | 1,407-file diff and overlap with virtually everything | hold #41 as tracking/provenance only; never merge as-is |

## 5. Immediate next actions requested from CTO

1. Preserve exact-commit validation discipline for the already-authorized rapid train; the first control action is CI queue management, not re-approval of #2–#9.
2. Approve or amend the orphan closure table.
3. Rule on evidence exclusion versus separate evidence train.
4. Rule on provenance-manifest extraction versus strict git-ancestry preservation.
5. Assign Arsen migration-steward disposition of numbering/omitted-`0136` hazards before migration-heavy batches.
6. Keep escrow `0248` outside consolidation pressure: repair, live-fire probe, heavy green, then re-pin before final certification-sensitive batches are accepted.

## 6. Pluto doctrine review incorporation and live train-control addendum

Pluto's review (`lane-evidence/pluto/v5-g0-consolidation-doctrine-review-2026-12-17.md`, canon commit `c9f0c01`) is accepted and incorporated:

1. Evidence exclusion from product `main` is acceptable only with durable immutable evidence custody. Before cleanup, create/verify remote archive refs or tags for the integration tip and relevant checkpoint SHAs, record full SHAs in the acceptance register, and keep the original integration branch read-only until custody is proven.
2. Provenance-manifest extraction is acceptable as **derived provenance**. It must never be represented as original first-parent ancestry.
3. Strict direct checkpoint ancestry in `main` is not required. Original ancestry belongs in archive refs, not in giant evidence-bearing product diffs.
4. Blanket exclusion of `lane-evidence/` is unsafe. `npm run scan:uat-harness` currently machine-reads `lane-evidence/atlas/uat-execution/harness`; extraction must either include the minimal active harness/canon-input subset or relocate it to a product-controlled path with scanner updates. A path-filtered extraction that cannot run current CI is invalid.
5. Extraction manifests must be machine-verifiable: exact source/base/extraction SHAs, include/exclude pathspec, source and extracted tree hashes, empty-diff proof for included product pathspec, per-file or deterministic file hashes, excluded-class counts, commit-range/authorship rule, generator identity/date, and exact extracted-commit validation status.
6. Original small-chain PRs must not be merged mechanically if they resurrect omitted/superseded migration variants or other noncanonical content. Correct final product tree and one authoritative migration queue supersede numeric chain completeness.

### Live rehearsal and branch-rewrite observations at 00:16 UTC

Using current remote PR heads fetched after the train started, virtual merge rehearsal from `main` `707dd0a5bc1b85ce8741334ca5dad0614f054961` predicts:

- #10 through #26 currently merge cleanly in sequence.
- First predicted hard stop is **#27 “Harden signature webhook intake”** with conflicts in 7 paths: `app/(authenticated)/contractors/[id]/page.tsx`, `app/api/webhooks/signature/[provider]/[organizationId]/route.ts`, `docs/PHASE11_REQUIREMENTS_TRACEABILITY.md`, `lib/legal-workflow/reports.ts`, `lib/legal-workflow/signature-service.ts`, `tests/unit/auth-security.test.ts`, and `tests/unit/database-foundation.test.ts`.
- This rehearsal is volatile because downstream branches are actively changing; re-run immediately before execution.

A second train-control issue requires immediate CTO ruling: the automation is not merely merging bottom-up; it is systematically rewriting downstream PR branches by cherry-pick/rebase. Seventeen of #10–#26 changed head SHA after the initial inventory, and in every checked case the old head is **not** an ancestor of the new head. Example: #10 moved from `a6e7edcffb4064d34cc98318f53bcc5ce01070f7` to `c01b750c830a1f3fa40d2ce080f2207ef7fd5b3f`, whose parent is current `main` `707dd0a5bc1b85ce8741334ca5dad0614f054961`. That is a non-fast-forward branch rewrite, not a merge-only update. It explains the repo-wide validation flood: every rewritten branch triggers fresh push/pull-request validation while exact `main` merge validations remain queued.

If the no-destructive-rebase constraint is strict, the auto-rewrite portion of the train should pause now and switch to merge-only stack maintenance or extraction PRs. If CTO/owner intentionally authorizes non-fast-forward downstream branch maintenance as non-destructive because original commits remain retrievable, that authorization must be explicit and recorded before relying on rewritten heads as canonical lineage.

### Pluto downstream-rewrite doctrine input at 00:18 UTC

Pluto's follow-up ruling input (`lane-evidence/pluto/v5-g0-downstream-branch-rewrite-doctrine-2026-12-17.md`, canon commit `6d23280`) independently corroborates the rewrite finding and states that downstream non-fast-forward branch rewrites are **not permissible under current train doctrine**. Required posture: pause the auto-rewrite mechanism now; use merge-only stack maintenance or new extraction branches; do not rewind/force-push rewritten branches again. Already rewritten heads may be treated only as new exact candidate commits after CTO acceptance, diff review, and validation; prior exact-SHA review/CI does not transfer. This is a pause on the rewrite mechanism, not necessarily a halt to all merging.

### Patch-equivalence check for rewritten heads at 00:24 UTC

Read-only `git range-diff` comparison found exact patch-equivalent counterparts for all 17 rewritten heads checked (#10–#26). This reduces content-loss/review uncertainty, but it does **not** legalize the rewrite mechanism retroactively and does not transfer exact-SHA validation: each rewritten head remains a new exact candidate commit requiring CTO acceptance, diff review, and validation per Pluto's ruling. Machine mapping: `lane-evidence/noe/v5-g0-rewritten-head-patch-equivalence-2026-12-17.json`.

### PR #27 conflict disposition evidence at 00:28 UTC

Blob-level comparison of the predicted #27 conflict against the integration tip shows that integration already carries evolved canonical versions for 6 of 7 conflicted files; only `app/(authenticated)/contractors/[id]/page.tsx` exactly matches the post-#26 “ours” side. Machine map: `lane-evidence/noe/v5-g0-pr27-conflict-blob-map-2026-12-17.json`.

Recommended train-control consequence: treat #27 as the mechanical-chain cutoff checkpoint. If #10–#26 merge and validate cleanly, pause before resolving #27 by hand. Adjudicate #27+ through migration-steward review and integration-derived extraction PRs rather than forcing a numeric-chain merge that may resurrect superseded legal/signature variants. This is consistent with Pluto's final-product-tree doctrine and the one-authoritative-migration-queue rule.
