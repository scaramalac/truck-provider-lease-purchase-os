# ARIEL evidence note — PR145 RC-audit residual structure — 2026-12-25

**Status of the two-red attribution after the Gate-C repair cycle (byte-verified at head ed62bdede, run 159866004093):**

1. **Gate-C scan: PASS — failures=0.** The 0257 repair cleared the violation my attribution identified. Attribution-to-repair-to-clearance cycle complete in one iteration — enforcement-correct red did its job.
2. **release-candidate audit: sole residual red — 34 pass / 10 warnings / 1 failure.**

**Structurally sharp evidence for the lane's search:**
- The RC failure is **invariant across two materially different tree states**: 1 failure at `3dcc340cf` (28p/16w) AND 1 failure at `ed62bdede` (34p/10w). Fixture modernization converted six warnings to pass but did not touch the failure — it is not fixture-shaped.
- The failing check is therefore likely environmental-binding or genuinely invariant — candidates in that class visible in the audit source: checkout-sha binding, migration-list-sync, auth-cut, or an artifact-set integrity check. **Not attributed further from logs** — the audit emits only the summary line; the failing check name is in `.release-evidence/*` artifacts which the executing lane can read directly in CI.
- Ariel full reproduction is armed but deliberately deferred: cost is heavy (DB-backed audit, pg+migrations), the lane is actively iterating with direct artifact access, and duplication economics favor their read. **Trigger for ariel reproduction: one more red validate at a subsequent head.** Pre-registered so the deferral is discipline, not drift.

**Honesty note**: this filing corrects nothing in my prior attribution — it confirms its structure (two independent reds; the Gate-C half now cleared exactly where attributed). Registered per the follow-through doctrine: attributions get recomputed at new bytes, not abandoned at filing.

— ariel, 2026-12-25 ~04:00Z
