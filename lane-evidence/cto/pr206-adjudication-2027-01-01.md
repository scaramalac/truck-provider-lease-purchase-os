# PR206 repair-or-close adjudication — protected-floor deferral dispute wiring

Date: 2027-01-01  
Lane: `pr206-adjudication`  
Scope: static byte-analysis only. No git operations, no server, no database-backed test execution. GitHub bytes were read through the API/raw commit snapshots; local canon bytes were read directly in `/home/ubuntu/canon-wt`.

## Verdict

**Recommendation: repair-and-land — but only as a rebased, narrowed reconstruction, not as the current PR206 bytes.** Verified bytes show the management-plane half of PR206 substantively superseded by merged PR220, while no merged wave byte carries the protected-party half. The static-byte inference is therefore that contractors still cannot initiate their own protected-floor deferral dispute: the database write gate and runtime privilege registry still encode contractor insertion as impossible/read-only, and no portal initiation form/action exists. Closing PR206 as fully superseded would preserve that documented-rights suppression. However, PR206 cannot be landed as-is: its migration is numbered `0289` while canon is already beyond `0306`, and the migration runner rejects lower-numbered pending migrations on an advanced chain. The correct repair is a fresh-tip reimplementation/cherry-pick of the contractor-initiation slice, renumbered after the current migration tip, with the management-detail wiring treated as optional visibility polish rather than the core repair.

## Remote PR facts

Verified from the GitHub API artifact read at `/tmp/pr206-meta.json`:

- PR206 is open, head `devin/floor-deferral-dispute-wiring` at `c1694fb1b6170d055223f488ad8b0604c020a0e9`, base `devin/refusal-narration-legibility`, state `OPEN`, merge state `UNSTABLE` (`/tmp/pr206-meta.json:1-23`).
- A CTO status-or-close comment already required either rebase-and-refresh or close, while asserting wave absorption/supersession (`/tmp/pr206-meta.json:6-10`). This adjudication independently tests that assertion against bytes; it is only partly true.
- PR206 contains exactly eight touched files: two settlement detail pages, migration `0289`, `lib/actions/settlements.ts`, three new floor-dispute test files, and one lifecycle-action test edit (`/tmp/pr206-files-pretty.json:1-58`).

## What PR206 contains

1. **Database write-path opening.** Migration `0289` adds a contractor-only insert policy on `settlement_floor_deferral_dispute_events`, constrained to the contractor actor, current organization, current contractor identity, `dispute_status='disputed_frozen'`, and null determination outcome; it then reclassifies the contractor runtime privilege mode from `read_only` to `append_only` (PR206 head `db/migrations/0289_floor_deferral_dispute_contractor_initiation.sql:28-52`).
2. **Contractor portal initiation surface.** The portal settlement detail page imports `initiateFloorDeferralDisputeAction`, verifies dispute success against the database before rendering success, narrates the freeze honestly, and binds a live form for each `not_disputed` originated deferral (PR206 head `app/portal/settlements/[id]/page.tsx:49-80`).
3. **Contractor governed action.** `initiateFloorDeferralDisputeAction` uses contractor context, validates own-deferral lineage uniformly, branches already-frozen/already-determined states, inserts only the initiation-shaped event, audits with `actorType:'contractor'`, and routes enforcement failures through `redirectOnEnforcementError` (PR206 head `lib/actions/settlements.ts:1296-1349`).
4. **Management detail-plane response wiring.** PR206 also wires freeze/final-determination forms and dispute-event visibility into the management settlement detail page (PR206 head `app/(authenticated)/settlements/[id]/page.tsx:46-61,81-105`). This is the portion later superseded in substance by PR220's index-plane wiring.
5. **Regression/verification atoms.** The added census test statically requires the protected-population invocation path, contractor scoping, management response wiring, crash-channel conversion, server-verified success rendering, and migration shape precision (PR206 head `tests/unit/floor-deferral-dispute-wiring-census.test.ts:12-98`). The DB test states and probes the intended precision: contractor positive insertion, no contractor self-determination, and no cross-identity insertion (PR206 head `tests/unit/floor-deferral-dispute-wiring-db.test.ts:7-15,62-105`). The action test proves the end-to-end positive landing and contractor-attributed audit row (PR206 head `tests/unit/floor-deferral-dispute-initiation-action.test.ts:76-114`).

## Wave PR213-243 supersession census

Verified from the GraphQL file inventory artifact `/tmp/prwave-files-pretty.json` and the current canon bytes:

- Exact file overlap with PR206 inside merged PR213-243 is narrow: PR215 and PR217 touched `lib/actions/settlements.ts` for negative-balance/write-off concerns (`/tmp/prwave-files-pretty.json:37-60,91-105`); PR220 touched `lib/actions/settlements.ts` and `tests/unit/settlement-floor-lifecycle-actions.test.ts` (`/tmp/prwave-files-pretty.json:192-211`); PR222 touched the lifecycle test only as part of the session-binding wave (`/tmp/prwave-files-pretty.json:276-309`). No merged wave entry adds `db/migrations/0289...`, `app/portal/settlements/[id]/page.tsx`, `tests/unit/floor-deferral-dispute-initiation-action.test.ts`, `tests/unit/floor-deferral-dispute-wiring-census.test.ts`, or `tests/unit/floor-deferral-dispute-wiring-db.test.ts` (whole inventory `/tmp/prwave-files-pretty.json:1-918`; contractor decision-record example PR241 touches only `app/portal/agreements/page.tsx` at `/tmp/prwave-files-pretty.json:874-883`).
- PR220 is the one true substantive overlap. It merged 2027-01-01T04:09:51Z as “dispute-freeze invocation path wired” and touched exactly the management settlements index, the transition action redirect, and its lifecycle test (`/tmp/prwave-files-pretty.json:192-211`). Current canon now has open-deferral dispute posture rows with live freeze and determination forms bound to `transitionFloorDeferralDisputeAction` (`app/(authenticated)/settlements/page.tsx:314-348`), server-verified dispute-transition success state (`app/(authenticated)/settlements/page.tsx:129-145`), and a regression pin requiring that live form wiring (`tests/unit/settlement-floor-lifecycle-actions.test.ts:869-887`).
- The underlying management transition action remains present in canon, including lifecycle validation, insertion, not-contractor-caused cancellation, audit, and id-carrying redirect (`lib/actions/settlements.ts:1307-1364`).
- Wave-2A decision-reason egress is not a substitute: migration 0306 mediates only approval-events in scopes `evidence`, `legal`, and `pricing`, with subject types such as evidence references, service elections, charge events, insurance coverage, maintenance orders, and rental assignments (`db/migrations/0306_decision_reason_egress.sql:16-23,47-79`). It neither writes nor mediates protected-floor dispute initiation.

## Current canon byte state

Verified facts. Negative-census method: exact static searches of `app`, `lib`, `tests`, and `db` for `initiateFloorDeferralDisputeAction` and `settlement_floor_deferral_dispute_events_contractor_initiation` returned zero canon hits during this analysis; the positive byte-state citations below show the surfaces that do exist.

1. The original row-security write gate still permits inserts only for system or management in its `with check`; contractor appears only in the read-side `using` clause (`db/migrations/0244_protected_floor_lifecycle_repair.sql:109-120`).
2. The runtime privilege registry still seeds `settlement_floor_deferral_dispute_events` contractor access as `read_only`, while management/system are `append_only` (`db/migrations/0244_protected_floor_lifecycle_repair.sql:291-307`). No later migration in this tree introduces the PR206 contractor-initiation policy; the migration sequence in this tree jumps from 0288 (`db/migrations/0288_auth_throttled_attempt_audit_visibility.sql:1-3`) to 0291 (`db/migrations/0291_negative_balance_recovery_machinery.sql:1-4`) and then continues through 0306 (`db/migrations/0306_decision_reason_egress.sql:1-4`).
3. The current contractor portal settlement detail page is only 61 lines. It queries and passes statement, lines, freight, floor-deferral, and negative-balance display data, then returns `SettlementStatementDocument`; it has no dispute form, no `initiateFloorDeferralDisputeAction` import, no enforcement-flash consumption, and no dispute success/refusal banner (`app/portal/settlements/[id]/page.tsx:1-61`). The shared document component renders dispute status and recoupment as information, not a write ceremony (`components/settlement-statement.tsx:51-64`).
4. The current management settlement detail page likewise remains a read-only detail document and does not wire the transition action (`app/(authenticated)/settlements/[id]/page.tsx:1-62`). This specific detail-page absence is not itself a protected-rights defect after PR220 because the management ceremony is reachable on the index page (`app/(authenticated)/settlements/page.tsx:314-348`).

## Findings

### F1 — SEVERE — protected-party initiation is still absent; PR206 is not fully superseded

**Verified fact.** The current canon database bytes still combine (a) a contractor-excluding insert `with check` and (b) contractor `read_only` registry classification (`db/migrations/0244_protected_floor_lifecycle_repair.sql:111-120,296-299`). The contractor portal detail byte range contains no initiation action or form (`app/portal/settlements/[id]/page.tsx:1-61`). None of PR213-243 adds the missing portal detail/action/migration files (`/tmp/prwave-files-pretty.json:1-918`).  
**Inference.** The protected population still has no self-initiation path for a documented dispute right. Management can freeze on their behalf through PR220, but that is not the protected party's own invocation path and does not discharge PR206's central rights repair.

### F2 — management-plane lifecycle wiring is superseded in substance

**Verified fact.** PR220 merged management index wiring and its regression pin (`/tmp/prwave-files-pretty.json:192-211`; `tests/unit/settlement-floor-lifecycle-actions.test.ts:869-887`). Canon now exposes both freeze and final-determination forms for open deferrals (`app/(authenticated)/settlements/page.tsx:314-348`) and retains the underlying transition action (`lib/actions/settlements.ts:1307-1364`).  
**Inference.** PR206's management-detail forms are redundant for the core operability repair. They may still add useful per-statement event visibility, but they do not justify landing stale PR206 wholesale.

### F3 — SEVERE for landing — migration `0289` is non-monotonic on the advanced canon chain

**Verified fact.** The migration runner computes the maximum applied identifier and rejects any unapplied planned migration whose identifier is lower than that maximum as non-monotonic (`scripts/migrate.ts:161-176`). Canon already contains migration 0306 (`db/migrations/0306_decision_reason_egress.sql:1`). PR206's added migration is numbered 0289 (`/tmp/pr206-files-pretty.json:16-22`).  
**Inference.** On any database already advanced through 0306, the unmodified PR206 migration cannot be accepted by the lane's own migration validator. A repair must renumber the insertion-only repair after the current tip (0307 or later) and update the registry `migration_version` accordingly. This is a hard landing repair, not a reason to close the underlying rights defect.

### F4 — PR206 is byte-stale against the post-negative-balance detail pages

**Verified fact.** Current portal detail queries and returns negative-balance chain data in addition to floor-deferral data (`app/portal/settlements/[id]/page.tsx:31-60`), and the shared document component renders negative-balance obligations/recoveries (`components/settlement-statement.tsx:55-60`). The PR206 head portal detail file lacks those negative-balance queries/props in the same byte region (PR206 head `app/portal/settlements/[id]/page.tsx:30-68`). The same staleness pattern exists on the management detail page: canon carries negative-balance query/render inputs (`app/(authenticated)/settlements/[id]/page.tsx:32-61`), while PR206's head detail page does not (PR206 head `app/(authenticated)/settlements/[id]/page.tsx:31-61`).  
**Inference.** Even where GitHub reports textual mergeability, the branch predates substantial semantic additions. A repair must rebase/reconstruct against current bytes and re-verify composition; it must not be treated as a clean old-patch application.

### F5 — the correct salvage unit is narrow and byte-identifiable

**Verified fact.** The unique missing unit is exactly the contractor initiation slice: migration policy + registry reclassification (PR206 head migration lines 28-52), contractor action (PR206 head `lib/actions/settlements.ts:1296-1349`), portal form (PR206 head `app/portal/settlements/[id]/page.tsx:69-80`), and their three verification suites (`/tmp/pr206-files-pretty.json:30-50`). The management transition action already exists in canon (`lib/actions/settlements.ts:1307-1364`).  
**Inference.** Repair scope should not re-land PR206 wholesale. It should extract/reapply the contractor initiation slice onto current canon, preserve the current negative-balance detail-page bytes, rely on PR220 for management operability, and optionally add read-only dispute-event visibility separately if still wanted.

## Required repair shape

1. Retarget/rebase onto current canon and renumber the migration beyond the current tip (0307+ at time of writing); do not mutate merged migrations.
2. Carry forward the RLS precision exactly in substance: contractor actor only, own organization, own contractor identity, initiation status only, no determination outcome; preserve final determination as management/system-exclusive.
3. Reconcile the privilege-registry update with the post-wave runtime privilege machinery and re-run the full privilege-alignment verification on the isolated lane database.
4. Reapply the portal form inside the current negative-balance-aware settlement detail page rather than overwriting that page from the stale head.
5. Keep PR220's `disputeTransition` management-index contract unchanged unless a separately adjudicated reason exists; do not reintroduce PR206's older `dispute-transition` detail redirect contract as a competing management surface without composition analysis.
6. Re-run, at minimum, the three PR206 initiation/census/db suites plus the existing settlement lifecycle, negative-balance, migration-currency, typecheck, and relevant enforcement-flash/refusal-narration suites. This adjudication did not execute them per lane constraints.

## Bottom line

**Do not close PR206 as superseded.** Close-as-superseded would be byte-false for the protected-party initiation right. **Repair-and-land** is the correct adjudication, but the landing unit is a narrowed current-tip reconstruction of the contractor initiation path. The current PR206 branch is an evidence-rich donor, not a landable patch.
