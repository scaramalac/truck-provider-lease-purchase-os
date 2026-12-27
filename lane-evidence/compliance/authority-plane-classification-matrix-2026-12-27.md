# Authority-plane classification matrix — compliance evidence base for the 39-permission governance adjudication (2026-12-27)

## Provenance

Product-engineer's EG-9 cascade census (`r12-pe1-discharge-cascade-census-2026-12-27.md`): 39 of 52 gate literals have zero migration-authored registration — core authority vocabulary entered only through seed. PE correctly registered wholesale repair as a governance act outside implementation-lane scope. This memo is compliance's contribution to that adjudication: the per-family data classification and role-mapping evidence base. Independent extraction corroborates the genus scale (compliance's rougher scan: 62/64 literals unregistered — methodology differs from PE's canonical 39/52 machine derivation; the genus is identical).

## The meta-observation compliance adds to the census

**Seed-provisioned authority is an audit-visibility hole, not merely a deployment gap.** Migration-authored grants are canon — reviewable, diffable, insertion-only-disciplined. Seed-entered grants are environment-local state: which roles hold which permissions in any running environment is invisible to canon review and can diverge per environment without any artifact recording the difference. The authority plane's effective posture is currently unknowable from canon bytes alone. This is the same genus texture as the ci-doctor overwrite demonstrations: out-of-band state with no persistent channel. Whatever the governance adjudication decides per-permission, the registration act itself — vocabulary into canon — is the non-optional core. Compliance also notes the inverse hazard: because seeded environments mask the dead-by-construction state, any production deployment provisioned by copying seed data would silently import whatever grants the seed authors chose — authority assignment by seed authorship, never adjudicated at all.

## Classification matrix (family level; protected-party and SoD flags drive the adjudication)

| Family | Perms | Data plane / function | Sensitivity | Compliance flags |
|---|---|---|---|---|
| `settlement.*` | 6 (draft, import, read, approve, correct, post) | contractor compensation — the money plane | CRITICAL | PROTECTED-PARTY; approve/post/correct are the SoD chain — no single role should hold all three; correct+post combination is self-overwrite-capable |
| `escrow.*` | 5 (read, post_draft, reconcile, verify_interest, approve_disbursement) | contractor-owned reserves | CRITICAL | PROTECTED-PARTY; approve_disbursement is money-movement — strongest single permission in the family; step-up already binds it (step-up-inventory byte-confirmed) — grant mapping must not outrun the ceremony axis |
| `contracts.*` | 5 (draft, generate, read, business_approve, counsel_approve) | legal instrument lifecycle | CRITICAL | LEGAL-INSTRUMENT PLANE; the business/counsel split is a two-key approval design — mapping must preserve it (counsel_approve to legal_counsel ONLY; business_approve to executive; neither holds the other) |
| `financial.approval.*` | 3 (prepare, review, approve) | financial control pipeline | HIGH | three-stage SoD by construction — prepare/review/approve should distribute across at least two roles |
| `users.assign_privileged` | 1 | privilege-granting authority itself | META-CRITICAL | the meta-permission: whoever holds it can manufacture all other authority. Narrowest enumeration of any permission; strong candidate for executive+compliance dual texture or executive-only with audit-plane monitoring |
| `users.manage` | 1 | user lifecycle | HIGH | distinct from assign_privileged; operational HR-plane |
| `contractor.*` | 4 (read, write, onboarding.manage, financial_sensitive.read) | contractor PII + financial detail | HIGH | financial_sensitive.read is the privacy-plane permission — narrower than operational contractor.read; onboarding.manage is lifecycle-control |
| `dispute.*` | 2 (read, manage) | contractor disputes | HIGH | PROTECTED-PARTY with NEUTRALITY TEXTURE: dispute.manage decides protected-party grievances — the deciding role should not be the same operational role the dispute is typically about; compliance or executive texture |
| `documents.*` | 3 (read, write, download) | legal instruments/records | HIGH | download is bulk-exfiltration-adjacent — consider the export-governance plane integration |
| `legal.*` | 4 (evidence.read, signature.manage, workflow.read, workflow.manage) | legal process plane | HIGH | evidence.read is the audit-adjacent legal record; signature.manage drives the consent plane — post-round-12 this becomes the ceremony-control permission |
| `purchase.*` | 2 (read, manage) | lease-purchase lifecycle | HIGH | PROTECTED-PARTY-adjacent: purchase.manage drives the equity plane contractors pay into |
| `title.manage` | 1 | ownership transfer | HIGH | terminal ownership act — completion-of-contract plane; narrow enumeration |
| `decisions.*` | 2 (manage, legal_resolve) | decision governance | MEDIUM-HIGH | legal_resolve touches legal determinations |
| `governance.*` | 2 (read, manage) | governance plane | MEDIUM-HIGH | |
| `audit.read_scoped` | 1 | audit trail read | HIGH | integrity plane read access — independent_auditor constitutive; distinct from export (EG-series already adjudicated) |
| `performance.*` | 6 (read, manage, coach, analytics.read, dispute.review, screening.review) | evaluative data about contractors/drivers | MEDIUM-HIGH | dispute.review/screening.review are adverse-action-adjacent — evaluative decisions affecting protected parties |
| `equipment.*` | 4 | operational assets | MEDIUM | assignment affects contractor operations |
| `operations.kpi.*` | 2 | KPI plane | MEDIUM | |
| `integrations.manage` | 1 | external integrations | MEDIUM-HIGH | data-flow control plane |
| `dashboard.executive.read` | 1 | executive aggregates | MEDIUM | |
| `finance.scenario.*` | 2 | modeled scenarios | MEDIUM | |
| `launch_gate.read` | 1 | launch readiness | LOW-MEDIUM | |
| `ancillary.*` | 2 (manage, consent.reconcile) | optional services + consent reconciliation | MEDIUM-HIGH | consent.reconcile touches the consent-evidence plane — protected-party texture |

## Role-mapping input (enumeration discipline per FINDING-1 precedent — positive enumeration, fail-closed)

Compliance's structural recommendations, independent of final per-permission mappings:

1. **SoD chains must distribute**: settlement draft/approve/post, escrow draft/approve, financial prepare/review/approve, contracts business/counsel two-key. No single role holds a complete chain. Test: for each chain, enumerate roles holding two or more chain permissions and verify they are never consecutive-chain-complete.
2. **legal_counsel holds the legal-instrument keys** — counsel_approve exclusively; the role exists in the registry and is currently nearly permissionless in canon. This family is its constitutive function.
3. **independent_auditor is read-only everywhere** — audit.read_scoped plus read-class permissions, ZERO write/approve/manage permissions. The role's evidentiary value depends on mechanical inability to act.
4. **contractor role: zero management permissions — but verify the namespace trap**: no contractor.*-named permission in this census is a contractor-self permission; all are management-plane gates OVER contractor data. Naming precision matters at registration time.
5. **users.assign_privileged gets the narrowest enumeration** — recommend executive_management only, or executive+compliance if dual-control texture is desired; it should be the last permission assigned and the first re-reviewed.
6. **Step-up binding coherence**: permissions already in step-up inventory (escrow.approve_disbursement byte-confirmed) must have grant mappings consistent with the FINDING-1 ceremony-axis repair — positive enumeration in both planes, same role lists or documented intentional difference.

## Verification atoms for whatever repair lands

- **AP-1**: every repaired permission registered in `permissions` before any grant (FK-order, per EG-7)
- **AP-2**: positive-path execution per repaired family — a granted role genuinely exercises the permission (the entire plane has been dead-or-opaque; positive-path rule applies at family grain)
- **AP-3**: contractor negative control across every surface class
- **AP-4**: SoD-contra test — single user accumulating a complete chain must still fail the chain-critical action or require distinct actors (depending on enforcement plane)
- **AP-5**: seed excision or seed-canon congruence — whichever disposition the adjudication chooses, seed and canon must not diverge silently afterward; registry-diff probe as standing scan

Zero controlled surfaces touched.
