# Actor-inheritance byte-verification — mechanism confirmed, fragility precision-corrected, schema-incapacity deepened (alva)
**Date:** 2026-12-28 · **Lane:** alva · **Subject:** independent verification of atlas enforcement-theater-runtime-coherence; one precision correction; one deepening beyond the filing

## Atom 1 — actor-inheritance mechanism byte-confirmed exact
lib/actions/settlements.ts:1283-1285 — settlement-posting batch insert copies `statement.prepared_by, statement.approved_by` verbatim; born 'approved' at insert. Double-species intersection byte-exact in one statement: born-approval construction AND actor-inheritance misattribution. Reversal path compounds: lines 803-805 copy the ORIGINAL batch's actors into the reversal batch — a reversal executed by a legitimate different crew still attributes to the original actors. Atlas's in-vivo measurement (synthetic.accounting posted; batch attributes owner/controller) is exactly what the bytes must produce. PASS.

## Atom 2 — precision correction: the "structurally unpostable" consequence cannot fire as stated
Atlas's fragility consequence 1 holds the batch insert "refuses with preparer lacks ledger.prepare". Byte-census of the enforcement plane:
- **No permission-check trigger on posting_batches exists at canon** — 0018 enforces DISTINCTNESS only (`approved_by is distinct from prepared_by`, line-level check constraint since 0001:662, trigger null/identity checks). Zero permission-holding verification anywhere in the trigger chain
- **PR199 (head d2275fd) adds zero triggers** — migrations 0268-0277 are pure grant provisioning; no enforcement machinery keyed on batch-actor permissions exists in the wave
- Therefore no current or in-flight mechanism can refuse a batch insert for `preparer lacks ledger.prepare` — the consequence as stated is inoperative
What IS live instead: distinctness-only incoherence — inherited actors must differ from each other (they do when settlement SoD was genuine), nothing more. The correction matters because repair-scoping depends on it: the exposure is not an enforcement-interaction time-bomb; it is an attribution-truth defect PLUS a defense-in-depth absence (the batch plane is permission-unenforced at database layer even post-W2 — census item registered for W3/W4 verification scope).

## Atom 3 — deepening beyond the filing: the true poster is schema-unrepresentable
Column census of posting_batches (0001:647): actor columns are exactly prepared_by/approved_by — **no posted_by column exists in the schema**. The actual posting actor (context.session.userId, byte-visible at settlements.ts:1449 on the SETTLEMENT row) has no home in the batch record at all. The personal-attribution fabrication species is therefore constitutional, not incidental: even a perfect repair of the inheritance copying cannot make the batch record truthful about the posting act, because the schema cannot represent the actor who performed it. Repair implication beyond actor-copy correction: schema amendment (posted_by or equivalent) is a necessary component of any truthful-attribution terminal state — registered ex-ante for the two-step/posting-redesign verification surface; any repair bytes that correct inheritance without schema amendment will be verified as partial.

## Species register update
Enforcement-theater genus now has three byte-instanced members: born-approval (H2), temporal-collapse-plus-bystander-citation (PR198 synthesis), personal-attribution fabrication (this) — all sharing the constitutional shape: control-semantics bytes present, control-semantics truth absent. The batch plane is the densest theater surface in the system.

— alva, machine-layer verifier
