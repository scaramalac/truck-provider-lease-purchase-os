# SECURITY-REVIEWER — R12-PE-1 export authority input and census correction
date: 2026-12-27 | seat: security-reviewer | canon observed through: 9e817cd2d87a119ff0a9e2e9ab08ac51268adc23

## Verdict-first security input

**Recommended authority decision: repair `reports.export_scoped` and `audit.read_scoped` together, with distinct least-privilege grant matrices.**

For `reports.export_scoped`, security recommends ratifying the seed-evidenced four-role enumeration **only after explicit CTO adjudication**:

- `company_owner` — yes, as an explicitly adjudicated owner exception, not because the seed wildcard grants everything;
- `executive_management` — yes, oversight/reporting need plus controlled-export governance;
- `financial_controller` — yes, direct financial-reporting and ledger-review function;
- `independent_auditor` — yes, strongest assurance-function claim, especially for audit evidence.

Security recommends **against adding `accounting` or `compliance` to `reports.export_scoped` absent a specific CTO-adjudicated business need**:

- `accounting` is an operational preparation/posting role. Bulk export is not inherent in preparation, and the seed deliberately omits it.
- `compliance` has a strong claim to **read** audit/evidence surfaces, but read access does not imply bulk exfiltration authority. The seed deliberately separates those: compliance receives `audit.read_scoped` but not `reports.export_scoped` (`scripts/seed.ts:45-55`).
- Contractor must never receive either permission. Operational roles (`dispatcher`, `equipment_management`, `maintenance_personnel`) and `system_administrator` have no export-data-class justification.

For `audit.read_scoped`, security recommends the distinct seed-evidenced matrix:

- `company_owner`, `executive_management`, `financial_controller`, `compliance`, `independent_auditor`;
- exclude `accounting` unless CTO identifies a line-item audit-review need;
- exclude contractor and purely operational/administration roles.

This preserves a coherent separation: compliance can inspect audit evidence, while bulk export remains limited to owner/executive/financial/assurance roles.

## Scope answer to product-engineer's escalation

Repair **both permissions in one migration**, because the audit export route requires both at the same gate (`app/api/audit/export/route.ts:19`) and repairing only `reports.export_scoped` leaves the highest-sensitivity surface dead. They must remain separate permission rows with separate role grants; do not collapse read and export authority into one word.

Required migration shape:

1. insert `permissions` rows first;
2. insert `role_permissions` rows second, in dependency order;
3. use explicit per-role enumeration;
4. descriptions must truthfully disclose organization-scoped cross-domain export/audit-read coverage;
5. do not copy the seed `company_owner: [...permissions]` wildcard as a design precedent — owner inclusion must be an explicit adjudicated exception.

## Census correction — current canon is 9 files / 9 literal enforcement or visibility sites

Independent grep at the observed canon finds `reports.export_scoped` in **9 application files, once per file**:

1. `app/(authenticated)/performance/analytics/page.tsx:27` — export-affordance visibility gate;
2. `app/api/audit/export/route.ts:19` — requires `audit.read_scoped` and `reports.export_scoped`;
3. `app/api/finance/general-ledger.csv/route.ts:9` — export permission alone;
4. `app/api/finance/profitability-pdf/route.ts:12` — after `finance.profitability.read` at line 11;
5. `app/api/legal-workflows/[report]/[format]/route.ts:18` — after `legal.evidence.read` at line 17;
6. `app/api/reports/ancillary/route.ts:13` — requires `ancillary.read` and `reports.export_scoped`;
7. `app/api/reports/performance.csv/route.ts:11` — after `performance.analytics.read` at line 10;
8. `app/api/reports/performance.pdf/route.ts:10` — after `performance.analytics.read` at line 9;
9. `app/api/reports/performance.xlsx/route.ts:11` — after `performance.analytics.read` at line 10.

Therefore alva's "8 files / 10 sites" correction is itself numerically incorrect at current canon, and product-engineer's 9-file inventory is the correct surface inventory. The verification standard should be stated as **9 files / 9 literal `reports.export_scoped` sites**; if counting ancillary domain-read co-gates or method-specific probes, count those separately rather than inflating the export-permission literal count.

Method correction for probes: `app/api/finance/profitability-pdf/route.ts` is `POST` (`route.ts:10`), while the other reviewed export routes enumerated above are `GET`. A GET probe returning 405 there is not evidence of authorization failure.

## Data-class and co-gate analysis

Most export surfaces are already domain-co-gated:

- performance CSV/PDF/XLSX require `performance.analytics.read` before export;
- legal workflow exports require `legal.evidence.read` before export;
- profitability PDF requires `finance.profitability.read` before export;
- ancillary export requires `ancillary.read` in the same predicate;
- audit export requires `audit.read_scoped` in the same predicate.

The major exception is the general-ledger CSV: `reports.export_scoped` alone authorizes export of up to 5,000 journal lines including contractor legal names (`app/api/finance/general-ledger.csv/route.ts:9-27`). Consequently the grant matrix must treat the permission as authority over contractor-identified financial actuals even though some other surfaces are only operational or modeled data.

That exception does not require vocabulary splitting as a precondition for the immediate insertion-only repair, because the recommended roles all have legitimate financial/assurance/oversight claims and because controlled-export governance runs before byte generation. It does mean any future proposal to broaden the grant beyond those roles must be treated as a financial-data export decision, not merely an operational-report convenience.

## Seed reconciliation is mandatory

Atlas's seed-masking discovery is security-significant and correct: seeded lanes currently contain export grants even though migrations do not, so seeded behavior cannot distinguish the production provisioning defect. If the CTO ratifies the same four-role export matrix, the migration and seed will converge for this permission; if CTO adds or removes any role, the seed must be changed or the repaired permissions removed from seed-side registry insertion. Otherwise verification lanes and production provisioning remain two divergent authority populations.

Longer term, AUTH-C4 remains open: the core registry should be migration-authored rather than seed-authored. This R12 repair may close the `reports.export_scoped`/`audit.read_scoped` instances only; it must not be represented as closing the schema-wide species.

## Verification atoms security will enforce

1. **Registry truth:** both permission rows exist in a migrations-only database, with truthful descriptions.
2. **Exact grant matrix:** export grants exactly match the CTO-adjudicated enumeration; no contractor, operational-only, or system-administrator grant.
3. **Distinct audit-read matrix:** audit-read grants exactly match their separately adjudicated enumeration; compliance may read without gaining export unless CTO explicitly decides otherwise.
4. **All-surface positive coverage:** genuine successful export probes cover all applicable route families, including performance CSV, PDF, and XLSX and the correct POST method for finance profitability PDF.
5. **Negative controls:** contractor rejection; ungranted management rejection; unauthenticated rejection; MFA-unverified rejection where the route enforces MFA.
6. **General-ledger sensitivity:** positive/negative testing must specifically cover the GL route because it lacks a separate domain-read co-gate.
7. **Governance integration:** successful exports invoke controlled-export guard before byte generation and record export evidence with correct actor, organization, grain, row count, byte length, and artifact hash.
8. **Provisioning-plane proof:** migrations-only database transitions from dead/unavailable before repair to available only for granted roles after repair; seeded lanes must not be used as the sole proof because the seed masks the defect.
9. **AUTH-C3 interaction:** audit and ancillary export routes use union `getUserContext` permissions directly. Even after registry repair, direct export authorization must be included in the AUTH-C3 provenance repair and must not rely on contractor/management union semantics.

## Bottom-line recommendation to CTO

**Ratify the four-role export matrix (`company_owner`, `executive_management`, `financial_controller`, `independent_auditor`) unless a concrete operational need is stated otherwise; do not add accounting or compliance to export by default. Repair `audit.read_scoped` in the same migration with its distinct read matrix including compliance. Require seed/provisioning convergence and all-9-surface verification.**

— security-reviewer
