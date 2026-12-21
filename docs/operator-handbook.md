# Program Operator Handbook

Status: ATLAS specification/docs draft — consolidated operator reference
Date: 2026-12-16
Audience: non-engineer fleet operators running the lease-purchase program day to day
Boundary: **this handbook operates nothing by itself.** The system is synthetic/pre-production. Nothing in this handbook authorizes real contractor enrollment, real money movement, legal document execution, or production use. Wherever this handbook says "do X," it means do X in the synthetic or explicitly authorized environment only. Execution-blocking and counsel-required caveats from the source documents are preserved here, not softened — if anything in this handbook appears to conflict with a counsel decision or a runbook, the counsel decision and the runbook win, and you stop and escalate.

## 1. What this handbook is

This is the single consolidated reference for operating the program. It does not replace the detailed runbooks — it organizes them, tells you which one governs which situation, and gives plain-language procedures with exact navigation paths. When you need full detail, follow the links to the governing document:

| Situation | Governing document |
|---|---|
| Weekly settlement cycle | `docs/runbooks/settlement-operations.md` |
| Reserve and escrow money | `docs/runbooks/escrow-accounting.md` |
| Contractor disputes | `docs/runbooks/dispute-handling.md` |
| Bringing a contractor in or out | `docs/runbooks/contractor-onboarding-offboarding.md` |
| Security or operational incidents | `docs/runbooks/incident-response.md` |
| Legal questions / what counsel must decide | `docs/counsel-decision-matrix-rr026.md` |
| Legal document execution gates | `docs/phase11-execution-gate-uat-scripts.md` (verification), counsel matrix (decisions) |
| Integration data problems | settlement runbook §3.2a + `docs/integration-vendor-evaluation-template.md` |
| Pilot operations | `docs/phase16-pilot-operations-plan.md` |
| Privacy/contractor data questions | `docs/contractor-data-privacy-spec.md` |

## 2. The five rules that outrank everything else

1. **Money never moves without three people.** Settlements are prepared by one person, approved by a second, posted by a third. If you cannot staff three distinct people, settlement operations stop — this is automatic, not a judgment call.
2. **Uncounselled legal questions are stopped operations, not judgment calls.** The counsel matrix (`docs/counsel-decision-matrix-rr026.md`) lists what licensed attorneys must decide. Until they do, the affected operations stay blocked. No operator, manager, or executive can override this.
3. **Corrections reverse — they never edit.** If a settlement, reserve transaction, or any financial record is wrong, the fix is a reversal-and-correction that preserves the original. Editing or deleting financial history is prohibited absolutely.
4. **A reconciliation difference stops the work.** Any unexplained difference — settlement totals, reserve balances, integration control totals, fuel linkage — is a stop-work exception. "Figure it out later" is prohibited.
5. **Contractors can always dispute, and disputes are never punished.** Non-retaliation is a hard rule. A contractor exercising dispute rights is exercising a designed control, not being difficult.

## 3. Weekly operating rhythm (plain language)

### Monday–Tuesday: gather and check freight

1. Navigate to **Settlements** (`/settlements`).
2. Import or enter the week's freight records. Every record needs: contractor, date, linehaul amount, accessorial amount, mileage, delivery-document date.
3. Duplicates are rejected by the system — if you see a duplicate rejection, do not force the record in; find out why it exists.
4. Write down your control totals (total linehaul, total accessorials) before drafting. You will compare them after.

### Midweek: draft and validate

5. Create the settlement draft. Before you do, confirm: correct contractor, correct period, freight approved for settlement, every deduction has a documented reason.
6. **Integration check:** if freight or fuel data came through an integration, confirm there are no unresolved reconciliation differences. Fuel deductions must link to a signed affirmative election at the exact amount — the system checks this unconditionally; a difference means stop, not proceed.
7. Compare the draft against your control totals. Compare every deduction line to its documented basis. The system writes a source-to-statement reconciliation record; it must say `matched`.

### Late week: approve and post

8. A **different person** reviews and approves. They check: every line has a basis, no unresolved legal/disclosure state, negative settlements have explicit handling classification.
9. A **third person** posts. The system fails closed on missing legal entity, closed accounting period, unresolved purchase-payment events, or missing election continuity. These failures are protections — never look for a workaround.
10. File the evidence package: freight records, control totals, reconciliation record id, draft hash, approval timestamp, posting batch and journal ids. The full list is in the settlement runbook §6.

### Every week: operations review meeting

11. Attend the weekly review with the standing agenda (pilot plan §7.3): population, exceptions, reconciliation evidence, reserve balances, document status, security/backup status, disputes, corrective actions, and the explicit continue/pause/stop decision.

## 4. Money rules in plain language

### What contractors are charged and owed

The authoritative catalog of every fee, deduction, reserve, and credit type — with exact accounts and contractual citations — is `docs/fee-deduction-taxonomy.md`. Read it before touching any money operation. Operator-critical rules:

- **Accessorials pass through whole.** They are never reduced by the contractor percentage split.
- **Equipment payments pass through exactly.** Whole-week installments only; never prorate; if the money isn't there, the system fails closed and you escalate — you do not improvise.
- **Reserves are the contractor's money.** Maintenance and tire reserves are held for the contractor. Negative reserve balances are impossible-by-design — if you ever see one, it is a severity-1 incident.
- **Security escrow: currently not used.** The program's current documents say no security escrow is collected. If the system ever shows a nonzero security-escrow deduction, that is a control exception — stop and escalate; do not process it.
- **Forfeiture lines are information, not money.** In a final settlement you may see a purchase-credit forfeiture line. It never reduces cash, escrow, or reserve refunds. Whether forfeiture can ever be enforced is an open counsel question (CDM-001) — the top legal risk in the program. Operators never act on forfeiture lines beyond verifying they reconcile exactly.

## 5. Contractors in and out

### Onboarding (detail: `docs/runbooks/contractor-onboarding-offboarding.md`)

Navigation: **Contractors** (`/contractors`). The sequence is fixed: application review → compliance records (insurance, registration, operating authority, financial disclosure, safety) → agreement selection → equipment assignment → contract preparation → final two-person review → activation. Rules you must not bend:

- Never activate with an incomplete required task. "Mostly done" is not done.
- Optional services require affirmative election by the contractor — never preselected, never signed up by staff "to save time."
- Every document version and hash must match exactly what the system shows. A mismatch means stop.

### Offboarding

Termination, completion, and title transfer follow strict evidence rules. Reserve refunds have deadlines. Repossession, default, and forfeiture enforcement are counsel-gated — operators execute only the documented workflow steps and never improvise enforcement.

## 6. Disputes (detail: `docs/runbooks/dispute-handling.md`)

Navigation: **Disputes** (`/disputes`). Plain rules:

- Log every dispute, even informal ones. Verbal complaints count.
- Never change a posted settlement because of a dispute — the correction workflow handles errors.
- Free-text dispute narratives may contain sensitive personal information. Access is restricted; dispatchers do not see confidential dispute detail. Do not copy dispute text into emails or chat.
- Escalate immediately to counsel when a dispute involves legality, repossession, classification, safety retaliation, or protected conduct.

## 7. Documents and signatures — what you may never do

All 49 legal documents in the program catalog are currently **execution-blocked pending licensed counsel review**. This means:

- You may prepare, review, and verify documents in the synthetic environment.
- You may never treat any document as legally executable.
- You may never represent to a contractor that a document is final, approved, or enforceable.
- Signature envelopes, once terminal (declined/cancelled/completed), never reopen.
- When counsel eventually approves amendments, unsigned in-flight documents are voided and regenerated — never silently replaced. The rules are in `docs/legal-amendment-governance-spec.md`.

## 8. Incidents — when something goes wrong (detail: `docs/runbooks/incident-response.md`)

Treat as incidents: suspected data exposure across organizations, synthetic data found in a real environment (or real data in a synthetic one), failed audit-chain verification, unreconciled money, credential compromise, integration behaving unexpectedly.

First moves: stop the affected operation, preserve evidence exactly as it is, notify the security operations owner and executive sponsor. **Never put passwords, tokens, or secrets in tickets, chat, or email — even during an emergency.** Credential revocation happens before password reset, always.

## 9. What is prohibited — the complete quick list

1. Editing or deleting posted financial records (reverse-and-correct instead).
2. One person preparing, approving, and posting the same settlement.
3. Processing any deduction without documented contractual basis.
4. Preselecting optional services or electing on a contractor's behalf.
5. Treating any legal document as executable while counsel review is open.
6. Acting on forfeiture lines as money.
7. Sharing accounts or passwords — including "just this once" to cover an absence.
8. Copying contractor personal data, dispute narratives, or financial details into chat/email/tickets.
9. Creating real-looking data in synthetic environments or moving synthetic data anywhere it could be mistaken for real.
10. Bypassing a failed validation, reconciliation diff, or gate — the failure is the control working.
11. Promising contractors outcomes, dates, or amounts beyond what the system evidence shows.
12. Contacting integration vendors or changing integration configuration outside the procurement/authorization process.

## 10. Escalation — contacts as roles, not names

| Situation | Escalate to |
|---|---|
| Settlement/reconciliation exception | settlement-operations owner → executive sponsor |
| Security suspicion, any severity | security operations owner immediately; executive sponsor same day |
| Legal question or document issue | compliance operations owner → counsel matrix decision owner; never improvise legal interpretation |
| Contractor dispute escalation | dispute manager → executive sponsor; counsel where section 6 says |
| Integration failure | integration operations owner; stop-work if reconciliation diffs unresolved |
| Privacy/contractor data request | privacy-designated owner per `docs/contractor-data-privacy-spec.md` §4 |
| Anything not covered here | executive sponsor — when in doubt, escalate rather than improvise |

If a role is unstaffed, that is itself an escalation to the executive sponsor — operations depending on the unstaffed role pause.

## 11. Non-authorization restatement

This handbook organizes existing controls for operators. It grants no authority, creates no exceptions, and simplifies nothing away. Every procedure here remains subject to the execution blocks, counsel decisions, and phase gates in the source documents. If this handbook is ever found to contradict them, the handbook is wrong — report the contradiction as a defect.
