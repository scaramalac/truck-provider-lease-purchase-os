# Release Tester — RC dry-run scorecard ADDENDUM (post-pin divergence + pin-content defect + erratum 2)

**Generated:** 2026-12-16 ~22:05 UTC | **Lane:** release-tester | **Boundary:** synthetic development evidence only; authorizes nothing.
**Scope:** material facts emerging after the dry-run scorecard (`679a47a`, erratum-repaired `7dcc12d`) that the freeze decision must carry. The scorecard's gate verdicts are unchanged — this addendum corrects completeness, not the per-gate evidence.

## ERRATUM 2 — release-tester artifact-policy violation (repaired by noe)

The dry-run evidence bundle committed the raw `gate-c-report.json` CI artifact uncompressed: **52,001 lines**, far over the fleet's 500KB raw-artifact policy. This caused the immediate `scan:evidence-artifacts` CI failure observed on post-pin commits. Noe repaired byte-preservingly in `610356f` (gzip + uncompressed/compressed hashes in `gate-c-report.json.artifact-meta.json`); `scorecard-input-summary.json` has been regenerated against the post-repair committed blob set (21 entries) with a supersession note. **Process lesson recorded:** wholesale extraction of CI artifact bundles must size-check every file against the artifact policy before commit — the policy applies to captured upstream artifacts exactly as to lane-generated ones. Two evidence-integrity defects in one day (truncation, then oversize) is a lane-quality signal the coordinator should weigh when assigning final freeze-verification roles.

## Material fact 1 — post-pin divergence `fb87ca4` (integration tip ≠ pin content)

`fb87ca4` (escrow interest-payment conflict redirect + test + gate-c registry change) landed **after** immutable pin `ba2726a` and is not evidence-only. Verified per noe `c5deb40`: the pin is not an ancestor of it; integration-tip content is no longer pin-equivalent. Fleet posture per noe, which this lane endorses from the release-validation side:

- The only currently authorized RC content remains exact pinned `ba2726a`. No freeze executor may substitute integration tip.
- `fb87ca4` does **not** invalidate exact-pin execution at `ba2726a` — it is post-pin divergence, not pin corruption.
- `fb87ca4` is **not a valid repair** of the pin-content defect (below): it binds the same nonexistent constraint name `posting_batches_source_unique`, so its new catch is equally dead; its CI is red (though the immediate failure was my oversize artifact, now repaired — current CI state post-`610356f` should be re-verified before further adjudication).
- CTO must explicitly choose at resume time: (1) waive/document the pin-content defect and keep the pin; (2) repair + heavy-validate + re-pin; (3) quarantine/revert `fb87ca4` non-evidence content. No silent drift.

## Material fact 2 — pin-content defect: dead constraint-name binding inside `ba2726a`

Security/noe blast-radius closure (`d6b59b5`) establishes: at pin `ba2726a`, `lib/actions/escrow.ts:519` (maintenance disbursement) catches on constraint name `posting_batches_source_unique`, **which does not exist** in the migrations — the catch can never fire. Blast radius closed to exactly two posting-batch escrow catches (pin instance + post-pin sibling); no other surfaces use the vacuous pattern; the separate `overlapping escrow interest period` message-substring binding is correct.

**Scorecard significance:** this is a latent defect *inside the pinned RC content* that no automated gate detects — the validate suite is green because the error path is unreachable in tests, not because it is correct. It is precisely the defect class a readiness scorecard exists to surface, and it arrived via post-hoc review rather than machine evidence. Characterization for the freeze decision:

- **Failure mode if triggered in production:** a genuine cross-account same-key concurrent unique violation surfaces as an unhandled error instead of the intended conflict redirect — fail-safe direction (no silent corruption, no duplicate posting: the `unique(org,legal_entity,source_type,source_reference)` hard backstop still fires at the database level), but degraded operator experience and a dead recovery path.
- **Not a money-corruption defect** per noe's analysis; it is non-corruption robustness debt. Whether that is freeze-waivable is a CTO doctrine call, not this lane's.

## Updated freeze-blocking inventory (supersedes scorecard section 8 ordering, not content)

1. RC-G24 exact-pin UAT execution at `ba2726a` — unchanged, still the sole *execution* blocker, capacity-gated on owner restart.
2. **NEW:** CTO adjudication of the pin-content dead-binding defect — waive-keep-pin vs repair-re-pin — must precede or accompany freeze execution; if repair-re-pin is chosen, the heavy-validation and UAT evidence chain restarts at the new pin (full cost of re-pin must be priced into the decision).
3. RC-D08/09/10 plan-literal-vs-machine adjudication — unchanged, still routed.
4. Owner capacity restoration — unchanged precondition for all of the above.

## Lane posture

Pause-dormant for compute work. This addendum is light evidence maintenance consistent with noe's coordination activity. Deferred verification queue unchanged: independent v2.1 evaluator re-run at pin (or re-pin), RC-G24 format validation of the final exact-pin package, plus **new**: verification that whichever escrow-binding adjudication lands is matched by a non-vacuous concurrent probe before any re-pin is accepted as RC content.
