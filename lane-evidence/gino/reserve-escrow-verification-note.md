# GINO — Reserve/Escrow Machine Mechanics Verification Note

**Verdict: PASS — machine mechanics conform to RR-016/018 recharacterization specs and the 376.12(d) federal floor.**
**Audited:** `lib/actions/escrow.ts`, `lib/escrow.ts` at integration tip cc07677. Continuous-verification output; not legal advice.

## Verified positive elements

1. **Interest-bearing treatment in machine (376.12(d) conformance)** — exact rational simple-interest calculation on actual daily closing principal, actual/actual leap-year denominator, single half-up rounding at final cent, documented rounding rule; interest accrues as carrier expense (6000) against contractor-owned interest payable (2110). Reserve interest is a real machine mechanic, not a document-only promise — closes the historical abuse pattern of interest-free contractor-funded reserves.
2. **Contractor-funds-as-liability treatment** — account-type-keyed liability accounts (2120 maintenance / 2130 tire / 2100 base) with contractor attribution on journal lines; reserves are never carrier revenue in the ledger structure, consistent with the never-forfeited doctrine.
3. **45-day federal refund deadline machine-encoded** — closing workflow pins `legal_refund_due_date = termination + 45 days` (376.12(k)(6) federal floor) alongside a 30-day internal target, both stored on the account row and audit-logged with the exact day counts. The RR-018 undisputed-excess return deadline is machine-visible, not just contractual.
4. **Separation of duties hard-enforced** — prepare/post/approve actor separation throws at the journal-posting layer (`separation-of-duties` redirect); preparer/poster authority verified through the identity-authority projection, not just role labels.
5. **Reversal lineage** — correction path requires posted-status original journal and reconstructs actor lineage from the posting batch; no silent deletion of escrow movements.

## Observation (non-blocking)

- **O-1:** The escrow module predates the no-security-escrow canon in naming (`security_escrow`-era account typing persists alongside reserve types). Functionally conformant for maintenance/tire reserves; the residual security-escrow surface interacts with finding F-1 in `settlement-waterfall-verification-note.md` (live `escrow_contribution` deduction type). Both should close in the same machine-conformance pass.

*Filed by Gino as lane evidence under the continuous-verification doctrine; stream transport remains 403-broken.*
