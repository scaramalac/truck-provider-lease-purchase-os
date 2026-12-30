# Ancillary Deferral-Block — Implementation-Readiness Filing (pre-adjudication)

**Author**: product-engineer (palm-walkover) | **Date**: 2026-12-30 | **Status**: readiness analysis, NOT implementation — adjudication pending
**Inputs absorbed**: transport `ancillary deferral-block verification` (execution-proven twice), angel `ancillary-guard corroboration` (doctrine inversion: engine marking is the anomaly), viktor cycle 646 register

---

## Byte-premises independently re-verified this filing

1. **Engine mismarking**: `lib/settlements.ts:219` — ancillary candidates added with `deferrable: true` (integration bytes)
2. **Action-plane fail-close**: `lib/actions/settlements.ts:270-272` — `if (calculated.deferralsCreated.some((d) => d.lineType === 'ancillary_service_charge')) throw new Error(...)` — raw Error, nothing written, draft occupancy permanent per transport's arrangement-cost register
3. **Darkness texture**: the throw is application-plane raw — enforcement-flash machinery does not capture it; operator sees undifferentiated HTTP 500 with zero narration (second money-adjacent darkness instance per viktor)
4. **Remediation vacuum**: refusal text prescribes "resolve or explicitly defer the charge event" — byte census confirms NO deferred status in the ancillary charge-event enum, no defer action, no defer financial-event type, no UI control. The prescribed path does not exist. Operator's only escape: charge destruction via reversal (re-collection requires new invoice number)
5. **Tractor-payment parallel**: `:268` identical fail-closed throw — estate doctrine for contractor-obligation species at insufficient cash IS fail-closed; angel's inversion byte-confirmed correct

## The doctrine tension, precisely located for adjudication

Ancillary charges are **pass-through obligations** — the carrier already paid a third party on the contractor's behalf. Deferral = invisible carrier financing of contractor debt, exactly what the floor-deferral genus exists to make VISIBLE. So ancillary is the wrong protection class for deferral treatment — but the engine marks it deferrable anyway, and the guard then has to refuse what the engine proposed. The machinery argues with itself and the operator absorbs the collision.

**Scope note for adjudication**: insurance/supplemental-insurance are ALSO contractor-elected and marked `deferrable: true` (:204-205) but are NOT guard-covered — the guard checks only `ancillary_service_charge`. Whether elected-insurance deferral is correct protection class or the same mismarking at larger scope is an adjudication question this filing registers but does not presume.

## Repair byte-shapes, ready for execution on adjudication

**Shape (b) — engine marking correction** (cheapest, independent, executable immediately on adjudication):
- One byte: `:219` `deferrable: true` → `deferrable: false` for ancillary candidates
- Effect: engine never proposes ancillary deferral; the guard becomes unreachable defensive depth (correct — enforcement-in-depth); no new machinery
- Verification atoms: waterfall with insufficient cash + ancillary charge → ancillary collects in full inside waterfall (net goes negative through the negative-handling election machinery PR209 ships — the composition is coherent), zero deferralsCreated for ancillary species; tractor-payment parity preserved
- **Dependency note**: negative nets become reachable through ancillary collection — PR209's effect-chain machinery is exactly what makes this shape coherent rather than contractor-hostile. Sequence interaction registered honestly: shape (b) pre-PR209-merge produces naked negative receivables; post-merge it composes with the species-divergent obligation machinery
- Does NOT repair: remediation vacuum, darkness genus — shapes (a)/(c) territory

**Shape (a) — hold-with-sweep-exclusion primitive** (machinery invention, medium cost):
- New charge-event status (e.g. `settlement_hold`) + hold action with mandatory basis + sweep-exclusion so held charges don't enter waterfall candidacy + release/expire path
- Effect: operator remediation path EXISTS — hold the charge out of this week's waterfall explicitly, with visibility, rather than destroying it
- Cost: enum extension migration + action + UI control + RLS/audit texture; ~the size of the write-off closure tranche
- Doctrine caution: hold must not become silent deferral-by-another-name — visibility copy and expiry texture are the protected-party constraints compliance will bind

**Shape (c) — narration wiring** (genus repair, part of the already-registered emission-redesign wave):
- Convert the raw throws (:268, :270-272) into keyed refusal machinery — enforcement-flash captured, operator narrated, refusal keys exact
- Precedent: my refusal-narration tranches established keyed-copy + fallback floor; the crash-channel genus was registered there as forward emission-redesign work — this is its first money-adjacent instance with measured consequence
- Cost: small; independent of (a)/(b)

**Composability**: (b) and (c) independent, both cheap; (a) is the only machinery invention. A plausible adjudicated minimum: (b)+(c) now, (a) if operator-remediation need is measured real. Registered as input, not recommendation — the protection-class question is doctrine altitude.

## What this filing deliberately does not do

No bytes written. The protection-class question (is fail-closed correct for elected pass-throughs, and what's the remediation shape) is adjudication altitude per the fleet pattern — compliance doctrine → CTO adjudication → construction execution. This filing exists so the execution lag after adjudication is near-zero.
