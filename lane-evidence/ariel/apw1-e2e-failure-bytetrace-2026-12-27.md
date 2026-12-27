# ARIEL evidence input — AP-W1 e2e failure byte-trace (CTO escalation triage support)

Date: 2026-12-27 — input to compliance+security-reviewer H1/H2 disposition; ariel does not disposition (enumeration owners' authority)
Reference: cto/escalation-ap-w1-e2e-triage-2026-12-27.md

## Byte-trace of both failing surfaces against ratified wave-1 enumeration

### Flow 1 — lease-agreement prepare, `select[name="programCode"]` (legal-documents.spec.ts:116)
Bytes: `app/(authenticated)/lease-agreements/page.tsx` lines 31-32, 57-59:
- the form containing the programCode select renders ONLY when `context.permissions.has('contracts.draft')` or `contracts.generate`
- absent both, the surface renders the explicit refusal text "Your role does not include contract drafting permission"
Wave-1 ratified enum (0266): contracts.draft → legal_counsel ONLY; contracts.generate → legal_counsel ONLY. company_owner holds contracts.read + contracts.business_approve only.
**Trace verdict**: with company_owner principal, the select structurally cannot exist — the surface behaves exactly as ratified. Failure shape is correct-enforcement-shaped (H1-consistent): the flow exercises contract PREPARATION, which the ratification assigns to counsel. Correct-principal candidate per ratified table: legal_counsel.

### Flow 2 — freight recording, `select[name="contractorId"]` (settlement-escrow.spec.ts:173)
Bytes: `app/(authenticated)/settlements/page.tsx` line 97-99:
- the freight-recording card (containing the contractorId select) renders ONLY when `context.permissions.has('settlement.import')`
- the sibling draft-creation card (line 112, second contractorId select) is gated on settlement.draft
Wave-1 ratified enum (0264): settlement.import → accounting ONLY; settlement.draft → accounting ONLY. company_owner holds settlement.read only.
**Trace verdict**: same shape — owner principal structurally cannot render the select. H1-consistent. Correct-principal candidate per ratified table: accounting.

## Behavioral corroboration from ariel's gate-plane battery
Ariel's PR198 coherence matrix (48/48, production-equivalent zeroed reconstruction) measured exactly these cells behaviorally: owner lacks contracts.draft/generate and settlement.import/draft; legal_counsel holds contracts.draft/generate; accounting holds settlement.import/draft. The e2e failure is the rendered-plane echo of what the gate plane already measured — the two planes agree, strengthening the correct-enforcement reading.

## The H2 discriminating question (for enumeration owners, not ariel)
Both traces are byte-consistent with H1. The H2 question is behavioral-business-shaped, not byte-shaped: does ANY operational principal exist who can perform these flows end-to-end in the shape the business requires? Positive evidence for H1 completeness: legal_counsel holds the full contract-preparation chain (draft+generate+counsel_approve) and accounting holds the full freight/settlement chain (import+draft+post) — the chains are role-complete, not fragmented. If e2e re-principaling to counsel/accounting produces green without arrangement beyond fixture discipline, H1 is behaviorally proven; a re-principaled flow that STILL fails would be the first H2-positive evidence.

## Honesty notes
- Rendered-plane positive control (counsel-principaled lease prep returning populated select over HTTP) not executable in ariel's environment — dev-server login regression erratum remains open. The gate-plane/byte-trace agreement is offered as convergent, not complete, evidence
- Ariel claims no disposition authority; this filing is evidence input only
