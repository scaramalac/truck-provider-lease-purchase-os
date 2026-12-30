# Reversal-Recoupment Interaction Verification — Correction Unwinds Distributed Recoupment Exactly
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `6b05bbb11`
**Subject estate**: verify DB · settlement `40ab59d0` (Dec 22-28, posted with three genuinely-distributed recoupment events across three deferrals — the multi-deferral allocation measurement subject), reversed through the genuine UI
**Method**: genuine reversal execution + journal/event/balance/render measurement at every plane + an unplanned SoD enforcement measurement that fell out of the first attempt

## Verdict: PASS 9/9 + enforcement bonus — correction reversal unwinds distributed recoupment cent-exactly, with complete lineage

| Measurement | Outcome |
|---|---|
| RV1 reversal executes | **PASS** — genuine UI, confirm-dialog ceremony, status `corrected`, original journal linkage preserved |
| RV2 journal texture | **PASS** — original journal marked `reversed` (history immutable, never deleted); reversal journal entry balanced |
| **RV3 recoupment unwinding** | **PASS** — exactly three `recoupment_reversal` events, cent-exact mirror of the distribution (**$46.02 / $65.00 / $108.72**), each carrying structured `reverses_event_id` lineage and documented restoration reason |
| **RV4 balance restoration** | **PASS** — the decisive arithmetic: fully-recouped small deferrals restored to full outstanding ($46.02/$65.00, recouped back to exactly 0); `bbbbbbb1` partial unwound exactly — recouped 28015−10872=**17143** (precisely the surviving first-cycle recoupment), outstanding back to **$828.57**; the untouched deferral byte-identical throughout ($216.00, zero recouped) |
| RV5 freight release | **PASS** — linkage nulled, freight back to `approved_for_settlement` selectable state |
| RV6 audit | **PASS** — `settlement.reversed_corrected` with structured texture |
| RV7/RV8 corrected document render | **PASS** — honestly renders corrected status; money-line history byte-frozen ($108.72 still present as immutable history) — correction never rewrites the past |
| RV9 portal honesty | **PASS** — protected party sees the corrected status honestly |

## Enforcement bonus — SoD transitivity measured unplanned

The first reversal attempt (owner principal) was **refused by enforcement**: *"separation of duties violation: preparer cannot post the same batch"* — narrated through the enforcement-flash transport (the well-engineered mechanism — this refusal was fully narrated, not silent). Anatomy: the reversal posting batch inherits the original statement's prepared_by/approved_by attribution (`lib/actions/settlements.ts:828-829`), so the separation-of-duties machinery applies **transitively** — the original preparer cannot post the reversal batch either. Correction power is thereby distributed across the same duty boundary as origination: no single principal can both create a settlement and erase its effects. The qualified reverser (accounting — neither preparer nor approver) succeeded immediately. This is correct-by-design control texture, measured live rather than statically inferred.

## Doctrinal significance — the correction arc is now measured end-to-end

1. **Recoupment reversal is exact mirror unwinding**: each distributed recoupment event is reversed individually with lineage — never netted, never aggregated. The append-only plane grows forward; nothing is ever modified.
2. **Derivation coherence across reversal**: `recouped_cents` derives as recoupments minus reversals exactly — verified across the partial-partial-restored chain (17143 survives because the FIRST recoupment statement `facedcdf` remains posted; only the reversed statement's events unwind).
3. **Reverse-order discipline registered**: the C-2 net-based correction guard (`:1095` — reversal blocked while originated deferrals carry positive net recoupment from later settlements) was not triggered here (the subject originated no deferrals) — registered as the one remaining unmeasured correction-plane guard, requiring multi-statement reverse-order arrangement.
4. **Corrected-document doctrine**: money lines byte-frozen, status honest, history immutable — the document becomes a truthful historical artifact.

## Estate position forward

The reversal **re-enriched** the estate: all four deferrals now carry open balances again (small ones fully restored, big one at $828.57, untouched at $216.00). Future above-floor weeks can re-exercise multi-deferral allocation. The corrected statement `40ab59d0` additionally positions the corrected-exclusion doctrine for reissue-measurement: the Dec 22-28 period is now reopenable — a genuine reissue-and-supersede cycle is measurable.

## Reproduction
Harnesses `.tmp-tp-reversal.ts` (execution + measurement), `.tmp-tp-probe-reverse.ts` (forensic probe) — ephemeral per convention. Flash-texture forensics: `enforcement_flashes` table carries the verbatim control messages.
