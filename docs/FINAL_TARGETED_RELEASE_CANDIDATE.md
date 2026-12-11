# Final targeted release candidate — synthetic data only

Status date: 2026-12-11. This document summarizes the final targeted acceptance scope and release-candidate controls. The exact immutable release-candidate SHA and CI run evidence are reported in the final delivery message/PR because this repository document cannot reliably contain the hash of the commit that introduces it.

## Targeted acceptance corrections included

1. KPI reporting modes and boundaries: selected range, monthly, quarterly, year-to-date, lifetime cumulative, original participant cohort and historical point-in-time reporting, with future-event exclusion and source/methodology evidence.
2. Semantic legal parity: currency, decimals, percentages, signs, ranges, dates, operators, meaningful punctuation, defined terms, section references, signatures, exhibits and approval/execution status are preserved in comparison logic and mutation tests.
3. Transaction-specific contract rendering: structured field dictionary, document-specific mappings, unresolved-field reports, cross-document consistency, immutable exact template/configuration snapshots and representative populated synthetic packages.
4. Contractor earnings versus spendable cash: settlement cash, outside expenses, operating income before tax, financing principal/expense, refundable reserves, current obligations and ownership economics are separately labeled; missing data is preserved.
5. Final financial reconciliation: all four programs, entity allocations, ancillary/pass-through economics, Indiana modeling, escrow interest, additional operating costs, one-time Equipment Group sale margin, financing income, principal recovery and documented scenario rounding.
6. Interactive management UAT: 17-step walkthrough, realistic synthetic records, role instructions without credentials, downloadable synthetic Datatruck CSV fixture, desktop/mobile regression and independent UI verification.
7. Equipment Group supplemental change order: auction acquisition/landed-cost/resale economics, configurable in-house financing, ledger/portfolio/delinquency/credit-loss/recovery modeling, five-year rolling cohort/stress dashboard, related-party legal controls, 41-document legal architecture and exact 15-truck regression.
8. Final Equipment Group portfolio reconciliation: actual weekly contractual schedules aggregated monthly; startup-deferred installments moved to term end; down payments, principal/income allocation, balloon/residual payments, final rounding, early payoff, defaults, delayed recoveries, write-offs, uncollected accrued income, cash sales, unsold inventory, capital/liquidity constraints, external funding, cohort receivable reconciliation, terminal values and null-IRR handling. Synthetic surrogate accounting actors are explicitly non-authoritative and cannot be used on production batches.

## Release-candidate validation gate

The final candidate must pass, on the same exact commit:

- `npm audit`
- `npm run scan:secrets`
- clean migration application twice
- `npm run test:backup-restore`
- `npm run lint`
- `npm run export:public`
- `npm run typecheck`
- `npm run validate:legal`
- `npm run test`
- `npm run build`
- `npm run test:e2e`
- `npm run simulate:lifecycle` twice consecutively
- `npm run test:performance`
- `npm run verify:audit-chain`
- production startup fail-closed smoke with synthetic seed users present

GitHub Actions `validate` must pass on the same pushed commit. Devin Review diff-size limitations, if present, are disclosed rather than treated as approval.

## Non-negotiable boundaries

- Synthetic data only; no real contractor, financial, acquisition, title, permit, insurance or confidential production records.
- No attorney, accounting, insurance, tax, lending/financing, licensing, classification, security-certification or production-readiness approval is claimed.
- Equipment Group in-house financing remains execution-blocked pending actual ownership/control/related-party analysis, transaction characterization, licensing/disclosure/UCC/title/default/remedy review and independent counsel approval.
- No interest rate or financing charge is approved. Zero prepayment penalty remains the management modeling direction subject to counsel approval.
- Contractor escrow and refundable maintenance reserves are never acquisition capital.
- This release candidate does not by itself authorize production use. Management separately authorized merge/publication of the synthetic beta after exact-commit validation; equipment purchase, contract execution, charge activation, real financing, production import and actual financial transactions remain prohibited.

## Concise remaining external dependencies

1. Independent transportation/equipment-finance counsel approval of actual structure, ownership/control facts, all documents, contractor choice, financing/licensing/UCC/title/default/remedy and Illinois/Indiana/federal requirements.
2. Accounting approval of transaction characterization, revenue recognition, entity allocation/consolidation, contractor earnings methodology, reserve/escrow treatment and financial-reporting rounding.
3. Insurance/producer licensing, tax, permit, registration, IFTA/IRP and Indiana/Illinois operational approvals.
4. Production security review or managed-auth decision, independent immutable audit retention, malware scanning, monitoring, email delivery, object storage/legal hold, backups and least-privilege infrastructure.
5. Approved production infrastructure purchase/provisioning under the cost constraint.
6. Live Datatruck/accounting/bank provider documentation, scoped credentials, non-production validation and explicit approval; no production write-back is currently authorized.
7. Management UAT execution/acceptance using externally provisioned credentials, followed by a controlled pilot only after all launch gates are approved.
