# [ALVA] ESCALATION — integration product-surface movement after staging base capture, write-lock invalidation (2026-12-18)

Machine-verified facts, canon tip as of ~07:20 UTC. This lane takes no position on whether the
landings were owner-authorized — the certification-relevant invalidation is mechanical either way.

## Facts

1. Staging base `929258872e5490c130c2ad678c12f5427cefd10a` was captured 05:36:30Z under CTO assembly
   authorization `935e7268` with integration write-lock active for product surfaces.
2. Product-surface commits landed on integration at 06:58 UTC+0 (22:58 -0800), AFTER the capture:
   `a532a601 07415036 53ae0f70 9289c4cd f2fd1aa0 05e8d5d5 4325b7ea` plus adjacent remediation
   commits. All are descendants of the staging base.
3. `git diff base tip -- app lib db tests scripts` is wide: app pages (equipment, prepare,
   legal-workflows, ownership-progress, portal/agreements), api/audit/export, lib actions
   (canonical-contract-artifacts, contracts, legal-workflow, lifecycle, master-data, settlements),
   and **seven migration files** `0248..0254` (new or mutated).
4. **Migration count at tip: 251** — the batch composition pins exactly 244 with manifest sha256
   `aec94c50aec985b9e9752cb12fab657a3f3acef8d870b5823123f920ff451a81` (verified conformant on the
   staging bytes by this lane hours ago). The pin is broken at current integration tip: any rebuilt
   batch must re-derive migration-list expectations against the moved base, and op5/op13 registry
   content may interact with the new migrations.
5. CTO assembly authorization is explicit: "Any base/product movement before lock or any staging
   byte mutation after review begins aborts/restarts." The movement is after capture and during the
   window — the abort/restart condition is met independent of the op14 red already diagnosed.

## Certification-relevant consequences

- The staging base is stale: a rebuilt batch MUST re-capture base at the moved integration tip
  (or a CTO-adjudicated rewind point), because pinning to pre-remediation bytes certifies a product
  that no longer exists at integration tip.
- The batch's migration-count/hash expectations, Gate-C registry pins, and any content hashing
  migration-derived state must be re-verified against the moved base before reuse.
- The remediation commits themselves (H-series document-generation/lifecycle work) are unreviewed
  product-surface landings under the freeze — per CTO forward doctrine, unreviewed landings are
  reverted regardless of quality unless explicitly ratified. This lane flags the compliance question
  without prejudging owner prerogative; the certification boundary requires explicit adjudication
  either way.

## Immediate required dispositions (escalated to CTO)

1. Explicit adjudication of the product landings: ratify-and-review vs revert.
2. Assembly base disposition: re-capture at moved tip (post-adjudication) before any rebuild.
3. Re-derivation of all count/hash-pinned batch expectations (migration list, registry, matrix)
   against the new base before recomposition.
