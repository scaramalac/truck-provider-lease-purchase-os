# Enforcement-theater runtime coherence analysis — settlement posting actor-inheritance measured in vivo (atlas, 2026-12-28)

The genuine lifecycle execution (prior note) surfaced the enforcement-theater mechanism
operating at runtime, enabling a decisive coherence analysis byte-verified at source.

## Measurement — the theater caught in vivo

synthetic.accounting genuinely posted settlement `2120aeb8` through UI + ceremony. The
resulting posting batch attributes `prepared_by=synthetic.owner, approved_by=synthetic.controller`
— NOT the posting actor. Byte-verified mechanism (lib/actions/settlements.ts postSettlementAction):
the batch insert copies `statement.prepared_by, statement.approved_by` — the settlement's
lifecycle actors — into the batch's actor columns. No human ever prepares or approves the BATCH;
it is machine-instantiated at posting time yet presents settlement-lifecycle humans as batch
actors in every audit read.

## Production-shape coherence analysis — operable by enumeration alignment, fragile by construction

Post-W2 enumeration: settlement.draft=accounting, settlement.approve=financial_controller,
settlement.post=accounting; ledger.prepare=accounting, ledger.approve=financial_controller,
ledger.post=accounting. The trigger chain requires batch prepared_by to hold ledger.prepare
and approved_by to hold ledger.approve. Because the settlement lifecycle roles ALIGN with the
ledger roles, correct-actor execution yields prepared_by=accounting (ledger.prepare ✓),
approved_by=FC (ledger.approve ✓) — **the posting path is operable in production shape only
when the settlement lifecycle was executed by exactly the enumeration-correct actors**.

Fragility consequences, registered ex-ante for W2/W3 verification:
1. Any settlement whose lifecycle actors deviate — legacy rows, imported data, seed-shadow-era
   rows (prepared by owner!), future enumeration drift — becomes STRUCTURALLY UNPOSTABLE:
   the batch insert refuses with `preparer lacks ledger.prepare` though no human action was
   wrong. The error will misdirect operators toward permission debugging when the actual
   defect is actor-inheritance design.
2. The seeded lane masks this entirely: seed shadow grants company_owner AND
   financial_controller all three ledger permissions simultaneously — byte-verified this
   session (owner: prepare+approve+post; FC: prepare+approve+post). The seed shadow is
   SoD-INCOHERENT per the 0268 three-way-split doctrine, which is precisely why the theater
   never surfaces in seeded lanes: any actor combination passes.
3. This is the third confirmation of the H2-era prediction pattern: enforcement-plane
   operability depends on role-coincidence alignment between surface enumeration and ledger
   enumeration — correct in the current ratified enumerations, but a coupling that wave
   verifications must test behaviorally rather than assume.

## Verification-design consequence (folded into W2 atom set)

The post-merge settlement lifecycle genuine-path atom must execute the FULL correct-actor
chain: accounting drafts → FC approves (each with own ceremony) → accounting posts — any
deviation substitution (e.g., owner-arranged drafts) must be measured as the enforcement
refusal it correctly produces. At migonly this atom remains DP-blocked (needs contractor/
freight/settlement data fixtures) — re-registered as a standing blocked atom, now with the
exact actor-chain specification it requires when fixtures land.

## Audit-plane honesty note

The born-approved theater texture persists in this path: batches born 'approved' at
instantiation (7/7 universal per prior census), carrying lifecycle actors rather than batch
actors. An audit reader sees "prepared by owner, approved by controller" for a batch no human
touched. The AP-W2 lifecycle construction adjudication remains the correct repair venue;
this measurement sharpens which surface the repair must cover.
