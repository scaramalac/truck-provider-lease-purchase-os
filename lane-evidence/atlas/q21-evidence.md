# ATLAS Q21 evidence — fee and deduction taxonomy consolidation

Date: 2026-12-16
Artifact: `docs/fee-deduction-taxonomy.md`

## Verification method — zero invention

Every entry traced to code/migration truth before writing:

1. **Line types (22 total)**: extracted from the type-check constraint evolution across migrations — 0040 baseline (18 types), 0047 adding ifta_administration_charge/supplemental_insurance_charge, 0053 adding ancillary_service_charge, 0235 adding purchase_credit_accrual/forfeiture/application. Final 0235 constraint enumerated verbatim.
2. **Trigger enforcement**: `enforce_settlement_line_basis()` text read directly at 0235 — exact quoted rules: deductions must be negative AND carry contractual basis; purchase-credit accrual/application must be positive exact amounts; ancillary lines require non-null charge-event linkage (23 35 trigger tail).
3. **SETTLEMENT_DEDUCTION_TYPES** in lib/settlements.ts lines 1-4 — 13 deduction types match migration constraint exactly.
4. **Posting codes verified verbatim** from lib/actions/settlements.ts: 2000 net payable, 1100 negative-settlement receivable, 2100/2120/2130 contractor-owned liabilities, 2200 other deductions clearing (lines 1058-1068); ancillary recognition 4200/4210/1150/1200/2230 (lines 1102-1107).
5. **Chart of accounts** verified from migration inserts: 1150/1200/1300/1310/2210/2230/4100/4200/4210/4300/4310/6100/6300/6310/6320 with exact names/types.
6. **0047 doctrine quoted**: supplemental insurance premiums remain clearing amounts until insurer/counsel-approved allocation — not automatically carrier profit.
7. **0235 RR-061 doctrine quoted** from migration header: liability-class obligation, application only at completion/payoff, reversal into retained income only on actual termination.
8. **TP-LP citations** mapped from the 49-document catalog titles verified in phase11 UAT scripts table (e.g., TP-LP-007 Settlement Deduction and Charge-Back Authorization, TP-LP-010 Security Escrow Agreement, TP-LP-033 IFTA, TP-LP-037 Ancillary Terms Schedule).
9. **CDM linkage** mapped to CDM-001..010 titles verified in counsel matrix.
10. **Escrow canon divergence** carried from assurance register + settlement runbook + cross-spec audit F-1 — honestly marked as machine-allowed but doctrinally prohibited.

## Honest limitations

- Waterfall positions are computational-order descriptions from lib/settlements.ts, not a formally separate ordering schema.
- Ledger mapping for deduction types to 2200 is marked as verified posting-code behavior for the aggregated otherDeductions line; per-type granularity within 2200 is not separately coded — catalog says "2200" for those types because that is what the machine posts.
- No legal analysis; all authority provisional.

## Boundary

Documentation artifact only.
