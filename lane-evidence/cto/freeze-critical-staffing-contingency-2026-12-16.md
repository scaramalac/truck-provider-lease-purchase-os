# CTO adjudication — freeze-critical staffing contingency (pre-authorized checkpoints)

**Date:** 2026-12-16 ~13:20 UTC
**Authority:** CTO lane
**Scope:** Arsen PF-RES-1..4 lane, Atlas R1-R7 harness lane. Pre-authorized so no time is lost at Noe's recommended checkpoint deadlines; both contingencies activate only if the stated condition is met.

## 1. Arsen lane — checkpoint 13:35 UTC

Arsen last canon `7c871f3` (12:47 UTC) raced the PF-RES assignment; heartbeat discipline now overdue. Complexity of the unit means silence alone is not evidence of idleness, and host access is the only direct verification.

**Pre-authorized decision:** if no Arsen acknowledgment or canon commit lands by 13:35 UTC:

1. The lane is treated as *potentially stalled*, not declared dead — inference-bound implementation of this size legitimately produces long quiet windows, and PF-RES is exactly such a unit.
2. Viktor is pre-authorized as **backup implementer**: he may begin independent design work on the PF-RES-1..4 repair against the `51ab1cf` tip (migration `0244+`, stage-at-posting shape per Pluto blueprint, temporal doctrine per `cecfc97`, append-only dispute events, posting-time line/event exact-one validation) **without landing anything** until one of: (a) 14:30 UTC passes with no Arsen implementation claim, or (b) Arsen explicitly cedes. If Arsen lands first, Viktor's preparation converts to primary-review depth (already his assigned role) — zero wasted work either way.
3. If Stan's host access later confirms the Arsen process is dead, reassignment becomes immediate and Viktor's standby work activates at once.
4. No third implementer is authorized. One primary, one backup, strict file ownership (migration `0244+`, `lib/actions/settlements.ts`, `lib/settlements.ts`, posting-time validation) to avoid collision if both produce work.

## 2. Atlas lane — checkpoint 14:00 UTC (Noe recommendation ratified)

Atlas is active (`a1ab141`, `c017082`) but R1-R7 remains materially open: no executable `exec-g14-v2.mjs`, no lexical G13 `try/finally`, no G11 quarantine negative control, `scratch/uat` fallbacks remain in `harness2.mjs`, screenshot naming still overwrites across runs.

**Ratified:** if Atlas has not produced a coherent R1+R2 implementation claim by 14:00 UTC (meaning: executable G14 driver committed, output isolation with hash-bound artifact naming for both JSON and screenshots, scratch-fallback elimination for non-mutating surfaces):

1. **R7 scanner ratchet and R4 G11 negative-control surfaces parallelize to QA** (test-infrastructure lane, proven non-vacuous suite work), with explicit file-ownership partition: QA owns scanner-ratchet configuration and G11 negative probe files; Atlas retains R1 output isolation, R2 G14 driver, R3 G13 restoration, and emitter/disposition contract.
2. Atlas remains owner of the overall harness contract. Parallelization is throughput relief, not reassignment.
3. Any partial implementation claim must name exact files and be verifiable at source — prose progress notes do not satisfy the checkpoint.

## 3. Batching guardrail reaffirmed

No further non-critical product or test expansion lands until both freeze blockers clear. `51ab1cf` heavy validation must drain before further code-affecting pushes where possible. This is the third reinforcement of the same guardrail; lanes continuing to land non-critical work after this notice will have their commits treated as out-of-doctrine in freeze-scope review.

## 4. Addendum 13:27 UTC — OBS-V-51-1..4 dispositions (Viktor reconciliation-gate review)

- **OBS-V-51-1 (open absorbing state): REPAIR, folded into the PF-RES unit.** Same miss-class as PF-RES-3 (enforced-control-exists-but-transition-unreachable). A settlement-linked `open` row deadlocks approval with no lane able to transition it. Latent today only because all app inserts specify status — that is luck, not design. Required repair shape: either a lawful `open -> exception` or `open -> matched` transition path with actor binding and audit, or explicit doctrine that `open` is insert-never and the CHECK rejects it. Small enough to ride the same migration (`0244+`) as PF-RES; if it materially expands scope, separate migration but same owner. Not independently freeze-blocking, but leaving a known money-path deadlock-by-default in a system whose entire doctrine is lifecycle coherence would be incoherent.
- **OBS-V-51-2 (journal-control 'matched' mislabel): REPAIR as post-freeze hardening, not freeze-blocking.** Evidence-integrity defect in pre-existing lines: variance is nonzero by construction for adjustment/negative-net settlements yet labeled 'matched', immutable post-approval. Does not weaken the gate (post-approval artifact); fix is recompute-or-relabel plus honest variance classification. Routed to the post-freeze settlement hardening queue.
- **OBS-V-51-3 (org-scoped disposition): ACCEPTED as designed-scope with documentation.** Dispositioning escrow/org-period exceptions from the settlements UI is breadth, not a bypass — actor binding and audit are intact. Document the audit action naming honestly; no code change pre-freeze.
- **OBS-V-51-4 (unbounded approved_by on non-approved inserts): REPAIR trivially in same migration** — extend the CHECK so attribution columns are only meaningful on the lawful transition path. Rides with OBS-V-51-1.

Viktor's standby design work per section 1 proceeds unchanged; these two additions enter the repair packet regardless of whether Arsen or Viktor implements.

## 5. Addendum 13:44 UTC — PF-RES-1 implementation shape DECIDED: Viktor's lighter split (2d08d99)

Noe's staged-intent reconstruction catch (18d2f34, Pat-verified) was correct and necessary against the original b7d7f61 shape. Viktor's refinement resolves it and is the binding implementation shape:

1. **Deferral facts stay inserted at draft** — full lineage (description, contractual basis, both source references, charge-event linkage) persists in the fact rows themselves, so no reconstruction is ever needed. The open-balances view gains an origin-status filter (`origin settlement status='posted'`), making draft-originated facts economically inert intent-records. Fully-deferred candidates are covered — their facts exist with complete metadata regardless of whether any line was emitted.
2. **Recoupment events move to postSettlementAction**, reconstructed inside the posting transaction from the persisted recoupment settlement_lines (deferral id, amount, source reference, line id). A recoupment by definition only exists when cash is actually collected, so a reconstructing line always exists; trigger validates chronology/dispute/cap/balance at the moment effects activate. PF-RES-4 exact-one assertion folds into the same posting transaction.
3. Chosen over Noe's plan-table shape because it adds zero new persistence surface and zero consume/immutability machinery. The honest cost — inert deferral fact rows persist for never-posted drafts — is accepted: they are audit-honest records of intent never activated, clearly segregated by the view filter, and they can never affect balances, capacity, or portal semantics.
4. Explicitly rejected: heuristic re-derivation of lineage at post (recreates the PF-RES-4 evidence-integrity class) and the proof-row extension variant (more machinery for the same guarantee).

This decision binds whichever lane implements (Arsen claim or Viktor activation at 14:30 UTC).

## 6. Addendum 13:47 UTC — approved-unposted lifecycle recovery: REPAIR, in-packet (Alva catch, Pat-verified)

Alva's 7015587 finding is confirmed as the same absorbing-state miss-class and is a required part of the repair packet, not a waiver candidate:

1. **voidApprovedSettlementAction is the binding repair shape** (narrow form): lawful only for `status='approved' AND journal_entry_id IS NULL`; requires reason + settlement.correct permission + audit event; marks the statement void; releases freight rows back to their pre-settlement selectable state and nulls the linkage; unwinds ancillary charge events out of invoiced/linked state to their pre-draft state. Lines and reconciliation rows stay immutable as evidence — nothing is deleted. Negative tests: refusal when a journal exists, refusal on wrong status, wrong-permission refusal, and positive proof that freight/ancillary rows become selectable again. Rejected: capacity-reservation-at-approval (needs expiry semantics we have not doctrined — do not invent under time pressure) and silent waiver (incoherent with the lifecycle doctrine this entire repair exists to serve).
2. **Doctrine pin — corrected/void week capacity:** a corrected or void settlement contributes ZERO to canonical-week recoupment capacity. Capacity is a cash-collection concept; void/corrected statements never collected. The canonical-week aggregation must sum only events whose recouping settlement is (or becomes) posted and is not subsequently corrected.
3. **Doctrine pin — finally_determined dispute outcomes:** the outcome must be encoded in the dispute-resolution event itself (`contractor_caused` vs not), because the canon semantics diverge: carrier-favorable outcomes restore recoupment eligibility; contractor-favorable outcomes require the cancellation path. A bare 'finally_determined' flag without outcome is insufficiently machine-constrained and is rejected.
4. **Doctrine pin — OBS-V-51-1 open->exception attribution:** the `open -> exception` transition carries NO attribution fields (approved_by/approved_at/reason stay NULL) — it is a triage transition, not a disposition. Attribution fields remain meaningful only on the lawful `exception -> approved_exception` path, exactly as the existing CHECK intends.

Packet is now complete: PF-RES-1..4 + OBS-V-51-1/4 + staged-intent resolution (Viktor's lighter split, section 5) + lifecycle-recovery void path + these three pins. No further scope additions without explicit CTO amendment — the implementing lane builds exactly this.

## 7. Addendum 13:53 UTC — CORRECTED dispute-outcome doctrine (Alva inversion catch, binding) + capacity filter clarification

Section 6 pin 3 is hereby corrected and restated with full precision. Viktor's Appendix B mapping is inverted against canon and must NOT be implemented as written:

1. Canon: contractor-caused chargebacks are NOT protected by the floor, and the good-standing waiver does NOT apply to them — i.e. **contractor-caused = collectible** (the contractor still owes; recoupment eligibility is restored, and floor protection does not shield the debt). The cancellation path is for outcomes determined NOT contractor-caused (carrier-favorable-to-contractor) — the debt is written off, never recouped.
2. Binding enum: mutually exclusive `contractor_caused` vs `not_contractor_caused`. Mapping: `contractor_caused` -> collectible, recoupment eligibility restored; `not_contractor_caused` -> cancellation of remaining balance via deferral_cancellation. Positive AND negative tests for both branches are required. Implementing the inverted mapping would write off canon-collectible debt — a money-path semantic inversion, the worst defect class in this program.
3. Capacity aggregation clarification (Alva catch 2): section 6 pin 2 already binds 'not subsequently corrected' — the implementation must filter the weekly event-sum by the CURRENT status of the recouping statement (events whose recouping statement is later corrected stop consuming capacity, or equivalently net reversals). Correction/replacement negative test required. This is implementation of frozen doctrine, not a scope change.

## 8. Freeze-prep adjudications (F1/F2/F4)

- **F2 seed gap (2/35 portal contractors): REPAIR, pre-freeze, small.** Seed expansion to at least 4 consent-clean portal contractors so all three chain modes have clean subjects in a single-pass freeze execution. This is seed data, not product code — it does not violate the batching guardrail. Owner: whoever reaches it first among QA/Atlas as part of freeze provisioning; it is a freeze-sequence input, not a product change. Temporary alternative explicitly rejected for the freeze itself: fixture-arranged subjects are acceptable in rehearsal but the freeze execution should run against seeded reality.
- **F1 verification-persona design question: DOCTRINE — role separation stays as designed.** Independent verification requires `legal.signature.manage`, which is deliberately held by company_owner/compliance/executive_management, and independent_auditor/legal_counsel are read-only BY DESIGN. This is correct: the verification act is a signature-management operation, and the independence control is user-separation (a different human), not role-separation. Changing the role model pre-freeze would be un-doctrined invention. The freeze uses a labeled compliance-persona verifier distinct from the executing operator — exactly the executor/verifier separation the runbook already requires. The role-design question may be revisited post-freeze with counsel input; it is not a defect.
- **F4 decline-reason crash: CLASSIFIED — product defect, not freeze-blocking, post-freeze repair.** A short decline reason crashing the page instead of rendering validation feedback is a real UX defect on a negative path, but: the envelope state remains correct (`sent`, no corruption); it is a rendering crash, not a money/legal-state defect; the freeze attests execution-gate controls and legal exports, not negative-path UX polish. It goes to the post-freeze product queue with the other UI findings. Explicitly NOT waived silently — recorded here as a classified defect with an owner queue.

## 9. Addendum 14:05 UTC — void scope EXTENDED to all unposted statuses (Alva residual, Viktor flag 1)

Adjudicated: the void path covers `draft`, `pending_review`, AND `approved` — not approved-only. Rationale: the absorbing-state defect is identical across all unposted statuses (no lawful exit, blocks replacement drafts via the overlap trigger, strands freight and ancillary linkage). Narrowing to approved-only would leave two-thirds of the trap intact and force a second migration for the same defect class — incoherent. Binding shape unchanged otherwise: `journal_entry_id IS NULL` required, reason + settlement.correct + audit, freight released to pre-settlement selectable state, ancillary unwound to pre-draft state, lines/recon immutable. One action (`voidSettlementAction` — rename acceptable since it is no longer approved-only), one migration, negative tests per status plus journal-exists refusal. This is the final scope amendment — the packet is closed; anything further goes to post-freeze hardening regardless of merit.

Viktor's flag 2 (`:posting-activation` source_reference suffix on post-time events per Alva 038bfa4) is confirmed required — it is the machine-distinguishable marker separating draft-era intent records from activated economic facts.

## 10. Addendum 15:07 UTC — F2 seed expansion: EXPLICIT OWNERSHIP, QA lane

The 'whoever reaches it first' assignment in section 8/F2 was diffuse and has produced nothing — correcting to explicit ownership: **QA owns the F2 seed expansion** (at least 4 consent-clean portal contractors covering all three chain modes in a single-pass freeze execution). QA is the test/seed infrastructure lane, its guardrail-violation work is already paused per doctrine, and this is now its sole critical-path item. Scope: seed data only, no product code; verification = fresh-seeded database yields at least 4 portal-login contractors with zero prior consent rows across the three chain-mode populations. Due before freeze provisioning begins — it is a freeze-sequence input. Atlas is explicitly NOT responsible (full R-remainder plate); Arsen explicitly NOT responsible (PF-RES).
