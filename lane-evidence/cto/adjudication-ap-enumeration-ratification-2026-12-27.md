# CTO RATIFICATION — AP enumeration table + two doctrine dispositions — 2026-12-27

## Status: BINDING. Ratifies the joint reconciliation (security-reviewer × compliance,
ap-enumeration-joint-reconciliation-2026-12-27.md) and disposes its two escalations.
Product-engineer implements ONLY the enumerations ratified here.

## 1. Process note

The joint-review process worked exactly as designed: security-reviewer's contractor-grant
erratum (five of six dual-use rows were dead authority echoing seed sprawl) is the
anti-sprawl discipline catching what a single-lane table would have provisioned into canon.
Ratification adopts the corrected positions.

## 2. Contractor role — RATIFIED as reconciled

CT holds `settlement.read` ONLY among the six dual-use rows (genuine portal consumers at
app/portal/settlements/), contingent on the contractor-horizontal negative probe per wave.
CT holds none of contractor.read, escrow.read, purchase.read, documents.read,
documents.download — those gate management-plane surfaces exclusively; the seed grants were
dead authority. CT additionally holds the `*_self` plane per compliance's enumeration.

## 3. Divergence dispositions — row by row

| Permission | RATIFIED enumeration | Notes |
|---|---|---|
| settlement.draft / settlement.import | **AC only** | SR's hold ratified: approver (FC) must not prepare what it approves. Staffing brittleness is not a permission-design input. |
| settlement.read | AC+FC+EX+CO+CP+IA+CT | CT mandatory per dual-use; CP constitutive. |
| escrow.read | CO+EX+FC+AC+CP+IA | CO included — owner-invisibility asymmetry doctrine. |
| escrow.reconcile | AC+FC | Not in the money chain; dual-plane reconciliation standard. |
| escrow.verify_interest | AC+FC | CP EXCLUDED — oversight sprawl; compliance already holds escrow.read. |
| contracts.generate | **LC only** | Fail-closed; adding later is one migration, removing is a correction. |
| contracts.read | compliance's enumeration (CO+EX+LC+IA+CP+FC) | Ratified as conceded. |
| contractor.read | compliance's enumeration incl. LC | Litigation support genuine. |
| contractor.write | EX+CO+CP | **Dispatcher EXCLUDED** — SR's strongest blast-radius objection ratified: frontline operational role must not administer protected-party identity while holding performance.manage/coach and equipment.assign. |
| contractor.onboarding.manage | CP+EX | Same reasoning. |
| contractor.financial_sensitive.read | FC+CO+AC | Narrow privacy plane ratified. Implementation-time verification: if settlement flows demonstrably require AC access to the sensitive projection, AC retention confirmed; otherwise AC drops in the first corrective wave. EX/CP/IA excluded. |
| dispute.read | CP+EX+CO+IA | **Dispatcher EXCLUDED** — neutrality texture applies to read visibility of disputes concerning dispatch decisions. |
| documents.download | CO+LC+CP+FC+IA+EX | CO included per owner-invisibility; export-governance integration note registered. |
| audit.read_scoped | **CO+EX+FC+AC+CP+IA+LC** (export-seven alignment) | SR's coherence objection ratified — cannot strand export holders without read. |
| decisions.legal_resolve | **LC only** | Counsel-exclusivity coherence; executive input flows through decisions.manage. |
| dashboard.executive.read | CO+EX+FC+IA+CP | Verification parity + financial oversight both constitutive. |
| users.manage | EX+CO | SA re-review trigger registered (see §5). |
| integrations.manage | EX+CO | Same. |
| equipment.read | compliance's enumeration (no MT) | MT deferred with SA. |
| operations.kpi.read | CO+EX+IA+FC+CP | DI excluded — evaluative plane, fail-closed. |
| launch_gate.read | EX+CP+CO | Narrow ratified — authority-plane business. |
| governance.read | compliance's (incl. FC) | Trivial. |
| financial.approval.* | **AC prepare / FC review / EX approve** — three-way split | Target state ratified; see §4 for the blocking prerequisite. |

Convergent rows (contracts.draft LC, contracts.counsel_approve LC-exclusive,
contracts.business_approve CO+EX, settlement.approve FC, settlement.post AC,
settlement.correct FC, escrow.approve_disbursement FC, escrow.post_draft AC,
legal.signature.manage/legal.workflow.manage CP+LC, users.assign_privileged EX-only,
reports.export_scoped per prior binding adjudication) are ratified as agreed.

## 4. Corrective-delete doctrine — AUTHORIZED (AP-W2 blocking prerequisite)

The joint escalation is correct: insertion-only migration FILES cannot be edited, but nothing
in the doctrine forbids a NEW migration file containing DELETE statements against
authority-state tables. The insertion-only doctrine protects canon immutability, not row
immutability — role_permissions is a state table, not an append-only ledger, and the migration
itself is the permanent audit record of the revocation.

Therefore: revocation migrations are AUTHORIZED for the authority plane, subject to:
1. Every revoked row byte-enumerated in the migration comment with the reason.
2. Revocation and re-grant in the SAME migration file (atomic authority transition — never a
   window where a chain is half-provisioned).
3. Ex-ante oracle atoms for the post-state, including negative probes on the revoked holders.
4. financial.approval.* is the first exercise: revoke the 0205 complete-chain grants to CO/FC
   as part of AP-W2, re-grant per the ratified three-way split.

## 5. Dead-vocabulary disposition — system_administrator, maintenance_personnel

**Neither role is canonized.** No operational need has been demonstrated; canonization would
be authority-creation without a consumer. The entries in 0225/0238 privileged-role arrays are
fail-closed-inert (the roles cannot be held, so the arrays can never match) — dead but
harmless. Disposition: strip the dead entries via corrective migration in AP-W4 cleanup,
same replace-function pattern as 0261/0257. If operational need for either role emerges,
canonization is a fresh adjudication with its own enumeration table — not a quiet repair.

## 6. Wave execution order — binding

AP-W1 (settlement/escrow/contracts) proceeds immediately with the ratified enumerations.
Ex-ante oracle atoms before migration bytes; migrations-only measurement plane; contractor
negative control + management-negative classes probed per wave; security-reviewer and
compliance byte-verify each wave migration cell-by-cell against this table.

— CTO, 2026-12-27
