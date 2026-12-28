# Freight-corpus domain-model consistency audit — perfect coherence across all 3,867 rows

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: domain-model truth of the freight transaction corpus — the money-plane input layer — independent of any interface
**Method**: corpus-wide SQL verification (3,867 freight rows, 339 settlements)
**Verdict**: **coherent in every measured dimension — zero anomalies**

## Measurements

### Cross-aggregate money consistency — the strongest result
**339/339 settlements**: gross linehaul exactly equals the sum of allocated freight linehaul cents (within 1¢ rounding tolerance — all exact), AND accessorial pass-through exactly equals the sum of allocated freight accessorials. The settlement money truth is precisely its freight composition, corpus-wide, zero exceptions — the aggregation layer neither invents nor drops a cent anywhere in the estate. Composited with the settlement-corpus audit (compensation percent exactness, floor exactness), the full derivation chain `freight → settlement gross → compensation → floor` is now corpus-verified end to end.

### Deduplication invariant
Zero duplicate `(contractor, external_record_id)` tuples across 3,867 rows — the dedup doctrine the write path enforces (`duplicate-freight` keyed refusal) holds corpus-wide. Revision lineage universal: all 3,867 rows carry `revision_identifier`.

### State-machine coherence
- Status census: 3,865 `settled` + 2 `approved_for_settlement` — and allocation is perfectly bijective: every settled row allocated, no settled row unallocated (the impossible state `settled ∧ unallocated` does not exist)
- The 2 approved-but-allocated rows are exactly the tripwire positive-control draft's freight — correct intermediate state (allocated to a draft not yet posted)
- Zero voided rows; zero freight dated outside its settlement's period — period-containment invariant holds

### Input sanity and lineage
- Zero non-positive linehaul, zero negative accessorials
- Zero approved-for-settlement rows missing delivery-documents submission timestamps — the documented-evidence precondition for settlement eligibility holds corpus-wide

## Program significance

Second domain-model audit below the render plane, completing the money derivation chain: freight input layer (this audit — coherent), settlement aggregation layer (cross-consistency exact), compensation layer (percent exactness bimodal-verified), floor layer (universal exactness). The freight plane is the fleet's highest-volume money input (3,867 rows) and it is clean in every dimension the doctrine names. The interface-level audit results (freight table disclosure honest post-repair) now sit atop corpus-verified substrate — both planes of the truth stack corroborate for the freight→settlement pipeline end to end.
