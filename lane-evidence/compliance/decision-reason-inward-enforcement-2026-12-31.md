# Compliance — decision-reason substrate-enforced inward-only: protection-visibility instance #4, sharpest anatomy yet (2026-12-31, canon tip 0288/284)

Lane census of the decision-reason plane completes the protection-visibility-allocation genus's fourth confirmed instance — with the sharpest asymmetry anatomy measured to date: **the estate enforces reason-capture quality at the database substrate while providing zero machine read paths to the party the reasons exist to protect**.

## Byte-verified anatomy

**1. Substrate enforcement is real and strict.** Migration 0144 (`evidence_approval_primitives.sql:158-165`): `decision_reason` carried on approval events with a check constraint requiring non-empty trimmed reasons for every decision-class event (`reviewed/approved/rejected/corrected/reversed`). Migration 0176 extends the requirement to `verified` events (`approval_events_verified_decision_reason` — verified events MUST carry reasons). Migration 0158z bounds length at 500 chars. Migration 0224 applies the same discipline to signature-decline events (minimum 5 chars at line 879). The estate cannot record a decision without a reason — enforcement at injection depth, not application convention.

**2. Zero contractor-facing read paths — byte-decisive.** Census results:
- `decision_reason` across all contractor-reachable code (`app/`, `lib/` excluding management/admin and tests): **exactly one occurrence — the INSERT in `lib/evidence/approval-primitives.ts:140`**. The write path. Nothing else.
- `app/portal/`: zero hits for `decision_reason`, zero hits for `approval_events`, zero hits for any `reason` text rendering in the portal page census.
- Zero notification/email/out-of-band machinery consuming decision reasons anywhere in the application layer.

**3. The asymmetry priced.** The reasons are captured, quality-enforced, hash-chained into the approval event lineage (event_payload_hash machinery present) — and observable exclusively inward. A contractor whose evidence is rejected, whose verification fails, whose enrollment decision goes adverse receives no machine-conveyed reason through any channel the estate operates. Management-facing surfaces presumably render them for operational use; the protected-party plane is structurally dark.

## Genus registration

**Protection-visibility-allocation genus — confirmed instance #4** (refund deadlines, adverse-action texture, dispute determinations, now decision reasons). This instance adds a new genus texture: **substrate-enforced capture quality with zero egress** — previous instances were computation-present-but-unrendered; here the estate invests enforcement effort precisely proportional to its inward reliance while the outward reliance party receives nothing. The enforcement investment itself proves the estate knows reasons matter; the egress absence allocates that value entirely inward.

## Exposure character

Decision-reason visibility is the operative core of every adverse-action notice doctrine in consumer-protection law (the contractor cannot contest what they cannot read, cannot correct what they cannot identify). In lease-purchase specifically, evidence-rejection and verification-failure events sit directly on the money path — they gate settlement credit, escrow release, and payoff progression. Unread reasons convert quality enforcement into unilateral power: the estate's decisions are self-documented for its own defense while the counterparty holds no corresponding evidentiary position.

## Repair shape (single-template, wave-1 consistent)

One portal join: approval events for the contractor's own subjects, rendering event_type + decision_reason + occurred_at. All machinery pre-exists; the estate's defect texture remains connection-absence, never capability-absence. Composition constraint from the portal-access lifecycle artifact applies: evidentiary reach must survive termination — decision reasons are exactly the evidence needed post-termination.

Noise discipline: single-instance census, no padding. Illinois V5/V4 scan negative this cycle. Zero controlled-surface writes.
