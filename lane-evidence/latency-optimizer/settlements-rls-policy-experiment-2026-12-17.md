# `/settlements` RLS scalar-initplan scratch experiment

**Date:** 2026-12-17
**Lane:** Latency Optimizer
**Integration tip at publication:** `ec5e5d14f6cd`
**Machine-readable companion:** `lane-evidence/latency-optimizer/settlements-rls-policy-experiment-2026-12-17.json`
**Freeze posture:** scratch-database experiment only. Source rows were not mutated, no product/migration/test/script/workflow file was changed, and the scratch database was restored to its original policies after the alternating comparison.

## 1. Finding

The systemic RLS policy-evaluation hypothesis is now stronger than an isolated microbenchmark: recreating the actual settlement-surface policies with scalar-initplan forms preserved measured row visibility while eliminating most repeated `runtime_actor_role_policy` buffer work and producing large alternating-experiment latency reductions.

This does **not** authorize weakening or bypassing RLS. The security authority remains the role-derived mapping introduced in migration 0223, where mutable `app.actor_type` is explicitly no longer authority (`db/migrations/0223_role_derived_actor_identity.sql:1-10`) and `app_actor_type()` derives the actor from `current_user` (`db/migrations/0223_role_derived_actor_identity.sql:130-146`). The experiment only changes *how often equivalent policy expressions ask PostgreSQL to evaluate the same uncorrelated functions*.

## 2. Why this matters

Current policies repeatedly invoke actor/org/contractor functions in row-level predicates:

- settlement lines invoke `app_actor_type()` in both tenant and contractor-visibility clauses (`db/migrations/0011_contractor_rls_hardening.sql:35-43`);
- settlement statements combine the same tenant clause with `contractor_visible()` (`db/migrations/0021_contractor_internal_access_deny.sql:44-54`), and `contractor_visible()` itself calls `app_actor_type()` (`db/migrations/0027_backup_search_path_hardening.sql:5-12`);
- freight uses nested actor/org/contractor logic (`db/migrations/0042_freight_contractor_rls.sql:3-17`).

PostgreSQL does not memoize those stable function calls across rows when they appear as bare calls in the policy expression. Uncorrelated scalar subqueries such as `(select app_actor_type())` can instead be planned as `InitPlan`s and evaluated once per statement. The prior isolated microbenchmark showed this mechanism; this experiment tested the actual policies.

## 3. Experiment substrate and variants

Database: `lpos_latency_settlement_scratch`, organization `80b51c08-1993-4d7c-87ff-dd8698b8eea4`.

Visible row shape:

| object | rows |
|---|---:|
| contractors | 38 |
| freight_transactions | 3,867 |
| settlement_statements | 338 |
| settlement_lines | 10,617 |
| ancillary charge/link/correction/approval tables | 0 |

Important index-state caveat: the scratch database already contained the narrow scratch-only `(organization_id,created_at desc)` experiment indexes from the prior `/settlements` experiment. Therefore this is a controlled marginal comparison of policy shape **after recency indexing**, not a full unindexed-before/indexed-after claim.

Three policy variants were compared:

1. **original** — exact policy definitions captured from `pg_policies` before the experiment;
2. **naive scalar** — logically equivalent predicates with bare uncorrelated calls replaced by forms such as `(select app_actor_type())`, `(select app_current_organization_id())`, and `(select app_current_contractor_id())`;
3. **bitmask scalar** — a measurement probe encoding actor capability and row-required capability as small bitmasks so each table policy uses fewer duplicated actor scalar lookups.

The exact policy expressions are preserved in the machine-readable companion. The original policies were restored at the end of the experiment.

## 4. Visibility controls

Before/after visibility was compared for three database roles:

- `lpos_runtime_management` with the organization context set;
- `lpos_runtime_contractor` with organization plus contractor `1843c206-9ab3-45b2-b3bc-808a8e05bd79`;
- `lpos_runtime_anonymous` with the same organization context, solely as a policy-equivalence control. This is not an assertion that anonymous visibility is the desired final authorization posture; it verifies only that the rewrite did not change the currently implemented behavior.

For every role, table-wide ordered-id hashes and counts were identical before/after each policy rewrite for all four controlled tables:

| table | management | contractor control | anonymous control |
|---|---:|---:|---:|
| contractors | 38 | 1 | 38 |
| freight_transactions | 3,867 | 156 | 3,867 |
| settlement_statements | 338 | 12 | 338 |
| settlement_lines | 10,617 | 426 | 10,617 |

The contractor control is the important positive-control shape: the same single contractor, 156 freight rows, 12 statements, and 426 lines remained visible, with no additional rows.

Caveat: the first original→naive comparison showed different exact result hashes only for `settlements_exact` in management/anonymous. This is **not** evidence of changed visibility. In this fixture all 338 `settlement_statements.created_at` values are identical, so `order by created_at desc limit 100` has no deterministic row order or deterministic limit boundary. The table-wide ordered-id visibility hashes remained identical. The later naive→bitmask comparison had identical query hashes.

Write-path caveat: `WITH CHECK` expressions were recreated with the same predicate as `USING`, but this scratch experiment did not run an insert/update matrix. A product migration requires the full RLS, permission-boundary, contractor-isolation, anonymous-denial, and security-definer test suites.

## 5. Alternating controlled comparison

Because the local Windows fleet host is contended, the final comparison used a Latin-square alternating sequence: original → naive → bitmask, then naive → bitmask → original, then bitmask → original → naive. Each query was measured with two `EXPLAIN (ANALYZE,BUFFERS)` repetitions per variant per round, yielding six samples per query/variant under the same scratch database and index state.

Median execution time / root shared-hit buffers:

| exact query shape | original | naive scalar | bitmask scalar | original→naive factor |
|---|---:|---:|---:|---:|
| settlement lines, existing parent join | 74.6ms / 410 hits | 5.6ms / 78 hits | 5.9ms / 76 hits | **13.2x faster** |
| settlement lines, structural rewrite | 34.9ms / 320 hits | 2.9ms / 22 hits | 1.9ms / 21 hits | **12.0x faster** |
| freight exact | 29.7ms / 215 hits | 5.3ms / 15 hits | 3.6ms / 13 hits | **5.6x faster** |
| settlement statements exact | 328.1ms / 1,036 hits | 5.2ms / 87 hits | 3.7ms / 85 hits | **63.6x faster** |
| contractors exact | 34.4ms / 77 hits | 1.6ms / 3 hits | 1.2ms / 2 hits | **21.8x faster** |

The exact per-round samples are in the JSON companion. The absolute milliseconds remain host-dependent; the important robust signals are:

1. the alternating ordering controls much of the host drift;
2. every query shape improved substantially under naive scalar policies;
3. root shared-hit buffers dropped by roughly 81%–96% depending on query shape;
4. bitmasking produced a further modest improvement on several shapes but not consistently enough to justify its readability/security-review cost as the first production syntax.

## 6. Interpretation for remediation ordering

This experiment changes the `/settlements` remediation design in an important way:

1. **Recency indexing/structural rewrite and RLS policy shape are separate multipliers.** The prior scratch index experiment reduced scan/sort work. This experiment shows that even after those indexes exist, policy evaluation still dominates several exact queries.
2. **Naive scalar-initplan policies are the preferred first security-reviewed pilot shape.** They stay close to the existing predicates and capture most of the win. Do not use the bitmask probe as production syntax without a much stronger reason; treat it as evidence that deduplication or role-specific policy design may have additional value.
3. **A role-specific policy architecture may be the cleaner long-term design.** Because runtime actor classes already map to distinct PostgreSQL roles, separate management/contractor/system policy shapes may avoid repeated actor introspection more legibly than bitmask expressions. That is a security architecture design decision, not a latency-lane unilateral change.
4. **Do not combine this with the index/query rewrite in one PR.** The index/structural patch and the RLS patch have different risk profiles and validation gates. Measure them separately, then measure the combined state.

## 7. Recommended post-freeze pilot

A valid settlement-scoped pilot should:

1. rewrite only the small initial policy set needed for the measured settlement surface, or a clearly bounded expansion approved by security review;
2. preserve role-derived authority exactly; no mutable actor GUC, no policy disabling, no broadened system access, no hardcoded deployment role bypass;
3. use naive scalar-initplan forms first, with exact truth-table review for every actor class;
4. include positive and negative visibility controls for management, contractor, anonymous, and system roles;
5. include insert/update `WITH CHECK` tests in addition to SELECT visibility;
6. rerun the alternating `EXPLAIN (ANALYZE,BUFFERS)` comparison in cloud validation rather than relying on this contended local host;
7. run the full RLS/permission-boundary suite before any merge.

If those gates pass, evaluate whether the same mechanical scalar-initplan repair should be applied fleet-wide. The broad migration may be one of the largest cross-route latency wins in the system, but it is high blast radius and must not be treated as a routine performance index patch.
