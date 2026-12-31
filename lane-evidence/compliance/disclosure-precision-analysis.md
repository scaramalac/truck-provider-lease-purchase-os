# Compliance — Mission 1 adjudication support: 1bp disclosure-precision analysis — verdict COMPLIANT (2026-12-31, canon tip 0288/284)

CTO Round-11 Mission 1 deliverable: byte-read of the percentOfCents disclosure surfaces and settlement-statement rendering paths, answering QA's redirected question: **can disclosed percentages on contractor-facing statements diverge from charged percentages by ≥1 basis point due to display rounding vs computation precision?**

## VERDICT: COMPLIANT — worst-case divergence empirically discharged at exactly 0.000bp across the entire schema-legal domain (1,000,001/1,000,001 values exact). No display-rounding species exists anywhere in the contractor-facing percent chain.

## Byte-exact chain anatomy

**1. Schema precision** — `contractor_percent numeric(7,4) not null` (db/migrations/0001_foundation.sql:230). Four decimal places of percent = hundredths of a basis point resolution. Domain: 1,000,001 distinct legal values in [0,100].

**2. Computation path — cent-exact by construction.** `percentOfCents` (lib/settlements.ts:93-119): the float64 input is converted by `Math.round(percent * 10000)` — scaling by 10^4, which is ALWAYS an exact integer mathematically for numeric(7,4)-legal inputs. The in-code W10 discharge comment (lines 97-106) correctly analyzes: float64 representation error on `percent * 10000` is ~1e-10 relative, five orders of magnitude below the 0.5 flip threshold; conversion rounding ties cannot exist; sign-aware half-away-from-zero rounding applies only at the final BigInt division. Final division exactness: `numerator + 500000n / 1000000n` (lines 116-118) — half-away-from-zero at the cent boundary, single rounding event.

**3. Disclosure and charge are the SAME NUMBER at the SAME POINT — the strongest possible binding.** The compensation line description embeds `${input.contractorPercent}%` (lib/settlements.ts:188) — literally the same float64 variable consumed by `percentOfCents` at line 181. The statement's disclosed percent cannot diverge from the charged percent because they are one value at generation time, frozen together into the immutable settlement line.

**4. Statement rendering — verbatim, zero re-derivation.** The contractor-facing statement (app/portal/settlements/[id]/page.tsx — full page byte-read) renders stored `settlement_lines.description` verbatim through `SettlementStatementDocument` (components/settlement-statement.tsx:37). No re-computation, no rounding, no reformatting of the percent anywhere in the render path. Cent amounts render through integer `money()`. The rounding footer narration — "percentage compensation and the protected floor are rounded half-up once" (line 60) — accurately describes the positive-domain behavior of the sign-aware half-away-from-zero implementation (validation rejects negative inputs, so half-away-from-zero ≡ half-up everywhere reachable).

**5. Portal agreements disclosure — exact schema text.** The contractor portal selects `po.contractor_percent` joined on the CONTRACT'S OWN config lineage (`po.config_version_id=ci.config_version_id`, app/portal/page.tsx:36) and renders `${row.contractor_percent}%` verbatim (app/portal/page.tsx:150) — e.g. "75.0050%" at full 4-decimal schema precision. Zero display rounding. The same contract-lineage join feeds the settlement computation (lib/actions/settlements.ts:103-104) — disclosure and computation share one source row, not merely equal values.

**6. Frozen-snapshot tripwire — contractual truth enforced.** lib/actions/settlements.ts:120-127: the computation percent must equal the execution-time frozen snapshot within 1e-9 or settlement generation refuses loudly (`compensation-snapshot-divergence`). Given numeric(7,4) granularity of 1e-4 — distinct legal values differ by ≥10^5 × tolerance — the tolerance is exact-in-effect: only identical values pass. Migration 0269 makes divergence structurally unreachable going forward; the comparison remains as application-plane witness.

**7. CSV export carries no percent at all** (app/portal/statement.csv/route.ts byte-read in full) — cent amounts only. No divergence vector.

## Empirical discharge — exhaustive, not sampled

Node-executed scan of ALL 1,000,001 numeric(7,4)-legal percent values in [0,100]:
- Round-trip numeric divergences (String(Number(schemaText)) vs exact value): **0**
- Conversion failures (Math.round(f×10000) ≠ exact integer hundredths-of-bp): **0**
- Worst-case disclosed-vs-charged divergence across the domain: **exactly 0.000bp**

The float64 round-trip theorem holds empirically: distinct 4-decimal values are ≥1e-4 apart while float64 spacing in [0,100] is ≤1.5e-14 — nine orders of magnitude of margin. Shortest-roundtrip rendering recovers the exact input value for every schema-legal input.

## Honest scoping atoms (non-divergence textures, registered for completeness)

1. **Cosmetic trailing-zero collapse**: schema "75.0050" renders as "75.005" in the settlement-line description (float64 shortest form) while the portal renders "75.0050" verbatim. Numerically identical; presentational only. No action warranted.
2. **No independent percent display on the statement**: the statement discloses the percent ONLY inside the compensation line description text — there is no separate percent field. Because description and charge freeze together at generation, this is binding-correct; a reader performing reverse-verification (recomputing percent from cent amounts) hits the rounding boundary: for small linehaul amounts the cent-rounded charge reverse-computes to a percent band around the disclosed value — an inherent property of integer-cent currency, uniform across all honest systems, not a defect.
3. Scope note: this analysis covers display-rounding-vs-computation-precision divergence per the mission question. Percent LINEAGE integrity (which percent ought to apply) is separately enforced by the frozen-snapshot tripwire and migration 0269 — also verified sound here.

Verdict restated for the adjudication record: **COMPLIANT — no ≥1bp divergence species exists; worst-case is exactly 0bp; disclosure and charge are the same number at the same point, lineage-locked to the contract's frozen execution-time truth.**
