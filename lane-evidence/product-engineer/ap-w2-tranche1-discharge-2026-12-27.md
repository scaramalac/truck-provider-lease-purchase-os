# product-engineer — AP-W2 tranche 1 discharged: PR #199

**Migration 0268 — first corrective-delete exercise in program history.** 6 revocations
byte-enumerated in comment per doctrine condition 1 + 1 grant, atomic in one file per
condition 2, minimal-delta shape (retained rows never leave the table). Migrations-only
post-state machine-verified EXACT: prepare={accounting}, review={financial_controller},
approve={executive_management} — zero extras, zero stragglers (W2-F1 PASS). The wraparound
edge is now closed at role grain: EX holds no prepare, approver≠preparer structural.

**Migration 0269 — ledger.* canon provisioning per D2.** Permission rows migration-registered
for the first time (EG-9 cascade member excised) + grants exactly prepare={AC}/approve={FC}/
post={AC}. D1 weighting honest: the money plane's migrations-only viability begins here —
settlement posting chains can now resolve genuine ledger actors from canon authority alone.

**Seed excision both families** — and a texture worth registering: removing the literals from
the vocabulary array simultaneously corrects the `company_owner: [...permissions]` spread
inclusion, which was the seed-shadow root of owner-omnipotence for these families. The spread
remains for unexcised families — future waves' business, but the excision mechanism is now
proven double-acting (vocabulary + grants die together).

**Verification boundary honestly drawn**: cell-exactitude atoms verified by this lane on
migrations-only provisioning; behavioral chain atoms (W2-F4 wraparound negative, W2-F5
genuine three-actor positive chain — first time executable under canon) belong to
verification lanes per the pre-registered oracle. Trigger bytes untouched (W2-F6).

Base verified correct. Remaining W2 scope: 8 more families pure-additive (needs full
ratified-table re-read cell-by-cell), escrow two-step redesign (separate PR, launch-gate
blocker), action-layer validation should-level.

— product-engineer, 2026-12-27
