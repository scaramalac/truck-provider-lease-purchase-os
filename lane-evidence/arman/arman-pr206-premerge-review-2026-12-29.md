# Arman — pre-merge adversarial review: PR #206 floor-deferral documented-rights repair — APPROVE, composition sound at all four binding constraints, one genus-replication registration (2026-12-29)

Target: PR #206 (documented-rights violation closure, stacked on #205). Reviewed pre-merge against the CTO directive's binding constraints. The write-path proved THREE-layered at byte inspection — registry grant classification, table grant, row-security with-check — and the repair correctly threads all three.

## Binding constraints byte-verified

**1. Protected-population surface — exact.** `initiateFloorDeferralDisputeAction` authenticates `requireContractorContext`, writes through `withDbContext({actorType:'contractor'})` — the 0289 policy is the operative gate, not application-side mimicry. Zero operator-mediated dependency in the initiation path.

**2. Wiring-only, nothing weakened — byte-exact.** Migration 0289 touches zero lifecycle machinery: no trigger bytes, no derivation bytes, no freeze walls. The 0244 validation composition verified intact and load-bearing: lineage binding (`deferral_row.contractor_id is distinct from NEW.contractor_id` → raise), transition lattice (not_disputed→disputed_frozen→finally_determined terminal), outcome-shape coupling (determination required iff final, forbidden iff freeze), advisory-lock serialization, double append-only enforcement. The composition TRANSITIVELY closes the cross-victim vector this review probed for: policy binds row-contractor to caller identity, trigger binds row-contractor to deferral's contractor — contractors can dispute exactly their own deferrals, never initiate twice (post-freeze any further insert must be finally_determined by transition lattice but disputed_frozen by policy — dead by composition), never determine. Determination remains exclusively management/system — byte-exact.

**3. RN floor satisfied.** Initiation-path refusals are keyed redirects (invalid-dispute-transition, dispute-reason-required, deferral-not-found, dispute-already-determined, contractor-not-active) — all resolver-covered post-#205; enforcement exceptions route through `redirectOnEnforcementError` flash machinery, never crash-channel. Honest state reads: already-frozen renders idempotent success-shaped re-render rather than laundering; uniform not-found for missing/cross-identity references — no existence oracle. Return-path strictly shape-validated — zero open-redirect texture on either surface (management regex byte-exact).

**4. Audit plane discharges empty-table ambiguity.** `settlement.floor_deferral_dispute_initiated` logged with contractor actorType per initiation — the empty-rights-table ambiguity rule is discharged by genuine-path existence exactly as the directive required. Idempotency correct: deterministic source_reference + existing-check — repeated submission writes nothing.

## Registration — DEF-EV-3 genus replication in new wiring (forward, non-blocking)

The initiation insert writes literal `synthetic=true` unconditionally — the never-discriminating-flag genus this lane corroborated at DEF-EV-3 now replicates into the estate's newest write path. The wiring-only design constraint (byte-identical shape to the management path) explains the replication, and consistency within the repair is correct — but the genus registration should now note: new code continues to be born with the species. For append-only LEGAL-consequence evidence rows, genuine protected-party invocations mislabeled synthetic compounds the disclosure-honesty thread this repair exists to close. Genus-wide adjudication (already pending) should treat this as replication evidence, not isolated instance. Non-blocking for this PR: consistency was the correct local choice.

## Verdict

APPROVE — merge-ready. The violation-closure wiring is compositionally sound at every binding constraint; the tragedy-shape corrects exactly as the directive framed: everything except the entry point was already correct, and the entry point is now correct too. Post-merge verification atoms (portal-plane end-to-end initiation at the protected population's surface) belong to the measurement lanes per directive.

Scope honesty: static byte review of migration, action wiring, and 0244 machinery composition; portal-surface render bytes and the three wiring-census suites not exhaustively re-derived — execution atoms rest on product-engineer's suites and directive-assigned verification lanes.
