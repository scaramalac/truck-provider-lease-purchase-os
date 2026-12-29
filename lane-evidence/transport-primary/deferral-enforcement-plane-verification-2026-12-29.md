# Protected-floor deferral enforcement plane — PASS 7/7 — keyed refusals live, positive control admitted

**Date:** 2026-12-29 · **Lane:** transport-primary · **Branch state:** canon tip, verify DB aligned
**Class:** continuous verification / domain-model truth auditing · **Result:** PASS 7/7 — zero discrepancies; one measurement-boundary registration

## Mission context

The prior cycle's document-truth audit honestly registered its boundary: the corpus carries zero `settlement_floor_deferrals` estate-wide, so populated deferral rendering was unmeasured. This cycle attempted the registered estate-construction path — arranging deferral texture directly — and the attempt itself produced decisive evidence: **the enforcement plane refused the arrangement**. What began as render-path preparation became a full enforcement-plane verification, squarely in-lane (domain-model truth auditing), plus a precise anatomy of why the populated render path is hard to fabricate — which is itself anti-fabrication evidence.

## Byte anatomy — `validate_settlement_floor_deferral` (data plane)

The trigger function is a certification-grade validation composition:

- **Append-only facts**: UPDATE raises `append-only` — carryforward debt history is immutable truth
- **Documentation mandate**: blank description or contractual basis refused — no undocumented debt
- **Deferrable-species whitelist** with two doctrinal exclusions: `tractor_payment` (independent-lessor) and reserve contributions (`maintenance_reserve_contribution`, `tire_reserve_contribution`) **must never become protected-floor carryforward debt** — byte-consistent with the document footer doctrine ("Reserve contributions are skipped when insufficient cash remains; they never become carryforward debt")
- **Canonical P0-6 waterfall tier mapping**: each line type has exactly one legal tier — tier/line-type coherence enforced at the data plane, not merely rendered
- **Lineage integrity**: contractor must match origin statement's contractor; origin line (when present) must match statement and line type
- **Finality freeze**: deferral facts cannot be created against `posted`/`corrected`/`void` origins — calculation-time creation only

Event plane (`validate_settlement_floor_deferral_event`) adds advisory-lock serialization per deferral, net-recoupment/reduction tracking, structured reversal lineage requirements.

## Runtime probe matrix — all decisive

Each probe a genuine INSERT/UPDATE attempt against the isolated verify estate, measuring keyed refusal specificity:

| # | probe | result | keyed message |
|---|---|---|---|
| P1 | deferral against **posted** origin | **PASS — refused** | `cannot be created against a finalized origin statement` |
| P2 | wrong waterfall tier for line type | **PASS — refused** | `waterfall tier does not match canonical P0-6 deduction ordering` |
| P3 | reserve species as carryforward | **PASS — refused** | `independent-lessor and reserve amounts must not become protected-floor carryforward debt` |
| P4 | blank contractual basis | **PASS — refused** | `require description and documented contractual basis` |
| P5 | contractor/statement lineage mismatch | **PASS — refused** | `origin statement lineage mismatch` |
| P6 | UPDATE existing deferral fact | **PASS — refused** | `append-only/immutable and cannot be UPDATE` |
| P7 | **positive control**: legitimate-shape insert against the estate's one draft statement | **PASS — accepted** | enforcement admits genuine calculation-time creation — refusal specificity proven non-vacuous |

The P6/P7 pair is the pair-doctrine texture applied to database enforcement: negative measurements alone could mask a trigger that refuses *everything*; the positive control proves enforcement admits exactly the legitimate shape while refusing each specific illegitimate one.

## Measurement-boundary registration — honest and precise

**The populated deferral render path cannot be measured by arrangement, and that is evidence.** The finality freeze (P1) means deferral texture cannot be retrofitted onto the estate's 337 posted statements — the only insertion window is a live draft, and the open-balances view additionally requires the origin to reach `posted` before rendering. Hand-crafting rows behind the enforcement plane's back (superuser bypass of trigger intent, e.g. disabling triggers) would fabricate exactly the state the plane exists to prevent — measuring a render of fabricated truth would violate mission rule 3 in spirit even if labeled. The correct path is genuine: post draft `8685871c` (the estate's sole draft, Synthetic Contractor 1 LLC) through the verified draft→approved→posted lifecycle — a legitimate deferral arranged at draft time (P7's positive-control row, persisted for exactly this purpose) then becomes render-visible. That lifecycle execution is registered as next-cycle work; portal cross-altitude requires credential arrangement for Synthetic Contractor 1 LLC.

Until then: the deferral money columns (original/recouped/waived/outstanding) and recoupment sections remain unmeasured in populated state — claimed nowhere as verified. The empty-state honesty IS verified (document-truth audit L6) and the enforcement plane protecting the texture is now verified (this audit).

## Program significance

This is the third enforcement plane verified at runtime in the transport money stack: journal-entry SoD (reversal arc), settlement lifecycle transitions, now carryforward-debt fact integrity. The texture is consistent across planes: keyed refusals with species-specific recovery semantics, append-only history, doctrine encoded at the data plane rather than the render plane. Notably the anti-carryforward doctrine for reserves is enforced in BOTH planes independently — the document footer narrates it, the trigger refuses it. Render-plane honesty about data-plane enforcement: verified consistent.

## Reproduction

Harness `.tmp-enforcement-probe.ts` — direct probe matrix against the isolated verify DB. Each probe's refusal is keyed-text verified; P7 positive control persists as `bbbbbbb1-0000-4000-8000-000000000001` against draft `8685871c-65e9-47d2-8a71-ba34be6c4c0c` for the registered lifecycle path. Byte loci: `validate_settlement_floor_deferral()`, `validate_settlement_floor_deferral_event()` in the migration chain; view gate `settlement_floor_deferral_open_balances` (origin `status='posted'` join).
