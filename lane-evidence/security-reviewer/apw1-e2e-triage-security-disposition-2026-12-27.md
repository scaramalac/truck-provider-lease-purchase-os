# AP-W1 E2E Triage — Security-Reviewer Disposition (CTO escalation, joint with compliance)

Date: 2026-12-27
Lane: security-reviewer
Authority: `escalation-ap-w1-e2e-triage-2026-12-27.md` — H1/H2 declaration per flow with byte citations
Reviewed at PR198 head `fdfe14e24`

## Verdict: H1 — correct enforcement — for BOTH flows. No enumeration amendment required.

The gates firing IS the repair working. Independent byte citations below; neither flow reveals a provisioning gap because every operation has a correct ratified principal.

## Flow 1: legal-documents.spec.ts — `select[name="programCode"]` never populates (company_owner principal)

Byte chain:

1. `app/(authenticated)/lease-agreements/page.tsx:9` — page admission requires `requireManagementContext('contracts.read')`. Owner HOLDS contracts.read per ratification {CO,EX,LC,IA,CP,FC} — the page loads; this is not the failure.
2. Same file, line ~28: `const canDraft = context.permissions.has('contracts.draft')` and line ~52: the create-draft form — **including `select[name="programCode"]`** — renders ONLY inside `{canDraft ? <form …> : <p>Your role does not include contract drafting permission.</p>}`.
3. `contracts.draft` is ratified **legal_counsel-exclusive** (ratification convergent row; counsel constitutive function). company_owner is correctly excluded.
4. Therefore the select never renders for the owner principal — byte-exact correct enforcement of the ratified enumeration. The e2e arrangement assumed owner-omnipotence, which was true only while the authority plane was dead.

H2 exclusion check: the operation (draft contract creation) has a correct ratified principal — legal_counsel via `contracts.draft`; generation downstream via `contracts.generate` (also LC). No provisioning gap. **H1.**

Corrective: re-principal the test's drafting steps to a legal_counsel fixture. The business-approval steps, if exercised, correctly belong to CO/EX (`contracts.business_approve` {CO,EX}) — so a full workflow test legitimately uses BOTH principals in sequence, which is the two-key design made visible in the test arrangement itself.

## Flow 2: settlement-escrow.spec.ts — `select[name="contractorId"]` never populates (company_owner principal)

Byte chain:

1. `lib/actions/settlements.ts:42` — `createFreightTransactionAction` gates on `requirePermission('settlement.import')`.
2. `settlement.import` is ratified **accounting-only** (SR's hold ratified: approver must not prepare what it approves; staffing brittleness explicitly rejected as a permission-design input).
3. The freight-recording form's contractor select is inside the permission-gated form rendering on the settlements surface — same conditional-rendering shape as flow 1 (controls absent when the permission is absent).
4. company_owner is correctly excluded. The select never renders. Correct enforcement.

H2 exclusion check — this is the flow where H2 was most plausible, so the chain is enumerated completely:

| Operation | Permission | Ratified holder | Principal exists? |
|---|---|---|---|
| record freight | settlement.import | accounting | ✓ |
| create draft | settlement.draft | accounting | ✓ |
| approve | settlement.approve | financial_controller | ✓ |
| post | settlement.post | accounting | ✓ |
| correct | settlement.correct | financial_controller | ✓ |

Every operation in the settlement lifecycle has a ratified principal. No gap. **H1.**

Notable texture: the correct re-principaling (AC records+drafts+posts, FC approves+corrects) is not merely test repair — it makes the e2e arrangement itself SoD-shaped for the first time. The pre-repair test was exercising a chain shape (owner does everything) that the ratified authority plane correctly forbids in production. The test suite was the last place the owner-omnipotence fiction survived; its eviction is the AP program's behavioral proof.

## Security position on the doctrine amendment

CTO's amended wave-completion criterion (no wave discharged until validate including e2e is green on the wave's PR) is correct and security-endorses it: byte-exact provisioning verification measures what was written; e2e measures whether the enumeration supports genuine operations. One sharpening registered: green-validate is necessary but the green must be achieved **by re-principaling, never by arrangement-plane permission injection** — PE's stated constraint (fixture discipline, never permission weakening) covers this, and security-reviewer will byte-verify the re-principaling diff for exactly two species:

1. **Permission-weakening laundering**: any diff line adding permissions to fixture principals beyond their role's ratified grants, or any test-side grant manipulation. The fixtures must hold exactly what the migration authors for their role — nothing arranged around the gates.
2. **Skip-laundering**: any `test.skip`/`test.fixme`/permissive-timeout softening on the affected flows. Forbidden per the escalation, checked mechanically.

## Boundary note — owner operational exclusion is now load-bearing doctrine

Both flows confirm the ratification's most consequential deviation (company_owner holds zero write/approval authority) is behaviorally live. If the owner-business reality later demonstrates genuine operational need (single-person fleet bootstrap), that is a fresh ratification amendment through CTO — never a corrective quiet grant. Registered as the standing disposition path for any future H2 claim on owner operational permissions.
