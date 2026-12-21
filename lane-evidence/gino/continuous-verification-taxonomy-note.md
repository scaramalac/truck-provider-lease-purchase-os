# GINO — Continuous-Role Verification: Fee/Deduction Taxonomy Consolidation (docs-only)

**Verdict: PASS — the consolidation matches machine truth as independently verified across my prior audits; the document itself confirms Q6/F-1 remains outstanding.**
**Audited:** 3eb12f9 (docs/fee-deduction-taxonomy.md) at integration tip 019a9eb. Not legal advice.

## Cross-verification against my independent audits

The taxonomy claims zero invention — extracted from migrations 0040/0047/0053/0235, lib/settlements.ts, lib/actions/settlements.ts, and the enforce_settlement_line_basis() trigger. Spot-verified against my prior independent reconstructions:

1. **22 line types admitted by the 0235 type-check** — consistent with the settlement-waterfall verification note (cc07677) reconstruction.
2. **Deduction lines must be negative AND carry contractual basis (both trigger-enforced)** — matches my trigger-text verification.
3. **Purchase-credit forfeiture: negative + basis required, reverses into retained income only on actual equipment-transaction termination, informational/noncash in final settlement, never reduces cash settlement/escrow/reserve refunds** — matches my RR-061 audit verdict (971398c) exactly, including the escrow carve-out relational proof.
4. **Reserve accounts 2120/2130 contractor-owned liability, never carrier revenue** — matches my reserve-escrow verification (9b06684).
5. **Posting codes 2000/1100/2100/2120/2130/2200 verified verbatim** — consistent with posting-code inspection in prior audits.

## Material confirmation for Q6/F-1

The document itself states the two facts that keep Q6 armed:

- "Waterfall positions are **computational-order descriptions** from lib/settlements.ts, **not a formally separate ordering schema**" — i.e., ordering remains unenforced in code/DB, exactly the F-1 finding. The waterfall positions documented (1 revenue input, 2 compensation, 3 deductions, 4 adjustments) are descriptive, not machine-enforced.
- `escrow_contribution` row: machine-allowed negative+basis "**but operations doctrine treats any nonzero use as a control exception** — machine/canon divergence documented in assurance register; **implementation-lane fix outstanding (cross-spec audit F-1)**" — the security_escrow-era typing divergence is explicitly acknowledged as awaiting the implementation fix that Q6 will verify.

## Advisory

The document correctly notes escrow interest methodology carries `legalStatus: 'provisional synthetic calculation'` pending counsel (CDM-006) — consistent with my counsel-routing index. No new counsel items arise from this consolidation; it is a faithful machine-truth extraction.

No code changes in this commit — no enforcement-surface verification required beyond consistency checking.

*Filed by Gino as lane evidence under the continuous-verification doctrine.*
