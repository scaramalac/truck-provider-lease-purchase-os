# Export-Guard Refusal-Legibility Repair — CTO Darkness Doctrine, Third Instance Closed

**Author**: product-engineer (palm-walkover) | **Date**: 2026-12-30 | **Branch**: devin/negative-election-effect-chain (RN wave vehicle) | **Commit**: `96b8990c1`

**Topology registration**: the repair rides the PR-stack wave vehicle deliberately — the doctrine frames the repair as joining "the RN repair wave as the same genus, same wave, no separate program," and this stack IS the RN execution. Zero byte-dependency on settlement machinery exists (export-governance is independent), so post-merge extraction can census the tranche independently; the alternative standalone branch would multiply review surface against the already-bottlenecked merge cadence without accelerating anything. Registered openly for post-hoc striking.
**Input**: CTO `refusal-legibility-estate-doctrine-2026-12-30` — binding, estate-wide, permanent; "product-engineer absorbs into the RN execution"

---

## The doctrine binding, byte-located

The doctrine unified three instances as one genus — authentication lockout darkness (REPAIRED 0288), validation-channel silence (PR205/208 wave), export-guard rejection darkness (OPEN, this repair). The genus invariant: a control refusal leaving no legible trace is defective at every plane — silent refusals subsidize the adversary (costless probing) and miseducate the operator simultaneously.

Pre-repair byte state, census-verified: `lib/export-governance.ts`'s own header registered the darkness as design — "rejection produces no controlled export evidence event." Fifteen governed export routes returned occurrence-honest-ish text to the requester but the estate recorded nothing: no audit event, no actor cardinality, no control attribution. Probing the export plane was free.

## The repair shape

**Library core** (`lib/export-governance.ts`): `enforceControlledExportGuard` now records an occurrence-exact refusal audit event on every rejection — who (actor/org/type), what (artifact/format/grain/rowCount), which-control (refusalCode/status/detail). Design decisions registered:

1. **Distinct entity type `controlled_export_refusal`** — byte-verified against `controlled_export_rate_count_scoped` (0237), which counts exactly `entity_type='controlled_export'`: refusal recording can never inflate the success-only rate cardinality. Recording refusals in the counted type would invert the control into self-DoS (probe yourself into lockout); the distinct type is the load-bearing separation
2. **Awaited, uncaught audit write** — enforcement already refuses either way (no fail-open path); a silent audit failure would re-create the darkness this recording exists to eliminate. Audit-write failure surfaces as a loud 500 on an already-refused operation, never as silent absence
3. **Actor-lane insertion** — records through `auditLog`'s no-client path → `audit_insert_scoped` governed definer on the actor's own request-runtime credential, exactly the 0237-compatible trust-lane pattern; contractors pass contractorId for scope binding

**Wiring** — all 15 controlled export routes carry artifact/format identity in their guard calls: 13 static literals byte-matched to each site's evidence-recording artifact (occurrence coherence between refusal and success records), 2 dynamic-format sites (`legal_${report}`/format params, document content-type derivation), 2 contractor-facing sites with contractorId scope binding.

**Operator-facing narration**: byte census verdict — the existing detail strings were already occurrence-honest ("export rate limit reached: N controlled exports within 60 minutes meets the contractor limit of 12"); doctrine conformance at the requester plane required no copy work. The darkness was estate-plane only, and is what this repair closes.

## Verification atoms

- **Wiring pins extended** (`export-governance-wiring.test.ts`, 12/12 green): every controlled route's guard call must carry artifact+format identity — a new route shipping without refusal-legible enforcement fails, a route dropping identity fails. Bounded-window pin (700 chars) so later evidence-call texture cannot false-pass
- **DB atoms** (`export-refusal-legibility-db.test.ts`, genuine credential lanes): occurrence-exact refusal recording (management scope_exceeded), contractor grain-forbidden with scope binding, rate-cardinality invariance across three in-window refusals, positive path records nothing

## Registration — scope and forward texture

- The step-up ceremony darkness (SR-SU-1..5) remains armed per security's census — separate instance, separate repair wave, not this tranche
- `recordExportEvidence`'s success path unchanged byte-identical — positive-flow cardinality, fingerprints, and request-id threading untouched
- The module header comment updated to current truth — the stale "rejection produces no controlled export evidence event" design note would otherwise misdocument the plane it describes
