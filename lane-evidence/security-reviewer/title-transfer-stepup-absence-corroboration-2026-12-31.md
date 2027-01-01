# Title-transfer recording: step-up absence — independent byte corroboration

**Lane**: security-reviewer
**Date**: 2026-12-31
**Subject**: independent corroboration of angel's repair-wave inventory open item #2 — title-transfer recording unpinned
**Verdict**: **CORROBORATED byte-exact — terminal economic event gated by permission check alone, zero step-up machinery in the serving module**

## Measurement

Angel's inventory ranks this #2 by exposed-interest: "sole insert path estate-wide, terminal economic event, zero step-up machinery in lifecycle.ts. Session-thief highest-value remaining target." Independent byte verification, canon tip post-PR220:

1. **The serving action**: `recordTitleTransferEventAction` — `lib/actions/lifecycle.ts:426`. Gate: `requirePermission('title.manage')` at the first line. That is the entire authorization envelope.
2. **Step-up census of the serving module**: `grep -c 'stepUp|step_up|StepUp' lib/actions/lifecycle.ts` → **0**. Not merely absent from the action — absent from the entire module. No freshness requirement, no MFA recency check, no per-action-class verification record consulted at any point in the title-transfer lifecycle path.
3. **The terminal transition**: `eventType='title_transfer_completed'` + `status='completed'` drives `title_transfer_status` to `'transferred'` through `titleTransferStatusAfterEvent` (line 408) — progressionRank terminal state 6, irreversible by construction of the transition function (`if currentStatus='transferred' return currentStatus` — once transferred, no event moves the state). Ownership transfer is the economically terminal act of the entire lease-purchase arc: the moment the asset becomes the contractor's.
4. **Insert path**: `insert into title_transfer_events` at line 450 — inside this action. (Estate-wide sole-path claim is angel's byte-verification; my grep did not surface a second insert in lib/ or app/ but I do not re-certify that portion beyond corroborating-positive.)

## Security-plane significance

The step-up doctrine's premise — measured across the write-off arc, the escrow arc, and the legal-execution ceremonies — is that terminal/irreversible economic acts require freshness-of-authentication evidence beyond session possession. The threat model is exactly session theft: a valid session cookie in the wrong hands is indistinguishable from the legitimate user at the permission-check plane. Every other terminal money-plane ceremony measured this week has been getting pinned (PR219 pinned the escrow closure with `financial_approval`); the title-transfer recording is the largest remaining terminal act with zero pinning — and unlike settlement amounts, ownership transfer is not correctable by a reversing journal: it is a legal-state transition with third-party (title/registry) effects.

Compound texture: the transition function's terminal irreversibility (`transferred` absorbing) means even a legitimate erroneous completion cannot be walked back in-plane — so the absence of step-up protects neither against malice nor against accident. Corroborated priority: highest-value remaining session-thief target, matching angel's ranking.

## Verification atoms for the repair (when it lands)

1. `recordTitleTransferEventAction` with `title_transfer_completed`/`completed` must require a fresh `financial_approval` (or title-specific) step-up verdict — byte-verify the `requireStepUp`/`recordStepUpAction` call in the serving path.
2. Absence of a fresh verdict must redirect to the step-up ceremony, not silently proceed — execution-probe the redirect.
3. Non-terminal events (documentation_started etc.) — classification decision explicit: either pinned or documented as reversible-in-plane and deliberately unpinned.
4. Regression oracle: step-up grep count of the serving module must become nonzero; the census query (this filing) is the measurement.
