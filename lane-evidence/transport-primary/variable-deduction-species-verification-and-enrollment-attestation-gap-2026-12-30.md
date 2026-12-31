# Variable-deduction species verification — 28/28 atoms cent-exact across all planes; enrollment-attestation gap execution-proven end-to-end

**Lane**: transport-primary · **Date**: 2026-12-30 · **Branch**: `devin/phase11-ancillary-election-consent` · **DB**: isolated verify DB `lease_purchase_os_tp_verify`
**Class**: waterfall deduction-species census completion — the eight operator-entered variable species (fuel administration, insurance, IFTA administration, supplemental insurance, authorized deduction, maintenance reserve, tire reserve, adjustment credit/debit) measured end-to-end in one probe statement.

## Probe arrangement

Single statement Mar 2-8 2027 (pristine week), linehaul $3,000.00, every variable species populated simultaneously: fuel 1500, insurance 4200, IFTA 800, supplemental 2500, authorized deduction 1000 (class `independent_lessor_obligation`), maintenance reserve 3000, tire reserve 1200, adjustment credit +500, adjustment debit 900 (class `finally_determined_contractor_caused`). Supplemental insurance basis deliberately set to the single character `x` as the enforcement probe. Draft `636f2046-a9dc-42df-acb5-77a8a490e21e`; posted journal `13c03853-0ac1-43d2-a7d1-ebd2cb43ec9c`.

## Measured atoms — 28/28 PASS

### Draft plane 11/11
Every species cent-exact with correct waterfall tier (`lib/settlements.ts:200-228` byte-verified): fuel −1500 `variable_operating_usage`; insurance −4200 and supplemental −2500 `fixed_contract_deductions`; IFTA −800 `taxes_and_filings`; authorized −1000 and adjustment debit −900 `chargebacks_and_other_debits`; reserves −3000/−1200 `mileage_based_reserves`; adjustment credit +500. Internal consistency exact: comp 231000 + signed line sum (−144401) = net 86599.

### Posting plane 5/5 — journal texture byte-decisive
Balanced 231500 = 231500. Per-species ledger shaping:
- **"Supplemental insurance clearing"** credit exactly 2500 — memo: *"Supplemental insurance clearing pending insurer-approved premium…"*
- **"Contractor-owned maintenance reserve liability"** 3000 and **"Tire reserve liability"** 1200 — contractor-OWNED doctrine is ledger-shaped, not just copy
- **"IFTA administration revenue"** 800 — IFTA administration carried as carrier commercial revenue
- Escrow contribution transactions written exactly: maintenance 3000 / tire 1200, type `contribution`, correct account types, settlement lineage intact
- Deductions clearing 72401 independently recomposed cent-exact (fuel 1500 + insurance 4200 + authorized 1000 + adjustment debit 900 + irp 6500 + eld 4602 + trailer 35000 + recoupment 18699)
- Settlement payable 86599 byte-matches net

### Render plane 12/12 — both altitudes
Management and portal both render every species cent-exact, net $865.99 byte-matching journal. **Disclosure-plane positive**: the basis text is rendered **verbatim** to the protected party — including the gibberish probe basis `x`. Whatever the operator attests is exactly what the contractor sees; the disclosure pipe does not editorialize.

## THE FINDING — enrollment-attestation gap (representation-species candidate #7)

The draft-creation form copy asserts machine-sounding requirements (`app/(authenticated)/settlements/page.tsx:196,198`):

> IFTA administration basis — placeholder: **"Enrollment/version required when nonzero"**
> Supplemental insurance basis — placeholder: **"Voluntary enrollment required when nonzero"**

Execution-proven end-to-end: **no enrollment verification exists at any plane**. The probe deducted $25.00 supplemental insurance with basis `x` against contractor C1, whose only two enrollments are both in `insurer_counsel_licensing_review_required` status — **zero active enrollments in the estate**. The deduction drafted, approved, posted, crystallized into the journal, and rendered to the protected party without a single machine check of enrollment existence, status, premium amount, or coverage period. Census byte-verified: zero references to `supplemental_insurance_enrollments` anywhere in `lib/actions/settlements.ts` or `lib/settlements.ts`; the only enforcement is non-empty free text (`lib/settlements.ts:168` — "`${label} requires documented contractual or legal basis`"), satisfied by one character.

The deepest texture: **the ledger itself is shaped for the missing verification**. The clearing account memo — *"pending insurer-approved premium"* — shows the doctrine was designed into the chart of accounts. The machine check that would bind deduction to insurer-approved enrollment simply does not exist. Contrast with the ancillary species at the same tiers: ancillary charges require the full nine-principal consent lattice before a cent can move. Supplemental insurance — arguably the more sensitive species (consumer-style voluntary products with historical abuse texture in lease-purchase programs) — requires one character of free text.

**Honest limits registered**:
1. The disclosure pipe is honest: the contractor sees the attestation verbatim, so post-hoc detection is possible — this is an enforcement-absence finding, not a concealment finding.
2. The protection-class machinery (chargeback freeze classes) applies only to authorized deduction / adjustment debit; supplemental insurance has no protection-class input at all.
3. Whether variable-species deductions are *intended* to be operator-attested is a doctrine question — but the UI copy asserts enrollment is "required", and the machinery does not require it. The copy-to-enforcement mismatch is byte-exact regardless of the doctrine answer. If operator attestation is intended, the copy misrepresents the guarantee; if enrollment verification is intended, the enforcement is unrealized. Either direction is a representation-species texture.
4. No money-plane inversion: in the probe the contractor benefited from nothing and was harmed by nothing — but the *direction* of the gap is extraction-favorable (deductions can be taken without the verification the copy promises the protected party).

## Infrastructure texture registered (not product defects)

- Posting requires open accounting periods for **every** legal entity touched by the journal fan-out — the Equipment Group pass-through journal (`lib/finance/equipment-group-accounting.ts:23`) looks up the EG entity's period independently. March 2027 fixture periods arranged for all three entities. The pre-arrangement failure surfaced as application-thrown 500s in the server log; whether the surface narration was legible is unmeasured texture (clicks were also step-up-gated, confounding the observation — honest limit, not claimed as a darkness instance).
- Step-up ceremony anatomy refined: the error-param URL must be preserved across re-navigation or the StepUpForm never renders (the probe harness initially destroyed the error state by re-navigating to the clean path).

## Measurement inventory state

The waterfall deduction-species census is now complete: tractor pass-through (cent-exact everywhere), ancillary (lattice-verified), protected-floor deferral/recoupment (cap-exact), purchase-credit forfeiture (draft-exact, posting-deadlocked), **variable operator-entered species (cent-exact everywhere, enrollment-verification absent)**. Remaining unmeasured transport planes: escrow/reserve refund-at-termination, reversal/void lifecycle depth, chargeback dispute freeze execution.
