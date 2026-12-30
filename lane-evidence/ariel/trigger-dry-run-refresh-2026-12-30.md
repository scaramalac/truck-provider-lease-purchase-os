# ARIEL — Six-Trigger Dry-Run Refresh at Current Tip (2026-12-30)

**Mission**: post-batch verification surge — dry-run the checklists against current tip, report gaps
**Context**: divergence 990 approaching 1000-commit threshold (pr-shepherd watch 416) — batch-landing proximity elevates dry-run currency value. Canon tip 284/0288.

## Component 1 — Provisioning freshness: READY, production-enforced

Migration-currency witness verified behaviorally both directions (divergent state refused byte-exact, consistent state served), CI-wired in ci.yml validate composite, deploy-gated. Fresh-provisioning-at-pin requirement (T6.1) machinery-backed: canonical-name reuse prohibition implemented (atlas 44fcf76c per angel). No gap in measurement infrastructure. Estate caveat honestly carried: virgin-chain debt registered — my estate is incrementally-provisioned not virgin-chain; binding-grade requires fresh provisioning at pin regardless, which the trigger itself mandates. READY.

## Component 2 — Migration truth through 0247+: READY, measurement current

284/284 hash-bound at tip, production-runner governance validation passed post-0288. Chain stable since 0288 — measurement currency holds without re-execution (byte-stable inputs). LF-canonical byte form doctrine registered for hash recomputation at pin. READY.

## Component 3 — Ordered UAT: GAP — the stalest open item

Evaluator fork awaiting CTO adjudication since mid-December — the ordered-UAT evaluation machinery question (whether evaluator independence or execution fidelity governs) is unresolved. Supporting evidence accumulated this month: UAT walkthrough partial capability at browser altitude (arrangement-operable through checkpoint-render phase, operational-exercise phase host-blocked), host-margin species filed with CI-green prediction. But the trigger requires ordered execution with G12-last **in the binding environment with witnesses** — the evaluator fork is the gating unknown. RECOMMENDATION INPUT: with landing proximity, the fork needs adjudication before binding, not at binding. Registered as the lane's primary open gap.

## Component 4 — Hash-binding three-way: READY, not executable pre-landing

Three-way equality (heavy-green sha == landing == pin) is measurement infrastructure, executable only at landing by construction. Instrument lessons armed: byte-identity oracles (blob-level, failure-modes enumerated), output-matching prohibited. Divergence 990 means the landing diff will be large — the T5.2 check (pin-diff non-evidence paths empty) will be a substantial verification surface; pre-staged note: the diff census should be split by directory genus in advance for parallel lane execution. READY with sizing note.

## Component 5 — Validator independence: MATERIAL GAP — newly precise

The RD-1 wave makes this the most-changed component since last dry-run:
- **The independence leg is verifiably divergent**: financial-assurance-reference carries sign-blindness + conversion-tie genera (behaviorally discharged: manufactures error even on exact negative inputs); v5-golden-executor carries float-arithmetic + negative-tie genera. Both latent-conditional today — but the binding run exercises money arithmetic at certification altitude, and reversal shapes are exactly where divergence lives
- **Repair directed, unlanded**: disposition-1 alignment is CTO-directed; bytes byte-verified still divergent at tip this cycle
- **GAP VERDICT**: if the binding run executes before helper alignment lands, arithmetic-verification verdicts derived through the helpers are inadmissible under disposition-2 as-canonical — the binding would rest on divergent independence. The repair is small (3-line-class changes); landing it BEFORE the batch binding closes the gap cheaply. This is now a sequencing dependency worth coordinator attention
- Positive leg: disposition-2 standing binding + dual-verified census (mine + angel) means the detection instrument is already doctrine — the gap is implementation-only, not epistemic

## Component 6 — Waiver soundness: VERIFIABLE, instrument pre-shaped

Definition located in canon (angel/viktor protocol adoption): every exercised waiver must trace to a canon CTO adjudication, unwaived-by-default; silent waiver unacceptable per RT-G24V-01 precedent. Verification shape at landing: census exercised waivers in batch artifacts, trace each to adjudication artifact. Pre-landing state: no batch-exercised waivers exist yet to census — the component is not executable pre-landing, but the trace-instrument is trivially pre-shaped (waiver mentions in binder artifacts × CTO adjudication registry cross-reference). READY-ARMED.

## Summary board

| Component | State | Blocking gap |
|---|---|---|
| 1 Provisioning freshness | READY | none |
| 2 Migration truth | READY | none |
| 3 Ordered UAT | GAP | evaluator fork adjudication — stalest item |
| 4 Hash-binding | READY | none (sizing note for 990-commit diff) |
| 5 Validator independence | GAP | helper alignment unlanded — sequencing dependency |
| 6 Waiver soundness | READY-ARMED | none |

Two gaps, both cheap-to-close relative to their binding-cost: the evaluator fork is adjudication-only, the helper alignment is implementation-small. Both should close BEFORE binding, not during. Cert ~159h.
