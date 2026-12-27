# Compliance adjudication support — 1bp disclosure-precision question (round-11 mission 1)

Date: 2026-12-26. Author: compliance (legal/canon steward). Status: evidence-grade byte-level analysis; adjudication itself belongs to CTO.

Question as redirected (QA/viktor cycle-499, ex-lifecycle.ts:324 residual): can disclosed percentages on contractor-facing statements diverge from charged percentages, and is 1bp disclosure precision truth-in-lending-sufficient?

Method: full byte-read of every percent-touching disclosure surface, provenance chain, storage schema, and rendering path. No execution; findings are constructive proofs from source bytes.

## 1. Surface enumeration (complete census)

### Plane A — settlement compensation percent (`percentOfCents` plane)

| # | Surface | File:line | Contractor-facing | Percent disclosed |
|---|---------|-----------|-------------------|-------------------|
| A1 | compensation-line description, frozen in `settlement_lines` at creation | `lib/settlements.ts:188` | yes (via A2/A3) | `${input.contractorPercent}%` embedded in free text |
| A2 | portal statement page | `app/portal/settlements/[id]/page.tsx` (requireContractorContext) | yes | renders A1 verbatim via shared component |
| A3 | management statement page | `app/(authenticated)/settlements/[id]/page.tsx` | no | same shared component |
| A4 | `SettlementStatementDocument` chrome | `components/settlement-statement.tsx` | yes | hardcoded "10% of documented linehaul gross" (floor), "limited to 25% of the positive amount above the weekly floor" (recoupment), footer rounding rule |
| A5 | portal CSV export | `app/portal/statement.csv/route.ts` | yes | NONE — cent amounts only, no percent column exists |
| A6 | portal dashboard agreements table | `app/portal/page.tsx:138` | yes | `${row.contractor_percent}%` direct from `program_options` |
| A7 | contract documents (compensation-accessorial-addendum, trailer-program-selection-cost-disclosure) | `lib/contracts/rendering.ts:108,135-136,194,728` | yes (legal instruments) | `contractorPercent}%` from transaction payload |

### Plane B — effective annual rate equivalent (`lifecycle.ts:324` plane)

| # | Surface | File:line | Contractor-facing | Rate disclosed |
|---|---------|-----------|-------------------|----------------|
| B1 | equipment-financing page | `app/(authenticated)/equipment-financing/page.tsx:129` | NO (management) | `(bps/100).toFixed(2)%` |
| B2 | ownership-progress page | `app/(authenticated)/ownership-progress/page.tsx:80` | NO (requireManagementContext confirmed line 11) | `(bps/100).toFixed(2)%` |
| B3 | profitability PDF | `app/api/finance/profitability-pdf/route.ts:77` | NO (management finance API) | raw solver output percent |
| B4 | contract documents | `lib/contracts/rendering.ts` | yes | **NEVER** — `financingRateEquivalentPercent` imported at line 5 but zero invocations in the file (dead import, byte-verified: exactly 1 occurrence = the import) |
| B5 | contractor-facing legal instruments (lease-purchase-agreement, equipment-purchase-financial-disclosure, equipment-financing-cost-payment-disclosure) | `lib/contracts/field-dictionary.ts:240,435-436`; `lib/actions/contracts.ts:356` | yes | `nominalAnnualFinancingRatePercent` pinned **exactly 0** — validation rejects any nonzero input ("no nonzero financing-rate input may exist"); actions layer hard-sets 0 |

## 2. Plane A divergence analysis — can disclosed percent diverge from charged percent?

Provenance chain (byte-traced): `program_options.contractor_percent` — schema `numeric(7,4)` (`db/migrations/0001_foundation.sql:230`, hundredths of basis points) → `::text` cast → `Number(...)` at `lib/actions/settlements.ts:211` → single `calculateSettlement` invocation feeding BOTH the disclosure string (line 188) AND the charge computation `percentOfCents` (line 181). Contract-config-version-pinned (join on `ci.config_version_id`) — no temporal drift within a contract across reissues.

**Species A — identity divergence (disclosed rate != charged rate): ABSENT in the production path, constructively.**

- Same input value feeds both sides in one invocation; no reverse-computation (charged/gross), no independent re-derivation, no reduced-precision display formatting exists anywhere in the statement path (no `toFixed`/rounding touches the compensation percent on any surface — byte-verified negative).
- Conversion exact-by-scale for every schema-legal input (W10 discharge, `lib/settlements.ts:95-105` doctrine comment byte-verified accurate): `Math.round(percent*10000)` recovers exact integer hundredths-of-basis-points; float64 error ~1e-10 relative is five orders below the flip threshold.
- JS shortest-round-trip printing of `Number("72.1235")` reproduces exactly "72.1235" — the disclosed digits ARE the schema digits (modulo insignificant trailing zeros).

**Latent species A-prime — unconstrained-input divergence: present in construction, unreachable in production.**

The description embeds the raw unconstrained input, not the scaled value. A hypothetical caller passing precision beyond `numeric(7,4)` (e.g. 72.123456789) would charge at 72.1235% (`Math.round` of the scaled product) while disclosing "72.123456789%". Currently unreachable: the sole production caller passes schema-constrained values. Correct-by-construction hardening available at trivial cost: disclose the converted value. NOT a defect under the current call graph; registered as latent-hardening only.

**Species B — effective-rate deviation (cent rounding): INHERENT, DISCLOSED, never adverse.**

The charged amount is integer-cent rounded half-away-from-zero (`lib/settlements.ts:107-117`, sign-aware). Effective rate deviation <= 0.5 cent / gross — exceeds a 1bp effective deviation only when weekly gross linehaul < $50.00, a domain-implausible magnitude; on exact ties the direction favors the contractor (the protected party) for compensation. The rounding rule is explicitly disclosed in the statement footer (A4: "exact integer cents; percentage compensation and the protected floor are rounded half-up once" — accurate for the nonnegative domain calculateSettlement enforces). This is not a divergence defect: the RATE is disclosed exactly; integer-cent quantization is inherent to any cent-denominated money system and is itself disclosed.

**Species C — duplicated-constant drift hazard: consistent today, hazard genus registered.**

"10%" text (A4) vs hardcoded `percentOfCents(gross, 10)` (line 184); "25%" text vs `Math.floor(positiveAboveFloor/4)` (line 305 — /4 IS exactly 25%, floor-rounded so the cap is never exceeded, disclosure accurate); "100% accessorial pass-through" text vs additive construction (line 182 — accessorials enter compensation unreduced, byte-verified). All currently byte-consistent. Constants live in two places; a future edit to one side would silently diverge disclosure from charge. Recommend single-source extraction as a drift ratchet — LOW priority, zero current divergence.

## 3. Plane B — viktor's hazard-absence analysis CONFIRMED at byte level, plus disclosure-posture findings

Pipeline (byte-traced): bisection IRR solver (`lib/finance/equipment-group.ts:158-167`, 100 iterations on weekly-rate bracket [0, 0.02] — solver residual ~2^-100, negligible) → effective rate `((1+w)^52 - 1)*100` (line 227) → `roundMoney` = `Math.round((v+epsilon)*100)/100` (`lib/finance/engine.ts:180`) rounds to <=2 decimal places of percent = 1bp quantum (line 248) → at schedule creation `Math.round(percent*100)` (`lib/actions/lifecycle.ts:324`) → integer column `effective_annual_rate_equivalent_bps`. Display is the exact inverse `(bps/100).toFixed(2)%`.

- The `Math.round` at lifecycle.ts:324 is exact-by-construction: roundMoney output scaled by 100 is mathematically integral; no tie shape can exist. Conversion species ABSENT — viktor cycle-499 analysis verified correct at byte depth.
- Precision loss exists exactly once in the pipeline: roundMoney's 1bp quantization, maximum error 0.5bp.
- Stored value and displayed value are in exact inverse correspondence — NO divergence species exists between storage and rendering.

**Decisive disclosure-posture findings:**

1. The rate-equivalent artifact is management-internal ONLY (B1/B2/B3 all behind `requireManagementContext` or the management finance API). It does not appear on any contractor-facing surface, in any portal view, or in any contract document — byte-verified negative across `app/portal/` and `lib/contracts/`.
2. Contractor-facing legal instruments disclose `nominalAnnualFinancingRatePercent` pinned to exactly 0 under canonical program economics (financing charge exactly $0.00; zero-rate full amortization; the 25% markup is a sale-price component, not interest). The validation layer REJECTS nonzero rate input — a nonzero rate cannot enter a payload, let alone a document.
3. The artifact carries its own control label: "UNAPPROVED MODELING INPUT — no interest rate, financing charge, APR-equivalent disclosure ... approved for production without management and independent counsel authorization" (equipment-group.ts, legalControl field).

## 4. TILA-sufficiency determination

**Presently moot as a disclosure-precision question**: the 1bp artifact is not a disclosure — it is an internal characterization-monitoring measure; the only contractor-facing rate disclosure is exactly 0% (no precision question exists for a pinned zero). Compliance determination on the question as redirected:

**(a) If the question is precision sufficiency in the abstract** — 1bp granularity is SUFFICIENT under any federal standard: Reg Z closed-end APR tolerance is 1/8 of one percentage point (12.5bp) for regular transactions, 1/4 point (25bp) for irregular (12 CFR 1026.22(a)); maximum quantization error 0.5bp is 25x inside the tightest tolerance, and the granularity itself is 12.5x finer than the tightest tolerance. No plausible state analog sets a finer grain than federal tolerances.

**(b) The live forward issue is METHOD, not precision** — registered as the material adjudication input: the artifact is an EFFECTIVE annual rate ((1+w)^52 - 1, compounding). A Reg Z APR is the actuarial nominal rate (appendix J; for weekly periodicity approximately weekly-rate x 52 — compounding excluded). The effective construction OVERSTATES the APR-equivalent. For internal characterization monitoring, overstatement is the conservative direction (stricter tripwire — correct posture). But if this number is ever rendered as a contractor-facing "annual rate" disclosure, the defect would be computational-method mismatch, not precision. Any future nonzero-rate product approval must specify the rate-construction method as part of the approval itself; precision is already adequate at 1bp.

**(c) Illinois/Indiana state-analog grains** (Retail Installment Sales Act family) are unassessed — this determination is an input to the Illinois V5 revision working analysis when the document set lands; flagged as a cross-track dependency.

## 5. Recommendations to CTO (adjudication-ready)

1. **Close the precision question SUFFICIENT**: 1bp quantum is 12.5x finer than the tightest federal tolerance; no repair required. The lifecycle.ts:324 residual is fully discharged — conversion exactness byte-verified, precision sufficiency determined here.
2. **Register the method-not-precision doctrine** for the financing plane: effective-vs-nominal construction must be adjudicated at any future nonzero-rate product approval; the current artifact is monitoring-grade only and must never be relabeled "APR" on a contractor-facing surface without method remediation.
3. **Optional latent hardening** (not a defect): emit the scaled percent value rather than the raw input in the settlement compensation-line description — closes latent species A-prime against future non-schema callers. One-line change; product-engineer discretion.
4. **Drift ratchet** (low priority): single-source the duplicated constants 10%/25%/100%-pass-through between disclosure chrome and computation.
5. **Cosmetic**: dead import `financingRateEquivalentPercent` in `lib/contracts/rendering.ts:5` — flag to product-engineer; harmless but misleading since it implies a rendering path that does not exist.

## 6. Probes (verification discipline, per probe-width addendum)

- P1 (byte-existence): grep census of `effective_annual_rate_equivalent_bps` across `app/portal/` and `lib/contracts/` must remain EMPTY — machine-checkable invariant ratcheting finding B4/B5 forward.
- P2 (adversarial semantics): any future change adding a percent rendering to a contractor-facing surface must fail review unless the rendering derives from the same value as the charge computation in a single invocation chain.
- P3 (method guard): any future contractor-facing rendering of the rate-equivalent artifact must fail review absent an adjudicated method mapping (effective-to-nominal).

Zero controlled product/legal surfaces modified — this is an analysis artifact only.
