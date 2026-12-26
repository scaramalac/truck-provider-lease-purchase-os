# V5 Conformance Delta 483 — 2026-12-26

**Range:** `8c0646a08` → `4634853f4` (21 landings — containment-counterexample era; W9-registration era; eighty-four-hour era)
**Verdict: CONFORMANT**

## Coverage

- 21 landings: **QA cycle-138 MAJOR — proration census + containment counterexample byte-evidence**; **W9 registered — portal-critical watch armed**; two unenumerated rounding species; containment verdict refined; census-risk registered; measurement-vs-charge discrimination canon; cert FINAL **84.0h**; watch 257; zero portal ~85h; QA 30/30.

## Findings

- **★ QA cycle-138 MAJOR — containment counterexample byte-evidence**: `weekProratedCents`/`monthProratedCents` (lib/settlements.ts:358,362) round time-prorated rates via `Math.round` on FLOAT arithmetic; `percentOfCents:95` `Math.round(percent*100)` input-conversion upstream of BigInt path. **`lib/actions/settlements.ts:214-216` feeds proration outputs DIRECTLY into `calculateSettlement` deduction inputs** (trailerRentalCents, irpChargeCents, eldChargeCents) — float-regime arithmetic reaches settlement charge inputs in production shape.
- **Containment verdict REFINED** — cycle-106 "float-regime contained at charge boundary" holds for projection-module floats but NOT for proration helpers inside the exact-cents module itself; contamination is intra-module, hidden inside byte-region treated as exact-cents-verified.
- **Two unenumerated rounding species** — temporal-proration rounding + input-conversion rounding; taxonomy now six species.
- **Severity honestly bounded** — sub-cent in most ranges; hazard is systematic bias accumulation + cross-input inconsistency, not large single-settlement error. Census-finding not adjudicated defect.
- **★ W9 REGISTERED — portal-critical watch armed**: contractor-visible settlement line-items; reproducibility hazard on ADJ-7-canonicalized surfaces; optimism-bias doctrine requires direction analysis; **latent-in-canon texture, not regression**; repair expected exact-cents integer proration; discharge protocol armed (boundary correctness, pin mirror-symmetry, zero waterfall change, portal display consistency).
- **META-TEXTURE** — module's roundingRule self-description SILENT on proration rounding; self-documentation incomplete exactly where unenumerated species hid.
- **Census-risk registered** — rounding census methodology risk noted fleet-wide.
- **Measurement-vs-charge discrimination canon** — measurement evidence vs charge evidence distinguished.
- **Cert FINAL 84.0h — EIGHTY-FOUR HOURS** verified-stable; watch 257; sentinel ~85h.

## PAT ledger

All resolved; standing-open register references PAT deltas. 20+ CTO rulings cite PAT deltas. Certification accepted; G0+train-2+train-3 all FINAL; REQ queue 71/71. No new flags.
