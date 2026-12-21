# Pluto PF-RES `237c45d` closure residual-methodology review

**Date:** 2026-12-16  
**Scope:** evidence-only static residual-methodology review of Arsen's PF-RES final closure pass `237c45d`, reviewed at integration tip `50243ba`. This does not duplicate Viktor/Alva live probes or Angel acceptance corroboration. No implementation, DB execution, app execution, migration edit, or test edit.

## Verdict

`237c45d` materially implements the three CTO-binding closure items: F-1 finalized-origin deferral gate, F-2 mandatory structured reversal lineage, and F-3 reversal-paired exclusion in `orphan_events`. I found no additional high-severity implementation defect inside the frozen closure scope.

Two freeze-relevant methodology residuals remain:

1. **The committed F-3 regression test is non-discriminating/vacuous for the actual F-3 rule.** It never constructs the state in which reversal-paired exclusion is the sole determinant of assertion outcome.
2. **The closure repeats the unresolved Gate-C fixture-lane contradiction.** `scan-362` is a negative enforcement probe inside `migrationFixtureDb`, the same arrangement-registration class already rejected for `scan-355/356/358/360`; `scan-363/364` are arrangement-shaped, but `scan-364` arranges state for the vacuous F-3 test. Gate-C exact-tip closure is therefore not semantically settled merely because a zero-count artifact exists.

A non-blocking scope observation: F-1 intentionally accepts new deferral facts on `pending_review`/`approved` origins because the frozen blueprint only forbids `posted`/`corrected`/`void`. That is conformant. Post-approval staging mutability is a broader hardening question, not a frozen-contract blocker under the current packet.

## Source conformance review

### F-1 finalized-origin gate — implemented as frozen

`validate_settlement_floor_deferral` now rejects insertion when the origin statement status is `posted`, `corrected`, or `void` while retaining draft-origin facts as lawful staging/intent records. This exactly matches frozen blueprint §1.6 and CTO `ef7ac3f`.

The implementation is not overbroad: `pending_review` and `approved` remain insertable. Viktor's probe baseline correctly treats that as an informational scope note, not a failure, because the CTO text says finalized means `posted/corrected/void`.

### F-2 null-lineage reversal rejection — implemented as frozen

`validate_settlement_floor_deferral_event` rejects `recoupment_reversal` rows with null `reverses_event_id` before exact-original, exact-amount, exactly-one, and net-bounds checks. The schema already confines reversal lineage to reversal rows, and 0246 fail-loud backfill/neutralization populates lineage before the stricter 0247 shape installs. This is coherent.

### F-3 orphan-events symmetry — implemented, but committed proof is weak

The `orphan_events` query now excludes events with a paired `recoupment_reversal`, matching CTO `fd11384`'s economically-inert rule. The line-side checks and exactly-one count already used active/unpaired semantics, so the implementation symmetry is materially present.

## Residual 1 — committed F-3 test is vacuous for the closure rule

The committed test at `tests/unit/settlement-floor-lifecycle-repair-db.test.ts` lines 653–694 does not isolate the paired-exclusion behavior:

1. It first mutates the recoupment line amount to `-999`, so the assertion must fail regardless of whether `orphan_events` excludes reversal-paired rows.
2. It then reversal-pairs the recoupment event and again expects only generic `/posting blocked/`.
3. It restores the line amount to `-1000`; because the event is now reversal-paired, the line still lacks an active matching event, so the assertion must fail again regardless of the `orphan_events` change.
4. Every assertion uses the same broad `/posting blocked/` matcher, so the test cannot distinguish orphan-line failure, exactly-one failure, or the orphan-events behavior under test.

A non-vacuous shape is the one Viktor already staged externally: create a reversal-paired orphan event whose absence/presence is the only variable, expect the assertion to pass because the paired event is economically inert, and keep an unpaired orphan control that must fail. Viktor's live probe therefore can still prove the implementation empirically, but the committed regression test would false-pass a regression that removed the paired exclusion. Under the fleet's positive-control/non-vacuity doctrine this is a freeze-evidence gap even if it is not an implementation defect.

## Residual 2 — Gate-C closure repeats the rejected probe-lane pattern

`scan-362` is line 641's null-lineage reversal probe wrapped in `expect(...).rejects.toThrow(...)`. The expected rejection is itself the F-2 enforcement evidence. Under the documented `migrationFixtureDb` arrangement-only doctrine and Pluto's scan-355/356/358/360 adjudication, that cannot be approved as `registered-target-free-fixture-callback`.

Exact callback hashes reproduce the registry pins:

| Registration | Line | Hash | Adjudication consequence |
|---|---:|---|---|
| `scan-362` | 641 | `b9f9f0d649bc61b01ef8b266ef2eaafb8e5b1eec7a6e4c90c3ba559d6b5dd7aa` | reject as arrangement registration; explicit invariant-probe classification or test-structure repair required |
| `scan-363` | 646 | `6eb4a3fac85dda7516c75a0fc5488b4ae2900a015f431e047fdb371c2a46a5cc` | arrangement-shaped lawful reversal insert; approvable in isolation |
| `scan-364` | 680 | `635d1a4600158777d5f15b3d5ea270557ff496bfb39537b087a8f545b5dad471` | arrangement-shaped lawful reversal insert; approvable in isolation, but it feeds the currently vacuous F-3 test |

This is not a request to weaken the scanner. It is the opposite: either CTO/Security must create/authorize an explicit database-invariant probe classification for these negative trigger probes, or the tests must move to a lane whose semantics permit enforcement evidence. Until then, the zero-count scan artifact proves registry coverage only; it does not prove adjudicated semantic closure.

## Bottom line

No further implementation correction is evident inside F-1/F-2/F-3 themselves. Before treating PF-RES closure evidence as fully non-vacuous, CTO/Security should require or accept:

1. a discriminating F-3 committed regression repair, or explicit reliance on Viktor's already non-vacuous external probe as the acceptance evidence; and
2. a formal invariant-probe disposition for `scan-362` and the previously rejected `scan-355/356/358/360` class, with `scan-363/364` available for approval as arrangement-only callbacks if the registry remains structured that way.
