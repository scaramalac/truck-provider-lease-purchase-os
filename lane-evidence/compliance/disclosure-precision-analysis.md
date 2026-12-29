# MISSION 1 — Disclosure-precision analysis: can disclosed percentages on contractor-facing statements diverge from charged percentages by >= 1 basis point due to display rounding vs computation precision?

**Lane:** compliance (shimmering-bait) · **Date:** 2026-12-29 · **Canon:** 0287

## VERDICT: COMPLIANT — with two closed structural findings and zero residual display-rounding divergence

The specific question as posed — display rounding vs computation precision — is answered NO at every measured surface: no divergence >= 1bp is possible through the display/computation gap. Display surfaces render full schema precision (no rounding of any kind); the computation pipeline is exact-integer end-to-end. Two adjacent structural exposures were found, adjudicated, and repaired during the analysis; both are now closed by data-plane enforcement and byte-verified copy. Full reasoning below with exact citations.

## 1. The computation path — exact, no conversion rounding possible

- `lib/settlements.ts:93` — `percentOfCents(amountCents, percent)`: rejects non-integer cents / out-of-range percent; converts percent to integer hundredths-of-basis-points via `Math.round(percent * 10000)` then computes in BigInt with sign-aware half-away-from-zero rounding (lib/settlements.ts:106-120).
- The in-code analysis at lib/settlements.ts:96-103 is mathematically correct: percent arrives as float64 from `numeric(7,4)` schema; 4-decimal values scaled by 10^4 are exact integers mathematically; float64 representation error ~1e-10 relative is five orders of magnitude below the 0.5 flip threshold — **every schema-legal input converts exactly, zero conversion-rounding ties exist**. The pre-repair species (`percent * 100` manufacturing ties at e.g. 1.0050% = 100.5bp converting systematically downward, ~1bp adverse to the contractor) is dead and cannot recur in this pipeline.
- Charge application: `lib/settlements.ts:181` — `percentOfCents(input.grossLinehaulCents, input.contractorPercent)`; input sourced at `lib/actions/settlements.ts:215` — `Number(program.contractor_percent)`.

## 2. The display surfaces — full-precision render, zero rounding

Every contractor-visible disclosure renders the raw `numeric::text` cast with no formatting transformation:

- Portal (contractor-facing): `app/portal/page.tsx:138` — `` `${row.contractor_percent}%` `` — raw value, all 4 decimal places if present.
- Management detail: `app/(authenticated)/contractors/[id]/page.tsx:114` — `` `${row.contractor_percent}%` `` same shape.
- Program card: `app/(authenticated)/lease-agreements/page.tsx:49` — same shape.
- Preparation snapshot: `app/(authenticated)/lease-agreements/[contractId]/prepare/page.tsx:222` — same shape.
- Settlement statement line: `lib/settlements.ts:192` — description interpolates `${input.contractorPercent}%` — the float64 shortest-roundtrip rendering (e.g. `69.5` for 69.5000) — identical numeric value, cosmetically different textual representation. **No money impact; no divergence.**

Because display precision >= schema precision at every surface, display rounding cannot introduce ANY divergence, let alone 1bp.

## 3. Same-row convergence — charge and display read the identical row

Both the charge path (`lib/actions/settlements.ts:104-106`) and every display surface join `program_options` on `config_version_id + program_option_code` for the contract's own config version. Same row, same value, same render — no independent divergence channel exists in the static case.

## 4. Structural finding 1 (CLOSED): charge-vs-snapshot mutation exposure — repaired by 0282

The executed contract embeds the signed percent as hash-bound bytes (`lib/actions/contracts.ts:216` businessConfigurationSnapshot), yet the charge path live-re-joined the mutable row — agreement held only by absence of mutation paths, no enforcement. Exposure: any in-place correction would silently diverge charged-percent from contractually-disclosed-percent invisibly (all surfaces read the same mutated row). **CLOSED**: `db/migrations/0282_executed_program_option_immutability.sql` — trigger pair forbids update/delete of rows referenced by executed/terminated contracts; corrections route through superseding config version + contract amendment. Data-plane enforcement; verified landed and byte-read at 0282:1-45.

## 5. Structural finding 2 (CLOSED): basis-silent pre-signature disclosure — repaired copy byte-verified

Pre-signature surfaces rendered "contractor X%" with no basis while the charge is X%-of-linehaul-only plus 100% accessorial pass-through (`lib/settlements.ts:181-182`, basis confirmed in line description at :192). Election-moment disclosure was the thinnest in the chain. **CLOSED**: byte-verified present — `app/portal/page.tsx` ("Contractor share is the stated percentage of documented linehaul revenue; documented customer-billed accessorials pass through at 100% and are not subject to the percentage split.") and `app/(authenticated)/lease-agreements/page.tsx` (management variant); independently verified cent-exact byte-match against settlement machinery (release-tester 8bf69bbf7).

## 6. Residual register (non-blocking, lowest priority)

- Cosmetic precision variance (69.5% vs 69.5000% text) — registered, no money impact.
- Amendment-flow version-reference verification atom — transferred to the contract-amendment surface owner: amendments must update the contract's config_version_id reference or compensation never reflects legitimate amendments. Not a divergence defect — a liveness atom.

## Verdict restated

**COMPLIANT.** Disclosed percentages cannot diverge from charged percentages by >= 1bp (or any amount) through display rounding or computation precision at any byte-verified surface. The mission's two structural adjacencies are closed and enforced. Arc artifacts: mission1-percent-disclosure-divergence-adjudication-2026-12-28.md, mission1-follow-through-verification-2026-12-28.md, copy-closure-and-basis-adjunct-spec-2026-12-28.md, mission1-terminal-closure-2026-12-28.md.

Zero controlled surfaces touched.
