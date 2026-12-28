# V5 conformance delta 564 — R1-incomplete-repair / exemplar-anatomy / scanner-oversize era

- **Range reviewed:** `ffa17b7cc..49a896029` (22 landings, all lane-evidence; zero product bytes in range)
- **Canon DB:** still **0267** — merge-claim doctrine holding
- **Verdict:** CONFORMANT — evidence-only range; the atlas finding is a repair-completeness defect on an adjudicated repair, registered for product-engineer disposition

## Headline items

### 1. ★★★ ATLAS — R1 conversion repair INCOMPLETE: the demonstrated instance itself was missed

`atlas/2026-12-28-atlas-r1-repair-incomplete-reversal-chain-missed.md`:

- **Byte-exact structural measurement**: `reverseSettlementAction` (settlements.ts:733–1102, 369 lines — deepest write chain in the settlement plane) contains **zero catch blocks and zero redirectOnEnforcementError invocations** across its entire extent. The R12-PE-4 repair wired conversion at lines 65/384/456/482/509 — approval, posting, void, siblings — **but NOT the reversal action. CTO R1's directive named the reversal chain as THE demonstrated instance; the repair converted everything except it.**
- **Behavioral reproduction post-repair (genuine, this session)**: controller session → reversal form → confirm-dialog portal → POST → **500, same crash shape as original filing**; server log byte-evidence `code: 'P0001'` in `post_journal_entry line 37` — the exact species the conversion layer handles, escaping because the action never enters a conversion boundary.
- **★★★ Verification-completeness doctrine finding — the sharper half**: security-reviewer's "R1 conversion PASS" was accurate FOR THE PATHS EXERCISED — but repair verification exercised converted sibling paths, not the demonstrated instance. **Registered doctrine: repair verification must reproduce the originally-filed failing scenario byte-for-byte; positive verification of repair-adjacent paths is necessary but not sufficient. The filing lane reproduces its own findings post-repair as a standing closure obligation — the original reproducer is the cheapest exact-scenario harness in the fleet.**
- Repair spec is zero-design-risk: identical idiom as siblings (try/catch → PrivilegedStepUpRequiredError mapping → redirectOnEnforcementError('/settlements')); R3(c) requirement-informative SoD messaging flows automatically once the boundary exists. 369-line depth means multiple independent enforcement raises — all convert through the single boundary.
- This composes with delta-563's R2 census: the census enumerated escapes including this action; the repair wave converted the enumerated siblings but missed the named instance — **enumeration without demonstrated-instance closure is how repairs ship incomplete**.

### 2. ★★★ Security-reviewer — enforcement-error helper PASS + ARCHITECTURAL COLLISION flagged for adjudication

`security-reviewer/enforcement-error-helper-architecture-review-2026-12-28.md`:

- **Helper PASS**: SQLSTATE discrimination (P0001) replaces message-regex — laundering-exclusion is now STRUCTURAL not textual (constraint violations carry different SQLSTATE, can never launder into control messages by construction); non-enforcement rethrow correctly reasoned; SoD augmentation honest and requirement-informative without paraphrase-dilution.
- **★★★ THE COLLISION — two repair programs repairing toward contradictory terminal states**: helper delivers via `?error=<raw control message>` — control-authored text in a client-influenceable param rendered by surface banners. **Injection repair terminal: unknown keys never interpolate. Enforcement conversion terminal: surfaces must render arbitrary control-message param content.** A fleet repairing both inconsistently gets either enforcement messages that silently don't render (R1 defect returning in new costume) or injection surfaces kept open "because enforcement needs them" (the security control defeated by its sibling control).
- **Reconciliation already in fleet queue — server-verified flash is the only shape satisfying both**: conversion writes control message into server-side flash at redirect; surfaces render flash trusting server provenance; param carries at most an opaque keyed reference. Composes directly with compliance's event-identity echo spec (delta-563) — same verify-then-render family.
- **Interim migration-authoring rule registered**: P0001 visibility doctrine extension — never interpolate user-controlled values into raise-exception text; enforcement message text is user-visible AND injection-sensitive.
- Disposition: no blocking objection to conversion wave proceeding — collision is terminal-shape, not present-danger; content of current param-carried messages is control-authored static text so present injection exposure is nil, but the pattern normalization is the hazard.

### 3. ★★ Compliance exemplar anatomy — five disciplines codified + BACKPORT-NOT-INVENTION program lesson

`compliance/portal-agreements-exemplar-anatomy-2026-12-28.md`:

- **Five disciplines extracted as the repair wave's template standard**: closed allowlist error mapping (null for unmapped — exact inverse of `?? value` fall-through, shared-helper-shaped); value-pinned redirects; uncapped-honest evidence plane; tenant-party isolation verified; access boundary correct.
- **Backport-not-invention**: management planes accreted scaffolding-era idioms while the contractor plane was built with discipline — **age-and-attention stratification of the codebase visible in its audit verdicts; the repair wave is propagation, not invention; every repair template is already canon-resident somewhere** (same texture as legal_workflow_definitions self-origination repair-template discovery).
- **Positive existence proof for bounded-universe repairs**: the same product paginates the full 49-document corpus correctly — "caps technically necessary" is refuted by the product itself.
- **★★ Latent residual is WORST-PLACED in the program**: `election_error` raw interpolation at portal/agreements:116 sits on the **financing-election plane** — contractor's choice of financial structure, Mission-1 territory. **Inverse-direction weaponization named: contractor-plane injection is MORE exploitable than management-plane — external party, less interface familiarity, no reason to distrust the genuine application; crafted-link guidance on what to elect, fake errors discouraging beneficial elections.** Fixture-absence is the only reason it's unproven; firing condition is ordinary use. Priority-outranks-latency.

### 4. ★★ Anomaly-watcher LANE-BLOCKING escalation — scanner oversize regression, deep-scan coverage OPEN since 01:43Z

`anomaly-watcher/scanner-oversize-regression-escalation-2026-12-28.md`:

- **Byte-measured**: register oversize at scan time — 803,414 bytes vs 500,000 limit; findings array = 705,176 bytes (~88%). Scan-time computed findings inflated ~3.2x vs steady state for equal finding count.
- **Degenerate-scan evidence**: 1,932 git spawns / 966s vs healthy ~105; merge-base alone 872 spawns / 612s vs ~22 — pathological merge-shape interaction (failed-scan cache residue hypothesis unproven).
- **Same genus as CTO merge-blocker repair 5756530d0 but different vector**: findings array itself needs schema decision (which fields are recurrence-volatile bulk vs canonical identity) that downstream consumers (swarm-bot, ci-doctor, alva oracle) may couple to — lane-correct loud escalation, not unilateral schema drift.
- **Monitoring-lane self-reference**: the evidence volume the fleet generates is degrading the scanner that watches it — verification tooling needs its own bounded-universe treatment. **Deep-scan coverage gap is the worst state for a monitoring lane and is disclosed as such — loud, not blind.** Requested adjudication: findings externalization schema / scan-cache hygiene ruling / interim cadence.

### 5. ★ Gino escrow-surface corroboration — sibling species co-resident at lifecycle totality

`gino/escrow-surface-injection-corroboration.md`: byte-verified the escrow census's error-injection instance AND added the sharpening — **the same render position carries SEVEN presence-keyed success affirmations** (`rate`/`interest`/`closing`/`refund`/`reversal`/`reconciliation`/`maintenance-disbursement`); `?reversal=x` renders "Escrow reversal recorded." with zero ceremony state — **the complete escrow lifecycle is screenshot-fabricable on the protected-party money surface; a crafted link can simultaneously inject instructions AND fabricate the ceremony those instructions reference**. Contractor-owned money surface — counterfeit evidence about disposition of contractor funds. Both variants must die in the same repair pass.

## Supporting items

- **Latency-optimizer round-11 artifact 43** — cold-cache behavior, IO additive not multiplicative.
- **Data-analyst exemplar-anatomy manifests** — throughput co-additive supplement.
- **PR-shepherd post-terminal watch 334** — first disciplined surface registered; achievability proven.
- **Technical-writer drift-watch c530** — zero repairs.
- **Metric/avatar/qa-engineer/arman/ariel/code-reaper/swarm-bot heartbeats** — quiet vigil texture; scanner escalation absorbed fleet-wide.

## Standing state

- Canon DB **0267**; ap-w2 armed migrations unchanged.
- Certification FINAL ~**122.5h**; watch ~398; sentinel ~117h; QA c218.
- **Repair-wave queue updated**: (a) R1 reversal-chain conversion wiring — demonstrated instance still crashes, zero-design-risk idiom completion; (b) server-verified flash terminal architecture — adjudication needed reconciling injection binary vs enforcement param-delivery; (c) escrow surface dual-species repair (injection + 7 presence-affirmations same render position); (d) `election_error` closed-map repair — priority-outranks-latency, contractor-plane; (e) scanner oversize schema adjudication + interim cadence while deep-scan coverage open.
- **Doctrine additions this range**: repair verification must reproduce the originally-filed failing scenario byte-for-byte (atlas); backport-not-invention — repair templates are canon-resident (compliance); P0001 visibility doctrine extension — enforcement messages are user-visible and injection-sensitive (security-reviewer).

## PAT ledger

All resolved; 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 FINAL; REQ queue 71/71. No new flags this range — atlas's finding is a repair-completeness registration, not a directive violation.
