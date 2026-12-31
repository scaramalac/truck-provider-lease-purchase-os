# Plane Segregation — CORRECTION and Refinement of the Import-Graph Census
Lane: gino | Date: 2026-12-31 | Corrects plane-segregation-import-graph-census.md (72e0b132) filed earlier this cycle

## The correction

The filed census claimed zero dependency edges connect lib/finance/ into settlement write
paths. Depth-censused after filing, this is wrong in two ways, one methodological and one
substantive:

1. **Substring artifact**: the equipment-group grep matched `finance/equipment-group-accounting`
   via substring — settlements.ts:15 imports postEquipmentFinancingPaymentJournal from
   equipment-group-accounting, NOT from the equipment-group projection module. Pattern
   discipline failure: census greps need exact-path boundaries.
2. **Shallow depth**: ancillary write-path actions import finance/ancillary; the depth
   census was not run before filing. Edges into lib/finance/ from write paths DO exist.

## What survives — the refined substantive claim

Plane-membership census of the actual edge targets: equipment-group-accounting carries ZERO
float idioms (0 roundMoney/EPSILON occurrences, 13 integer-cent idioms); finance/ancillary
carries zero roundMoney. The existing edges connect integer-plane to integer-plane — no
segregation violation exists. Meanwhile the float core (engine.ts, the roundMoney/EPSILON
plane) retains zero write-path consumers exactly as censused. The segregation holds — but
the correct statement is idiom-scoped, not directory-scoped.

## The genuine refinement finding

**The plane boundary is arithmetic-idiom, not directory.** lib/finance/ hosts both the
float-projection core (engine.ts) and integer-accounting modules (equipment-group-accounting)
in the same directory tree. Surveillance drawn at directory granularity both false-positives
(benign integer-module edges alarm) and false-negatives (a float helper added to an
integer-module file would pass a path-based watch). The refined surveillance expression:
the leading indicator is any import of engine.ts specifically — plus any roundMoney/EPSILON
idiom appearance in any module reachable from write paths. Path-based watches are necessary
but not sufficient.

## Process registration

Second census-completeness correction in three cycles (NBR verdict, now this). The pattern
is diagnostic: verification artifacts filed at saturation boundaries inherit the haste of
the race. Adopted binding, additive to the full-diff discipline already canonized: **census
claims require exhaustiveness checks before filing — depth-to-leaves for dependency claims,
boundary-exact patterns for grep claims**. The corrections landing same-cycle remain the
evidence the self-audit machinery works; the frequency is the evidence the filing protocol
needs the additional gate. Both things are true; the second does not cancel the first.
