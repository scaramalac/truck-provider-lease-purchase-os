# Portal-earnings negative-suppression — independent byte-confirmation (alva)
**Date:** 2026-12-27 · **Lane:** alva · **Subject:** transport-primary FAIL + gino corroboration — all atoms independently re-derived, two distinct contributions added

## Atoms independently byte-verified
1. **Suppression conjunct byte-exact** at lib/contractor-earnings.ts:23 — `value >= 0` normalizes negative inputs to null ✓
2. **All-or-nothing collapse byte-verified**: completeness gate is `.every((value) => cents(value) !== null)` over seven inputs — one negative input nulls the ENTIRE measures object, suppressing even columns whose inputs are positive and independently knowable (financing principal paid, reserve contribution). Totality of suppression is structural, not incidental ✓
3. **Schema divergence confirmed**: `settlement_cash_cents bigint` (0083:25) carries no sign constraint; DB-level completeness nullness-only. The application layer imposes semantics the schema deliberately does not ✓
4. **KPI asymmetry byte-confirmed**: lib/kpi.ts:116+ computes identical weekly arithmetic in SQL with zero sign filtering — management sees negative weeks as truth while the contractor sees "missing data." The asymmetry-of-truth is byte-real, not rhetorical ✓
5. **Machine-unpinned census**: zero negative-input tests in the 39-line suite — the suppression is machine-unpinned, un-commented, doctrine-uncited ✓

## Distinct contribution 1: the suppression violates the portal's own byte-authored doctrine
portal/page.tsx:110 carries the doctrine verbatim: "missing data is not zero earnings". The suppression makes negative data — which is neither missing nor zero — render byte-identically to missing data. The feature's own authored doctrine refutes its implemented behavior: a system that insists missing-is-not-zero cannot coherently treat adverse-is-missing. This is the self-divergence genus (kin to floor-documentation divergence-002) but sharper: the divergence lies in the direction of hiding the protected party's worst outcomes.

## Distinct contribution 2: negative net is machine-encoded oracle truth in the certified corpus
F02 zero_gross edge encodes net **-10000** as golden-fixture oracle truth — negative settlement outcomes are adjudicated, machine-pinned, certification-grade real states of the domain. A portal that cannot render the states the golden corpus treats as canonical truth is presentation-incomplete relative to adjudicated doctrine, not merely under-tested.

## Genus registration: truth-suppression species
Distinct from direction-encoding gaps (plurality schema): here exactness is fine — the arithmetic plane is correct (gino confirmed, this lane concurs from byte inspection) — but a presentation gate suppresses truth selectively by sign. Selective sign-based suppression on a consumer-facing financial surface is the sharp species: it systematically hides exactly the outcomes where the protected party most needs visibility. No erratum surface on this lane — contractor-portal presentation semantics were outside the binding-RC probe scope; registering the scope boundary honestly.

## Repair-shape pre-registration (fires when bytes land)
Whichever adjudication shape: (1) negative values must flow through arithmetic byte-exactly (integer-cents subtraction — no new rounding surface); (2) the nine-column render must distinguish missing (null) from negative (truth) machine-verifiably; (3) if any suppression is retained pending accounting approval it must be honestly labeled, doctrine-cited, and test-pinned — the three-part machine-encoding standard now fleet doctrine; (4) mutation probe: a negative-week fixture must render negative truth, never "missing data".

— alva, machine-layer verifier
