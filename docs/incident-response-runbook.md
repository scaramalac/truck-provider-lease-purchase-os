# Incident Response and Stop-Work Operational Runbook

Status: ATLAS specification/docs draft — consolidated incident/stop-work doctrine
Date: 2026-12-16
Boundary: **synthetic-only operations.** This runbook authorizes no production operation and no incident activity against real data. The system's incident surface today is synthetic; production use requires the security-approved incident-response owner and monitoring evidence under acceptance item `ACC-SEC-001` (per `docs/runbooks/incident-response.md`, which remains the detailed security-incident source). Nothing here overrides counsel decisions, launch gates, or halt authorizations in the source documents.

## 1. Relationship to existing documents

This runbook consolidates doctrine scattered across sources into one operational reference. It does not duplicate their detail:

| Source | What it contributes |
|---|---|
| `docs/runbooks/incident-response.md` | detailed security-incident handling: credential doctrine, escalation classes, ACC-SEC-001 gate |
| `docs/runbooks/settlement-operations.md` | stop-work exception list for the settlement cycle (§5) |
| `docs/contractor-data-privacy-spec.md` | audit-chain destruction/quarantine interaction, breach-notification framework (§6) |
| `docs/phase13-production-infrastructure-spec.md` | credential trust lanes, monitoring/alerting minimums, infrastructure failure modes |
| `docs/phase16-pilot-operations-plan.md` | rollback triggers, halt/resume doctrine, evidence preservation for first live settlements (§9) |
| `docs/phase17-launch-spec.md` | halt conditions, independent halt authority, joint restart requirements (§5) |
| `docs/phase19-extreme-qa-plan.md` | chaos scenarios as incident-prevention validation |

Where this runbook and a source disagree, the source wins and the disagreement is reported as a documentation defect.

## 2. Incident severity taxonomy

| Severity | Definition | Examples | Response posture |
|---|---|---|---|
| SEV-1 critical | active or suspected compromise of money, credentials, tenant isolation, audit-chain integrity, or legal evidence; any real-data/synthetic boundary violation in either direction | cross-tenant data exposure; audit-chain verification failure; nonzero security-escrow deduction appearing in operation; synthetic residue found in a production-designated database; credential compromise | immediate stop-work on affected scope; preservation-first protocol before any remediation; executive sponsor + security owner engaged within 1 hour; counsel engaged where legal evidence or breach obligation possible |
| SEV-2 high | control failure without confirmed compromise; fail-closed mechanisms firing in production-like patterns; reconciliation differences that resist one full cycle of disposition | settlement reconciliation exception unresolved after one cycle; fuel-linkage reconciliation diff recurring; posting fail-closure on legitimate operation | affected operation stops; unaffected operations continue with heightened review; resolution owner assigned same business day |
| SEV-3 medium | single-instance control exception with clear cause and contained scope; validation failures in synthetic environments | duplicate freight import blocked; single integration malformed-row diff with identified cause | correct through normal workflow; document in weekly review; no stop-work beyond the immediate transaction |
| SEV-4 low / informational | near-miss, improvement opportunity, drill findings | chaos-drill deviation, documentation ambiguity | corrective action register entry; no operational interruption |

Severity assignment is conservative: when unsure between two severities, assign the higher. Downgrading requires the security operations owner in writing. Severity is never downgraded to avoid stop-work inconvenience — that inversion is itself a governance failure reportable as SEV-2.

## 3. Stop-work authority matrix

Stop-work means: the affected operation halts immediately, in-progress work is left in a safe state without further mutation, and evidence preservation begins. It does not require permission — authority is pre-delegated.

| Scope | Who may order stop-work | Who may order resume |
|---|---|---|
| any single transaction/record | any operator who observes a control exception | the operation owner for that domain after cause is documented |
| settlement cycle (weekly) | settlement-operations owner, reconciliation owner, security operations owner — any one independently | joint: settlement-operations owner + executive sponsor, with root cause recorded |
| integration feed | integration operations owner, settlement-operations owner | integration operations owner after reconciliation diffs dispositioned |
| contractor onboarding pipeline | compliance operations owner, document operations owner | compliance operations owner + executive sponsor |
| wave/program level (pilot or launch) | security operations owner, settlement-operations owner, executive sponsor — any one independently, per `docs/phase17-launch-spec.md` §5 halt doctrine | joint written resumption by all three roles with root-cause analysis and corrective action |
| platform-wide | executive sponsor or security operations owner | executive sponsor with written resumption criteria; counsel notification where legal evidence is implicated |

Rules: stop-work is never punished, even when the trigger turns out benign — a false-positive stop is a successful control drill. Resume never happens silently: every stop-work event produces a written record (trigger, scope, timestamp, actor, evidence references, resolution). The matrix is asymmetric by design — many can stop, few can resume, resumption requires more evidence than stopping.

## 4. Evidence-preservation-first protocol — the WINDOWS doctrine

**Before any remediation, before any cleanup, before any fix attempt — preserve.** Remediation that destroys evidence converts a diagnosable incident into an undiagnosable one and may itself constitute spoliation where litigation or regulatory review is foreseeable. The operational mnemonic is WINDOWS (this runbook is the canonical definition of the doctrine for this program):

| Letter | Step | Operational meaning |
|---|---|---|
| **W** | Write down what was observed | contemporaneous notes: exact time, screen/state, actor, what looked wrong, what actions were already taken. Written before memory fades and before system state changes |
| **I** | Isolate without altering | stop use of the affected scope; do not log into, restart, re-run, or "check" the affected system further — interaction destroys evidence and may worsen compromise |
| **N** | Note custody opening | open the custody record: who captured what, when, from which source system, using which method. Every subsequent access appends to the custody record (per `docs/phase16-pilot-operations-plan.md` §9 chain-of-custody doctrine) |
| **D** | Duplicate/image before remediation | capture database state, exports, logs, configuration, and artifacts exactly as found; hash the captures. Remediation begins only after capture completes |
| **O** | Order of volatility | capture most-volatile evidence first: live sessions and process state, then database rows/audit-chain state, then application logs, then files and backups. Volatile-first ordering because what disappears first must be captured first |
| **W** | Witnesses and access inventory | record who observed the incident, who had access to the affected scope, and what access changes occurred recently |
| **S** | Secure storage | preservation copies go to write-once or access-restricted storage with hash pinning; preservation copies are never worked on — analysis uses copies of copies |

The doctrine is preservation-first, not preservation-only: after custody artifacts exist, remediation proceeds with urgency appropriate to severity. But "fix first, document later" is prohibited in all circumstances — the order is not a preference.

## 5. Incident-type playbooks

### 5.1 Suspected cross-tenant or boundary data exposure (SEV-1)

1. WINDOWS protocol immediately; isolate the affected access path.
2. Scope assessment: which organizations/contractors' data, which access path, what duration.
3. Audit-chain state captured and anchored before any further writes to affected scopes where feasible.
4. Privacy assessment per `docs/contractor-data-privacy-spec.md` §6 — breach-notification framework engages counsel immediately; notification decisions belong to executive sponsor + counsel, never the responder.
5. No statements to affected parties until counsel direction.

### 5.2 Financial control failure (SEV-1/SEV-2)

1. Stop the affected financial operation per the matrix; unreconciled money does not move further.
2. Preserve the exact ledger/settlement/reserve state — financial facts are never edited even during incident response; corrections follow reversal-not-delete after the incident is understood.
3. Reconciliation reconstruction: source-to-statement, integration control totals, journal linkage.
4. Root cause before resume; systemic causes produce corrective actions, not just fixes.

### 5.3 Audit-chain verification failure or anchor discontinuity (SEV-1)

1. Treat as potential tampering until proven otherwise — the failure modes include innocent replication gaps, but the default assumption is hostile.
2. Preserve the chain state exactly as found plus the external anchor evidence (per `docs/phase19-extreme-qa-plan.md` §5.1).
3. Verify against anchored tips; isolate the first divergence point; do not repair or recompute anything in place.
4. Resume of write activity requires understanding why verification failed — operating on an unverifiable chain destroys the integrity guarantee the whole financial system depends on.

### 5.4 Credential compromise (SEV-1)

Per `docs/runbooks/incident-response.md` doctrine, restated as non-negotiable: revoke before reset; no secrets in tickets/chat/email under any circumstances including emergency coordination; real-data-in-synthetic is a production-security event.

### 5.5 Integration misbehavior (SEV-2/SEV-3)

1. Stop-work on the affected feed if reconciliation diffs are unresolved.
2. Preserve provider payloads, projection inputs, and reconciliation outputs exactly as received — integration evidence includes what the vendor sent, not just what the system stored.
3. Never manually mutate integration-sourced rows to "fix" a diff — the diff is the evidence.

### 5.6 Synthetic/production boundary violation (SEV-1 always)

Direction does not matter — both directions are SEV-1 per `docs/synthetic-data-governance-spec.md` §3.3. Follow that specification's contamination incident handling; production halts onboarding until dispositioned per `docs/phase16-pilot-operations-plan.md`.

## 6. Escalation contacts — roles, never persons

| Role | Incident ownership |
|---|---|
| security operations owner | all SEV-1; security-class incidents at any severity; severity downgrade authority |
| executive sponsor | all SEV-1; resume decisions at wave/platform scope; external communication authority with counsel |
| settlement-operations owner | financial control failures; settlement-scope stop/resume |
| compliance operations owner | legal-document, regulatory, and contractor-classification incidents |
| privacy-designated owner | personal-data incidents; breach-notification process operation under counsel |
| infrastructure owner | deployment, backup, monitoring, and availability incidents per `docs/phase13-production-infrastructure-spec.md` |
| incident commander (designated per incident) | coordination for any SEV-1/SEV-2 — assigned at declaration, never assumed |
| counsel (external) | breach obligations, legal-evidence spoliation risk, regulatory contact — engaged through executive sponsor |

Unstaffed-role rule: if a required role is unstaffed at declaration time, the executive sponsor is notified immediately and the incident posture escalates one severity level for response-ownership purposes until staffed.

## 7. Post-incident requirements

Every SEV-1/SEV-2 produces: a written timeline built from custody artifacts (not memory); root-cause analysis distinguishing immediate cause, contributing causes, and control gaps; corrective actions in the governance register with owners and dates; a lessons-fed-back review confirming whether runbooks/specs need amendment (documentation defects found during incidents are fixed in the same cycle); and drill-verification where the incident revealed a detection gap — the phase-19 adversarial taxonomy absorbs recurring incident classes into standing drills.

## 8. Synthetic-only boundary restatement

Current operations are synthetic. Incidents in synthetic environments are drills and control validations — valuable, but never represented as production incidents or production incident-response capability. This runbook's production readiness is conditional on the same gates as everything else: staffed roles, monitoring evidence, counsel dispositions, and management authorization. Nothing in this runbook activates any of them.
