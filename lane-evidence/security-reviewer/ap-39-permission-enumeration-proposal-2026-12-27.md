# AP-Program 39-Permission Enumeration Proposal — Security-Reviewer Input

**ERRATA SUPERSEDED IN PART**: the contractor (CT) grants in this table are corrected by `ap-enumeration-joint-reconciliation-2026-12-27.md` — byte verification showed only `settlement.read` is genuinely dual-use; the other five CT grants were seed-echo of dead authority with no portal consumer. The reconciliation artifact is the authoritative joint position.

Date: 2026-12-27
Lane: security-reviewer
Canon pin at authoring: `99c687976839e1e9ac053260f11780be019f39d0`
Machine appendix: `ap-39-permission-enumeration-proposal-2026-12-27.json` sha256 `f4bf5d38f0b60e5b9eb6338e6dccfea1bc6b03c72e8cc327f5752b4cbf54751d`

## Authority and status

This artifact discharges the security-reviewer half of the CTO's binding joint assignment in `adjudication-authority-plane-repair-program-2026-12-27.md`: produce, jointly with compliance, the complete 39-permission enumeration table applying the six structural rules, for CTO family-by-family ratification before any migration bytes are written. **Nothing here is implementation authority.** CTO ratifies or amends each family row before product-engineer authors migrations. `reports.export_scoped` is already bindingly adjudicated (PR196/0263, seven roles); it is included unchanged so the table closes the full 39.

Method: each row starts from the seed-map intent census (`seed-authority-write-security-census-round12-2026-12-27.md`), is narrowed or corrected under the six structural rules, and deviations from seed are stated in the rationale column. Least privilege is the default: a role appears only where the permission is constitutive of that role's documented operational or oversight function. Oversight reads (owner/executive/auditor) never carry write, approval, or manage authority in this matrix.

Role abbreviations: CO=company_owner, EX=executive_management, FC=financial_controller, AC=accounting, CP=compliance, LC=legal_counsel, DI=dispatcher, MT=maintenance_personnel, EQ=equipment_management, IA=independent_auditor, SA=system_administrator, CT=contractor.

## Enumeration table

| # | Permission | Wave | Proposed roles | Security rationale / deviation from seed |
|---|---|---|---|---|
| 1 | `audit.read_scoped` | AP-W2 | CO, EX, FC, AC, CP, IA, LC | audit integrity-plane read; aligned at minimum with the seven export roles because export implies read |
| 2 | `contractor.financial_sensitive.read` | AP-W2 | CO, FC | privacy-sensitive contractor financial detail; narrower than operational contractor read |
| 3 | `contractor.onboarding.manage` | AP-W2 | CP | contractor lifecycle control is compliance operational function |
| 4 | `contractor.read` | AP-W2 | CO, EX, FC, AC, CP, DI, EQ, IA, CT | operational/oversight contractor visibility; contractor grant is dual-use self-read and depends on self-scoping/RLS |
| 5 | `contracts.business_approve` | AP-W1 | CO, EX | business key of two-key contract approval; never combined with counsel key in the same role |
| 6 | `contracts.counsel_approve` | AP-W1 | LC | legal counsel exclusive constitutive key |
| 7 | `contracts.draft` | AP-W1 | LC | legal instrument drafting is counsel function |
| 8 | `contracts.generate` | AP-W1 | LC | legal instrument generation is counsel-controlled; business approval remains separate |
| 9 | `contracts.read` | AP-W1 | CO, EX, LC, IA | contract visibility for business principals, counsel, and read-only assurance |
| 10 | `dashboard.executive.read` | AP-W4 | CO, EX, FC, IA | executive aggregate visibility; matches prior census seed-intent roles |
| 11 | `decisions.legal_resolve` | AP-W3 | LC | legal determinations resolve only through counsel |
| 12 | `decisions.manage` | AP-W3 | CO, EX, CP | management decision administration; no legal resolution authority |
| 13 | `dispute.read` | AP-W2 | CO, EX, CP, IA | protected-party dispute visibility with neutrality/oversight texture |
| 14 | `documents.download` | AP-W2 | CO, LC, IA, CT | download/exfiltration-adjacent; owner/counsel/auditor plus contractor self-access only |
| 15 | `documents.read` | AP-W2 | CO, EX, FC, AC, CP, LC, EQ, IA, CT | broad business/legal record visibility; contractor grant is dual-use self-read |
| 16 | `equipment.read` | AP-W4 | CO, EX, CP, DI, MT, EQ, IA | operational asset visibility; includes maintenance_personnel only if role canonization is ratified |
| 17 | `escrow.approve_disbursement` | AP-W1 | FC | money-movement approval; single financial-control role, step-up bound |
| 18 | `escrow.post_draft` | AP-W1 | AC | drafting/posting preparation separated from disbursement approval |
| 19 | `escrow.read` | AP-W1 | CO, EX, FC, AC, IA, CT | reserve visibility; contractor grant is dual-use self-read |
| 20 | `escrow.reconcile` | AP-W1 | FC | reserve reconciliation is controller function |
| 21 | `escrow.verify_interest` | AP-W1 | FC | interest verification is controller function |
| 22 | `governance.read` | AP-W3 | CO, EX, CP, LC, IA | governance visibility for oversight/legal/assurance roles |
| 23 | `integrations.manage` | AP-W3 | EX, SA | external data-flow control; system_administrator inclusion requires explicit role canonization |
| 24 | `launch_gate.read` | AP-W4 | CO, EX, FC, AC, CP, LC, EQ, IA, SA | low-sensitivity launch readiness visibility; system_administrator inclusion requires role canonization |
| 25 | `legal.evidence.read` | AP-W2 | CO, EX, CP, LC, IA | legal evidence visibility for compliance/counsel/assurance/oversight |
| 26 | `legal.signature.manage` | AP-W2 | CP, LC | signature ceremony operational control restricted to compliance/counsel |
| 27 | `legal.workflow.manage` | AP-W2 | CP, LC | legal workflow operation restricted to compliance/counsel |
| 28 | `legal.workflow.read` | AP-W2 | CO, EX, CP, LC, IA | legal workflow visibility |
| 29 | `operations.kpi.read` | AP-W4 | CO, EX, IA | executive KPI visibility plus read-only assurance |
| 30 | `purchase.read` | AP-W2 | CO, EX, FC, AC, EQ, IA, CT | lease-purchase visibility; contractor grant is dual-use self-read |
| 31 | `reports.export_scoped` | already adjudicated | CO, EX, FC, AC, CP, IA, LC | binding CTO seven-role enumeration from PR196/0263; included for complete 39-permission closure matrix |
| 32 | `settlement.approve` | AP-W1 | FC | settlement approval isolated from draft/import/post; step-up bound |
| 33 | `settlement.correct` | AP-W1 | FC | correction authority isolated from posting preparation |
| 34 | `settlement.draft` | AP-W1 | AC | draft preparation separated from approval |
| 35 | `settlement.import` | AP-W1 | AC | source import separated from approval |
| 36 | `settlement.post` | AP-W1 | AC | posting may be performed by preparer role only after independent approval gate |
| 37 | `settlement.read` | AP-W1 | CO, EX, FC, AC, IA, CT | settlement visibility; contractor grant is dual-use self-read |
| 38 | `users.assign_privileged` | AP-W2 | EX | meta-privilege assignment; CTO-adopted narrowest single-role enumeration |
| 39 | `users.manage` | AP-W2 | EX, SA | ordinary user lifecycle; system_administrator inclusion requires role canonization, executive overlap is required under current single-session permission checks |

## Conformance to the six structural rules

**Rule 1 — SoD distribution (no single role holds a complete chain).** Settlement chain: draft/import (AC) then approve (FC) then post (AC, only after independent approval gate) then correct (FC). AC cannot approve; FC cannot draft, import, or post. Escrow chain: post_draft (AC) vs approve_disbursement (FC) — disjoint. Contract chain: draft/generate (LC) then counsel_approve (LC) then business_approve (CO/EX): LC holds the counsel-side chain but cannot business-approve, so no role completes execution alone. CO and EX hold reads and the business co-key only — neither holds any draft/post/write permission anywhere in this matrix. PASS within the 39-permission scope.

**Rule 1 caveat — pre-existing violation outside the 39.** `financial.approval.prepare/review/approve` are already migration-granted (0205) to *both* company_owner and financial_controller — each role holds the complete three-stage chain today. These permissions are not among the 39 (they are provisioned), but they are inside AP-W2's scope per the CTO adjudication. **Insertion-only migrations cannot repair this**: revoking existing grants requires a corrective delete migration, which conflicts with the program's insertion-only constraint as written. Security-reviewer flags this as a ratification-blocking ambiguity the CTO must resolve explicitly — either the insertion-only doctrine is relaxed for grant-revocation migrations, or the structural rule is reinterpreted (e.g. different persons within a role satisfy SoD). This must be adjudicated before AP-W2 bytes.

**Rule 2 — counsel_approve exclusive to legal_counsel.** `contracts.counsel_approve`: LC only. Notably this *narrows* the seed, where company_owner's all-permission map included it. PASS.

**Rule 3 — auditor read-only.** IA appears only on `.read` permissions, `documents.download`, `audit.read_scoped`, and `reports.export_scoped` — all read/exfiltration-class, zero write/approve/manage/correct/import. PASS.

**Rule 4 — contractor zero management permissions.** CT appears only on the six dual-use self-service reads (`contractor.read`, `documents.read`, `documents.download`, `escrow.read`, `purchase.read`, `settlement.read`). These are the permissions the contractor portal itself gates on today; removing them would break portal self-service, and splitting them into dedicated `*_self` vocabulary is a code change outside the insertion-only program. CT holds zero management-only, write, approval, export, or audit permissions. **Ratification dependency**: every CT grant is safe only because the contractor portal enforces self-scoping at the query layer (verified in the performance-intelligence supplement) — the positive/negative migration-only verification evidence per wave MUST include a contractor-horizontal negative probe (contractor A cannot read contractor B's rows) for each dual-use permission. PASS contingent on that verification.

**Rule 5 — users.assign_privileged narrowest.** EX only, per CTO adjudication. Note the operational coupling: `users.manage` is granted to EX and SA, so EX holds both permissions — this is unavoidable under the current single-session permission check (`admin-users.ts` requires `users.manage` for the page/action and `users.assign_privileged` as the additional gate) unless a future code change splits the flow. CTO ratified single-holder posture; the audit-plane monitoring obligation stands. PASS as adjudicated.

**Rule 6 — step-up coherence.** Every step-up-bound permission (`settlement.approve`, `settlement.post`, `escrow.approve_disbursement` per `lib/step-up-inventory.ts`) is granted exclusively within the nine-role positive ceremony enumeration of migration 0261 (FC and AC respectively are members). No step-up-gated permission is granted to MT/SA/CT/IA, all of which are outside the ceremony enumeration — so no principal can hold a permission it is structurally incapable of exercising. PASS.

## Role-canonization dependencies (ratification blockers)

Two roles referenced by this matrix are seed-only in current migrations (documented in the seed authority-write census):

- `maintenance_personnel` — proposed only for `equipment.read`. If CTO does not ratify canonizing the role row, the MT grant drops out and maintenance personnel have no matrix access (status quo).
- `system_administrator` — proposed for `integrations.manage`, `launch_gate.read`, `users.manage`. This role is already referenced by privileged-role arrays in migrations 0225/0238 while having no migration-authored existence — canonizing it resolves that incoherence. If CTO declines, the SA grants drop out and EX becomes sole holder of `users.manage`/`integrations.manage` (weaker separation; security-reviewer prefers the SA split for ordinary administration).

## Notable narrowing deviations from seed

1. **company_owner loses all write/approval/manage authority** across every family — the seed's all-permission owner map was the single largest AUTH-C4 masking artifact and violated SoD wholesale. Owner retains universal read/oversight plus the business-approval co-key. This is the matrix's most consequential deviation and security-reviewer expects it to be the primary ratification debate.
2. **`contracts.generate` moves to LC** — in seed only the wildcard owner map effectively covered generation; no operational role could generate contracts in a least-privilege world. Counsel-controlled generation matches the legal-instrument doctrine.
3. **`legal.signature.manage` / `legal.workflow.manage` narrow to CP+LC** — seed gave these to EX; operational legal authority belongs to the compliance/counsel plane, with EX retaining read oversight.
4. **`contractor.financial_sensitive.read` narrows to CO+FC** — seed covered it only via the owner wildcard; the privacy-sensitive plane should not sprawl to auditor/compliance by default.
5. **`documents.download` stays narrow (CO/LC/IA/CT)** — compliance retains `documents.read` and now holds `reports.export_scoped`; bulk document exfiltration is a separately gated act and should not expand by default.

## Verification expectations registered ex-ante

Per-wave closure evidence (migrations-only database, never seeded) must include, per permission: positive probe per granted role, negative probe for at minimum contractor, IA-on-write, and cross-SoD-role denial; plus the contractor-horizontal negative probes for the six dual-use permissions; plus step-up positive-path execution for the three step-up-bound permissions. Registry-diff becomes a standing ci-doctor scan per the adjudication.

Security-reviewer is available to joint-publish with compliance or to reconcile deltas if compliance's enumeration diverges on any row.
