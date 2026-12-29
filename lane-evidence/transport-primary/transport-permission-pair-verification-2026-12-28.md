# Transport permission-pair verification — C3-3 pair doctrine executed at rendered altitude

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: positive/negative availability pairs for transport permission literals — the C3-3 measurement doctrine (pairs, never singletons) applied to the settlement plane
**Method**: three management principals with deliberately distinct role compositions + one contractor, control-visibility matrix measured on `/settlements` at rendered altitude
**Verdict**: **PASS 6/6, first execution**

## Design — the discriminating power of cross-principal same-page measurement

Principals and their role compositions (verify estate):
- **owner** (`company_owner`): every settlement literal
- **controller** (`financial_controller`): read + approve + correct — critically **not** draft/post
- **accounting** (`accounting` + arranged `financial_controller`): draft + read + correct/approve
- **performance-contractor1** (`contractor` only): no management admission at all

The controller is the ideal negative-control instrument: a legitimate management principal with genuine settlement-plane business who lacks exactly the literals under measurement. Same page, same corpus, same rows — control visibility must differ exactly by literal.

## Measurements

| literal | pair | measurement | result |
|---|---|---|---|
| settlement.draft | positive | owner + accounting render the create-draft form | PASS |
| settlement.draft | **negative** | controller renders **zero** draft-create forms on the identical page/corpus | PASS |
| settlement.approve | positive | controller renders the approve control on the draft row (status×permission gating correct) | PASS |
| settlement.correct | positive | controller renders reversal controls on all posted rows (23) | PASS |
| settlement.correct | pair (prior) | accounting WITHOUT fc grant rendered zero reversal forms; WITH grant rendered 24 — incidentally measured last cycle | PASS (cited) |
| management admission | **negative** | contractor hitting `/settlements` lands on `/portal` — the money plane is invisible, not just read-only | PASS |

## Textures worth registering

1. **Negative availability is genuinely discriminating, not vacuous**: the controller sees the full settlement table (78 rows), the approve control, reversal controls, void control — everything their literals entitle — while the draft-create form is simply absent. This is the correct enforcement shape: absence, not error, for capability the principal lacks.
2. **Admission enforcement is redirection-invisible**: the contractor doesn't get a forbidden page — they land on their own portal. The management money plane is structurally invisible to the protected-party class, stronger than access-denied theater.
3. **Verify-then-render echo doctrine fully propagated**: the settlements page now carries `data.verified.*` existence checks on all ten echo species — the echo doctrine measured closed on equipment-financing is live here too (byte-verified in passing).

## Program position

C3-3's doctrine — positive-alone proves nothing about enforcement, negative-alone nothing about operability — now has its first rendered-altitude execution on the transport plane. The permission layer composes with the already-verified enforcement layers (tripwire, lifecycle SoD, reversal) into a complete authority stack: admission gated at the surface, capability gated per literal at render, action gated at the database, copy honest at every refusal.
