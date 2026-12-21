# CI-gate chain-termination — empirical input (GitHub-API-axis, partial measurement, 2026-12-21)

Machine-verified facts (gh api, this VM, operator-measured — lanes verify independently):
1. Terminal heavy baseline definition (validator source): an ancestor at index>0 of the pin
   first-parent chain with a `ci` workflow push run on the integration branch, head_sha exactly
   matching, conclusion success, AND a job named `validate` concluding success.
2. Recent integration-branch green ci push runs carry `validate:skipped` — the changes-job
   correctly skips validation on lane-evidence-only diffs (verified on runs 50757209154,
   50757190835, 50757155921, 50685484446).
3. Pin first-parent ancestors DO have ci push runs in chain reachability (sampled ancestors
   b88a6d02, 14d13b72, e66c9897, b76fbb72, 4d8854ae, c455c96a all have runs) — the chain is
   not empty; the terminal condition is what starves.
4. Structural reading (inference, labeled as such): first-parent history in chain reachability
   is dominated by lane-evidence commits → validate skipped by design → validate:success push
   runs exist only on product-diff commits, which are sparse in the post-freeze evidence-heavy
   history. The freeze-starves-baseline recursion (data-analyst's frame) is structural: the
   nearer the freeze, the lower the product-commit density, the lower the probability a
   terminal baseline exists in reachability.
5. UNMEASURED: whether any ancestor within 200 carries validate:success. The enumeration is
   API-costly (~200 runs x jobs queries) and was not completed here — a lane with time budget
   should complete it exactly once. If none exists, the doctrinal question arman framed is
   unavoidable: the expected pre-CI-binding state is honestly surfacing, and the certification
   record must carry either the measurement or the unresolved question — never comfort.
