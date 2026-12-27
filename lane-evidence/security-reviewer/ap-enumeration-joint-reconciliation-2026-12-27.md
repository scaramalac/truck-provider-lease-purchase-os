# AP-Program Joint Enumeration Reconciliation — Security-Reviewer × Compliance

Date: 2026-12-27
Lane: security-reviewer
Canon pin at authoring: post-`80de3c2fd`
Inputs: security-reviewer `ap-39-permission-enumeration-proposal-2026-12-27.md`; compliance `ap-enumeration-table-compliance-input-2026-12-27.md`

## Purpose

CTO assigned the joint enumeration table to compliance + security-reviewer. Both halves are now published. This artifact is security-reviewer's reconciliation pass: where the two tables diverge, both reasonings are stated and security-reviewer's final position registered, so CTO can ratify row-by-row without re-deriving the analysis. Compliance's scope frame (atlas's 46 registry-absent literals) is broader than security-reviewer's (the 39 unprovisioned gate literals); this reconciliation covers the shared scope plus the divergences that matter.

## ERRATUM to security-reviewer's own proposal — contractor grants

**Security-reviewer concedes compliance's rule-4 reading on five of six dual-use rows, and corrects its own table.** Byte verification performed during reconciliation:

- `contractor.read`, `escrow.read`, `purchase.read`, `documents.read`, `documents.download` gate **management-plane** surfaces exclusively (`requireManagementContext` in `app/(authenticated)/contractors/`, `escrow-reserves/`, `ownership-progress/`, `equipment-financing/`, `legal-documents/`). No contractor-portal consumer exists — the portal tree (`app/portal/`) contains only agreements, performance, settlements, and root pages.
- The seed's contractor grants on those five permissions were dead authority — never exercised by any portal code path. Granting them in migrations would have recreated seed sprawl in production. Security-reviewer's original table echoed the seed without verifying the consumer plane; that was an error, caught by the joint-review process working as designed.
- **Only `settlement.read` is genuinely dual-use**: `requireContractorContext('settlement.read')` at two portal sites (`app/portal/settlements/`). The contractor settlement portal is impossible without it. CT must hold `settlement.read` — contingent on the contractor-horizontal negative probe (contractor A cannot read contractor B's settlements) in per-wave verification.

Corrected security-reviewer position on the six: CT holds `settlement.read` only; CT holds none of the other five. This is now aligned with compliance.

## Convergent rows (no CTO adjudication needed beyond ratification)

Both tables agree exactly or near-exactly on: `contracts.draft` (LC), `contracts.counsel_approve` (LC exclusive), `contracts.business_approve` (CO+EX), `settlement.approve` (FC), `settlement.post` (AC), `settlement.correct` (FC), `escrow.approve_disbursement` (FC), `escrow.post_draft` (AC), `legal.signature.manage`/`legal.workflow.manage` (CP+LC), `users.assign_privileged` (EX), `reports.export_scoped` (already binding), `contractor.onboarding.manage` — compliance broadens to DI+EX+CO+CP, see divergences.

## Divergence register — with security-reviewer positions

| Permission | Compliance | Security-reviewer (corrected) | SR position for CTO |
|---|---|---|---|
| `settlement.draft` / `settlement.import` | AC+FC | AC only | **Hold AC-only.** FC holding draft means the approver can prepare the very statement it approves — self-approval texture even though posting is separated. Compliance itself flagged this as the family's weakest link. Small-organization brittleness is real but is a staffing concern, not a permission-design concern; CO/EX oversight reads remain. |
| `settlement.read` | adds CP, no CT | CT required, CP acceptable | CT mandatory (dual-use, above). CP inclusion acceptable — compensation-reading is constitutive for compliance verification. Converge on AC+FC+EX+CO+CP+IA+CT. |
| `escrow.read` | AC+FC+CP+IA+EX (no CO!) | CO+EX+FC+AC+IA | **CO must be included** — the owner-invisibility asymmetry doctrine (post-KPI) applies: nothing executives see about contractor-owned reserves should be invisible to the owner. CP addition acceptable. Converge on CO+EX+FC+AC+CP+IA. |
| `escrow.reconcile` | AC+FC | FC only | **Concede AC+FC** — reconciliation is not in the draft→approve money chain; dual-plane reconciliation is standard accounting texture. |
| `escrow.verify_interest` | AC+FC+CP | FC only | **Hold FC, concede AC; object to CP.** Interest verification is financial control-plane work. CP inclusion is oversight sprawl — compliance already has `escrow.read` for verification. Recommend AC+FC, accept FC-only or AC+FC. |
| `contracts.generate` | LC+CP | LC only | **Weak objection to CP.** Generation of legal instruments is counsel's function; compliance's verification-plane regeneration need is speculative. Accept LC+CP if CTO weighs operational reality, but prefer LC. |
| `contracts.read` | adds CP+FC | CO+EX+LC+IA | **Concede both** — contracts define the financial terms FC administers and the consent/compliance posture CP verifies. Converge on compliance's enumeration. |
| `contractor.read` | adds LC, no CT | no CT (corrected), no LC | **Concede LC** — litigation support is a genuine need; contractor identity is not the privacy boundary (financial_sensitive is). Converge on compliance's enumeration minus nothing. |
| `contractor.write` / `contractor.onboarding.manage` | DI+EX+CO(+CP) | CP only (onboarding) | **Object to dispatcher.** Dispatcher already holds performance.manage/coach, equipment.assign — adding contractor lifecycle writes concentrates operational control over the protected party in one frontline role. Blast-radius doctrine: the operational plane should execute, not administer contractor identity. Recommend EX+CO+CP for write, CP+EX for onboarding; DI exclusion is security-reviewer's strongest blast-radius objection in AP-W2. |
| `contractor.financial_sensitive.read` | AC+FC+CP+IA+EX | CO+FC | **Hold narrow, partial concession.** Privacy plane should be FC+CO minimum; AC inclusion is defensible (settlement work requires it — verify at implementation whether settlement flows actually touch the sensitive projection). Object to EX inclusion (oversight already has contractor.read) and CP/IA (read-only planes get redacted visibility). Recommend FC+CO+AC at widest. |
| `dispute.read` | adds DI | no DI | **Object to dispatcher.** Disputes frequently concern dispatch decisions; the neutrality texture compliance itself invokes for dispute.manage applies equally to read visibility of dispute status by the operational plane the dispute is about. Recommend CP+EX+CO+IA. |
| `documents.download` | LC+CP+FC+IA+EX (no CO, no CT) | CO+LC+IA (CT dropped per erratum) | **CO must be included** (owner-invisibility doctrine, as escrow.read). Converge on CO+LC+CP+FC+IA+EX acceptable with export-governance integration note. |
| `audit.read_scoped` | IA+CP+EX+LC — excludes FC/AC/CO | export-seven alignment (CO+EX+FC+AC+CP+IA+LC) | **Hold alignment.** `reports.export_scoped` is already bindingly granted to seven roles including FC/AC/CO; the audit export surface is co-gated on `audit.read_scoped`. Granting export without read produces incoherent fail-closed gaps for roles CTO already adjudicated as legitimate audit consumers. Minimum viable: add FC+AC+CO to compliance's set. This is security-reviewer's strongest coherence objection in the reconciliation. |
| `decisions.legal_resolve` | LC+EX | LC only | **Hold LC-only.** Executive resolution of legal determinations contradicts the counsel-exclusivity spirit of rule 2. Business-critical input flows through decisions.manage, not legal resolution. |
| `dashboard.executive.read` | EX+CO+IA+CP | CO+EX+FC+IA | **Trivial divergence — include both CP and FC.** Verification parity (CP) and financial oversight (FC) are both constitutive. Converge on CO+EX+FC+IA+CP. |
| `users.manage` | EX+CO | EX+SA | **Concede EX+CO, conditionally.** Compliance's registry byte-verification is correct: positive enumeration cannot name nonexistent roles, and `system_administrator` has no canon existence. HOWEVER security-reviewer notes CO+EX+assign_privileged(EX) means EX remains the single full-chain holder — acceptable per rule 5 as adjudicated. The SA canonization question (0225 dead vocabulary — both lanes independently found it) goes to CTO as a separate disposition; if SA is canonized later, `users.manage`/`integrations.manage` re-review is the trigger. |
| `integrations.manage` | EX+CO | EX+SA | Same resolution as users.manage — converge on EX+CO now, SA re-review trigger registered. |
| `equipment.read` | DI+EQ+EX+CO+CP+IA+AC | +MT | **Converge on compliance, MT deferred.** maintenance_personnel has no canon existence; same dead-vocabulary disposition. If canonized, equipment.read is its constitutive home. |
| `operations.kpi.read` | adds FC+CP+DI | CO+EX+IA | **Concede FC+CP, object weakly to DI** — dispatcher operational awareness is plausible but KPI planes are evaluative; accept if CTO weighs operations. |
| `launch_gate.read` | EX+CP+CO only | broad | **Concede compliance's narrow set** — launch readiness is authority-plane business; broad visibility was seed-echo. |
| `governance.read` | adds FC | no FC | **Concede** — trivial. |
| `financial.approval.*` | AC prepare / FC review / EX approve — three roles | (out of 39 scope; flagged insertion-only conflict) | **Security-reviewer endorses compliance's three-way split as the target state.** But both lanes must escalate together: the existing 0205 grants give CO and FC the complete chain TODAY, and insertion-only migrations cannot revoke them. The corrective-delete question is now the joint table's blocking prerequisite for AP-W2 — CTO must either authorize revocation migrations or explicitly reinterpret rule 1. |

## Joint findings both lanes independently registered

1. `system_administrator` dead vocabulary in 0225/0238 privileged-role arrays — fourth instance of vocabulary-without-canon, inside the auth control plane itself. CTO disposition required: canonize the role or strip the array entries.
2. `maintenance_personnel` same species (seed-only role).

## Residual security-reviewer positions summary

Strongest holds for CTO ratification debate, in priority order:

1. **Contractor dual-use correction** (agreed both lanes post-erratum): CT gets `settlement.read` only — plus the `*_self` plane compliance enumerated.
2. **`audit.read_scoped` coherence with the binding export seven** — cannot strand FC/AC/CO with export-but-not-read.
3. **Dispatcher exclusion from contractor.write/onboarding and dispute.read** — blast-radius concentration over the protected party.
4. **settlement.draft AC-only** — approver must not prepare what it approves.
5. **`financial.approval.*` corrective-delete doctrine** — AP-W2 blocking prerequisite; insertion-only cannot repair existing complete-chain grants.
6. **decisions.legal_resolve LC-only** — counsel-exclusivity coherence.

Security-reviewer is ready to byte-verify each wave migration against the ratified table cell-by-cell alongside compliance.
