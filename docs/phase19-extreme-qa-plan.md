# Phase 19 Extreme QA and Cybersecurity Audit Plan

Status: ATLAS specification/docs draft
Date: 2026-12-16
Purpose: define the adversarial quality-assurance and security-audit program that must exist before the platform may be considered for any real-contractor data, and the explicit criteria that must be true before such data enters the system.
Boundary: **this plan authorizes nothing.** It is a planning document. No penetration test, chaos drill, or audit activity described here may run against any system holding real personal data or real funds. Nothing in this document is production authorization, legal approval, security certification, or management go/no-go. All drills operate on synthetic data in isolated environments until the section-7 entry criteria are independently verified.

## 1. Relationship to existing practice

The program already has a functioning adversarial-verification loop, proven by the Gate-C scanner cycle of 2026-12-15: red-team findings (`lane-evidence/viktor/gate-c-scanner-evasion-redteam-4194e0b.md`) → independent reproduction → remediation (`80dc58c`) → three independent verification passes → full heavy CI green. Phase 19 does not replace that loop; it industrializes and extends it.

Current practice gaps this plan closes:

1. Red-team activity is episodic and scanner-focused. There is no standing taxonomy covering application logic, tenant isolation, financial invariants, or operational process.
2. No penetration-test scope exists at all.
3. No failure-injection or chaos practice exists for settlement pipelines.
4. Audit-chain verification (`scripts/verify-audit-chain.ts`) runs in CI but is never subjected to deliberate tampering drills that prove it detects tampering.
5. Independent assurance is register-based and historical (see `docs/INDEPENDENT_ASSURANCE_REGISTER.md`) rather than cadence-based and forward-looking.

## 2. Adversarial test taxonomy

Beyond current red-team practice, the following classes must be enumerated, assigned, and executed on the cadence in section 6. Each class requires positive controls (a probe that must be detected) and negative controls (a benign case that must not false-positive), following the doctrine proven in the Gate-C remediation.

### 2.1 Static-control evasion (existing class, extended)

- Scanner/evasion probes of the Gate-C genus: call-shape invisibility, mutable-binding stale resolution, SQL identifier-shape evasion, encoding/obfuscation equivalence classes (per `docs/scrub-inventory-scanner-spec.md` section on normalization).
- CI-gate classification evasion: attempts to smuggle non-documentation changes through paths the `ci-heavy-gate.py` docs classifier treats as documentation; machine-read carve-out boundary probes; baseline-anchoring manipulation (forced-push ambiguity, cross-branch green confusion).
- Evidence-tree contamination: lane artifacts or hand-edited files appearing in release evidence; hash-binding circumvention.

### 2.2 Tenant-isolation adversarial testing (multi-tenant financial platform — highest priority)

- Cross-organization reads: authenticated user of org A attempts to read org B contractors, settlements, documents, audit events, reserves, and legal workflows through every list/detail/search/export surface.
- Cross-organization writes: IDOR-style direct object reference substitution in server actions; organization-id parameter tampering in webhook routes (`app/api/webhooks/signature/[provider]/[organizationId]/`); contract-instance and contractor UUID substitution across tenants.
- RLS bypass probing: forced-RLS posture (`0230_auth_control_plane_forced_rls.sql`) tested against role hierarchy, definer-functions (`0231`), row leakage through aggregates/counts, error-message oracle leakage, and timing side channels.
- Contractor-portal isolation: contractor users must never see other contractors' data within the same org, nor any management-only projection.

### 2.3 Financial-invariant adversarial testing

- Negative-settlement abuse: crafting inputs that force negative settlements to test `negative_handling` classification enforcement and fail-closed behavior.
- Rounding/integer-cents attacks: fractional-cent injection, rounding-direction manipulation across percentage calculations, accessorial pass-through reduction attempts.
- Double-posting and replay: idempotency-key reuse across settlement posting, purchase payments, and integration operations; replay of reversed settlements; journal-entry duplication under retry.
- Escrow/reserve manipulation: contributions without basis, refund-deadline evasion, interest-calculation boundary abuse, contractor-owned reserve diversion.
- Purchase-credit forfeiture abuse: attempts to make informational forfeiture lines reduce cash settlement, escrow, or reserve refunds (canon violation — see `docs/runbooks/settlement-operations.md` section 4).
- Fuel/ancillary linkage evasion: duplicate projections, wrong-grain linkage, unsigned elections, amount mismatch — the exact classes the unconditional reconciliation must diff (never auto-apply).

### 2.4 Authentication and session adversarial testing

- MFA bypass: enrollment-state confusion, challenge-token replay, MFA secret readback paths (the Gate-C absolute ciphertext ban), session fixation after credential reset.
- Session revocation lag: revocation propagation timing, stale-token use after role change or offboarding.
- Privilege-escalation through permission resolvers: definer-function abuse, role-assignment audit gaps, break-glass lane misuse (per `docs/phase13-production-infrastructure-spec.md` credential trust lanes).

### 2.5 Legal-workflow and document adversarial testing

- Execution-gate bypass: attempts to generate, sign, or activate execution-blocked documents (all 49 catalog documents — see `docs/phase11-execution-gate-uat-scripts.md`); synthetic-gate flag manipulation (`app.enforce_synthetic_legal_gates`); transaction-local flag persistence attempts.
- Envelope-state confusion: terminal-envelope replay, recipient substitution, hash mismatch injection, document-version substitution after signing.
- Consent-evidence forgery: quarantined-evidence laundering, withdrawal-state ignoring (Gino advisory B-1: signed envelope atop withdrawn consent).

### 2.6 Input-structure and injection adversarial testing

- CSV/import adversarial content: the TMS edge-case suite classes (width/quote violations, multi-error surfacing, adversarial cell content) extended with formula-injection payloads for any spreadsheet-export path.
- SQL injection through every parameterized surface, proving parameterization holds; second-order injection through stored data rendered into later queries.
- XSS in contractor-facing and management-facing surfaces, particularly dispute text, document names, and contractor-supplied fields.
- Prototype-pollution and deserialization attacks on JSON payload columns (integration linkage projections, audit metadata).

### 2.7 Operational-process adversarial testing

- Separation-of-duties collapse: single-operator prepare/approve/post attempts; shared-password detection; approval-self-service.
- Social-engineering pathway documentation review: verify runbooks do not create out-of-band bypasses (e.g., incident-response steps that leak credentials into tickets).
- Insider-threat simulation: what a malicious operator with legitimate `settlement.post` permission can do, and what detective controls (audit chain, reconciliation diffs, anomaly alerts) catch it within one settlement cycle.

## 3. Penetration-test scope

Multi-tenant financial platform penetration testing must be scoped in writing before any engagement. Minimum scope definition:

### 3.1 In scope

- All authenticated application surfaces (`app/(authenticated)/**`), contractor portal surfaces, and unauthenticated auth endpoints.
- Webhook ingress routes, including signature-provider webhook HMAC validation and organization-id binding.
- Server-action layer authorization (`lib/actions/`) with emphasis on permission checks enforced at the action boundary rather than the UI.
- Database access layer: role separation (`lpos_runtime_anonymous/management/contractor/system`, migration role), RLS enforcement, definer-function inventory.
- Public export surface: allowlist integrity, boundary-language presence, absence of secrets-shaped content (per `docs/scrub-inventory-scanner-spec.md` export gates).
- Integration adapter boundary: mock adapters must fail closed for non-synthetic activation; webhook secret handling; idempotency store abuse.

### 3.2 Out of scope until separately authorized

- Any infrastructure not yet built (Phase-13 production topology is a specification, not a deployed target).
- Any system containing real personal data or real financial instruments — penetration testing on such systems is a separate engagement requiring counsel, insurance, and vendor-coordination review.
- Denial-of-service testing against shared infrastructure.

### 3.3 Rules of engagement requirements

- Written authorization, scope, and time-boxing; synthetic-data-only environments; evidence handling that never places exploit artifacts in the repository or lane evidence (exploit proofs are described, not committed); severity classification and remediation SLA definitions; retest requirements after remediation.

### 3.4 Minimum finding classes that must be testable

Broken object-level authorization (IDOR), broken function-level authorization, tenant isolation failure, authentication/MFA bypass, session-management defects, injection classes, security misconfiguration of the deployment topology, cryptographic misuse in webhook verification and audit-chain hashing, financial-logic abuse (section 2.3 classes), and audit-evidence tampering (section 5 classes).

## 4. Chaos and failure-injection scenarios for settlement pipelines

Each scenario specifies the fault injected, the required system behavior, and the failure criterion. All run in isolated synthetic environments.

| ID | Fault injected | Required behavior | Failure criterion |
|---|---|---|---|
| CH-01 | Database connection loss mid-settlement-posting | Transaction rolls back completely; no partial journal entries; idempotent retry succeeds cleanly | Any partial posting, orphan journal line, or duplicate posting on retry |
| CH-02 | Database connection loss between settlement approval and posting | State remains `approved`; posting can resume; no duplicate journal | State corruption, lost approval evidence, double-post |
| CH-03 | Crash after freight import batch partially committed | Partial import is detectable; re-import is idempotent with deterministic batch references; no lost or duplicated rows | Silent row loss, duplication, or batch-reference drift |
| CH-04 | Integration provider timeout during pull/reconcile | Retry executor backoff applies; reconciliation diffs surface; nothing auto-applies | Mutation during degraded state, infinite retry, silent data acceptance |
| CH-05 | Clock skew / backdated transaction injection | Audit-chain ordering anomaly is detectable; settlement period boundaries fail closed | Acceptance of out-of-order financial facts without exception evidence |
| CH-06 | Concurrent settlement drafts for same contractor/period | Exactly one can reach approved/posted; conflict surfaces explicitly | Both post; silent overwrite |
| CH-07 | Reversal of an already-corrected settlement | Fail closed with explicit error; lineage preserved | Double reversal, negative reserve balances without evidence |
| CH-08 | Backup restore mid-cycle (drill) | Restore verification (database → documents → coherence ordering per `docs/BACKUP_RESTORE.md`) completes before any new writes; RPO/RTO measured | Writes accepted against unverified restore; coherence check skipped |
| CH-09 | Webhook flood / replay storm on signature ingress | HMAC validation rejects forgeries; replays are idempotent; no envelope-state confusion | State regression, duplicate execution evidence, acceptance of forged events |
| CH-10 | Migration applied out of order in a drill environment | Migration governance refuses or flags the hazard; runtime refuses to start against an inconsistent manifest | Silent acceptance of inconsistent schema lineage |
| CH-11 | Disk-full during evidence/artifact write | Failure is loud, evidence gap is detectable, no half-written artifact is trusted | Silent truncation treated as valid evidence |
| CH-12 | Async/queue worker death (if present in topology) | Work is re-queued or visibly stalled; alerting fires within the observability minimums | Silent work loss |

## 5. Audit-chain tamper-evidence verification drills

`scripts/verify-audit-chain.ts` recomputes the canonical chain (`previous_chain_hash` + field concatenation + `chain_hash` + `chain_sequence`) and passes in CI — but passing on untampered data does not prove it detects tampering. Required drills, run on isolated synthetic copies:

| Drill | Tamper applied | Required detection |
|---|---|---|
| AT-01 | Modify a single historical audit row's field value (e.g., change an amount-bearing metadata field) | Chain verification fails at that row's `chain_hash` recomputation |
| AT-02 | Delete a middle row entirely | Sequence discontinuity or successor `previous_chain_hash` mismatch detected |
| AT-03 | Recompute and rewrite the entire forward chain after tampering (sophisticated adversary with write access) | External anchor comparison fails — requires the external anchoring control in section 5.1 |
| AT-04 | Insert a fabricated row with plausible hashes | Genesis/sequence continuity violation detected |
| AT-05 | Tamper with `before_hash`/`after_hash` of a financial mutation event | Recomputation mismatch detected |
| AT-06 | Truncate the chain tail (delete most recent events) | Row-count/sequence watermark comparison against independently recorded operational metrics detects absence |

### 5.1 External anchoring requirement (design gap — must exist before AT-03 can pass)

AT-03 cannot be detected by in-database verification alone: an adversary with write access can recompute the chain. Before any real-data operation, the audit chain requires an external anchor: periodic (at least per settlement cycle, ideally daily) export of the tip `chain_hash`, `chain_sequence`, row count, and timestamp to a write-once store outside the database's threat boundary (append-only object storage with versioning and legal hold, per `docs/phase13-production-infrastructure-spec.md`). Verification must compare the recomputed chain tip against the anchored tip. The anchor-export process itself must be audit-logged and its absence must alert.

### 5.2 Drill cadence and evidence

AT-01 through AT-06 run at least once per release candidate and once per quarter thereafter. Each drill produces evidence: tamper description, detection artifact, detection latency, and the identity of the verifying tool version. Undetected tamper in any drill is a release-blocking severity-1 finding.

## 6. Independent-assurance cadence

The assurance model moves from register-of-historical-reviews (`docs/INDEPENDENT_ASSURANCE_REGISTER.md`) to a standing cadence:

| Cadence | Reviewer | Scope | Output |
|---|---|---|---|
| Every release candidate | Independent reviewer not involved in the change | Full Phase-12 RC validation plan execution review; artifact pinning; forcing-mechanism verification (section 2.1 of the RC plan) | Signed verdict with exact-commit binding |
| Weekly during active development | Security reviewer | New code-bearing commits since last review; scanner regression output; integration contract diffs | Lane evidence note |
| Per settlement-cycle rehearsal | Operations-independent reviewer | Settlement evidence package completeness against `docs/runbooks/settlement-operations.md` section 6 | Cycle review memo |
| Monthly | External or arm's-length reviewer | Access review (who has what permission, whether separation-of-duties holds in practice), audit-chain anchor verification, backup-restore drill results | Monthly assurance memo |
| Quarterly | Independent security party | Adversarial taxonomy execution (section 2 rotation — not every class every quarter, but full coverage annually), audit-chain tamper drills, chaos drill results | Quarterly security assurance report |
| Before any phase transition (pilot wave expansion, production consideration) | Counsel + accounting + security jointly | Phase-gate-specific evidence per the relevant specification | Written gate disposition |
| Annually or before production (whichever first) | External penetration tester | Section-3 scope | Penetration-test report with remediation tracking |

Independence requirements: no reviewer may certify work they authored; lane evidence must identify reviewer identity and independence basis; conflicts of interest are disclosed in the review artifact itself.

## 7. Entry criteria — what must be true before any real contractor data enters the system

Every criterion must be independently verified with exact-commit evidence. The absence of any one is an absolute bar.

### 7.1 Legal and professional gates

1. All RR-026 counsel decision-matrix items (`docs/counsel-decision-matrix-rr026.md`) dispositioned in writing by licensed counsel, including CDM-001 (FMCSA equity capture), worker-classification fact verification, conditional-sale/recharacterization, licensing, state-variance, and dispute-mechanics fairness.
2. Legal execution blockers lifted per-document by counsel approval recorded in the legal package validation chain — not by administrative override.
3. Accounting treatment of reserves, escrow, purchase credits, and forfeiture signed off by a qualified accountant.
4. Insurance coverage verified in force for the operational model.

### 7.2 Security gates

5. External penetration test (section 3 scope) completed with zero unremediated critical/high findings.
6. Tenant-isolation adversarial suite (2.2) executed with zero confirmed cross-tenant leakage.
7. Audit-chain external anchoring (5.1) implemented and drill-verified, including AT-03 sophisticated-tamper detection.
8. Authentication/MFA adversarial suite (2.4) clean; session revocation verified end-to-end.
9. Scrub-inventory scanner (`docs/scrub-inventory-scanner-spec.md`) implemented with positive controls passing; no confidential-content exposure in any export surface.

### 7.3 Financial-integrity gates

10. Financial-invariant adversarial suite (2.3) executed clean, including forfeiture-line non-cash enforcement and double-posting resistance.
11. Machine/canon divergences closed — including the settlement calculator security-escrow divergence: new `escrow_contribution` inputs and line typing are machine-rejected, with pre-migration rows retained only as immutable legacy evidence.
12. Golden financial vectors pass on the exact release commit in CI.
13. Reconciliation controls (settlement source-to-statement, fuel linkage, integration control totals) proven read-only and fail-closed under adversarial input.

### 7.4 Operational gates

14. Phase-13 infrastructure validated in staging form: backup/restore drill measured against RTO/RPO targets, secrets trust lanes separated, environment promotion gates functional.
15. Runbooks (`docs/runbooks/`) rehearsed end-to-end by the actual operating staff, with separation-of-duties staffed by distinct people.
16. Chaos scenarios CH-01 through CH-12 executed with required behavior observed.
17. Incident-response drill completed, including the real-data-in-synthetic escalation path.
18. Rollback triggers and procedures from `docs/phase16-pilot-operations-plan.md` rehearsed.

### 7.5 Governance gates

19. `RC_COMPLETE` verdict on the exact final commit per `docs/phase12-rc-validation-plan.md`, with the heavy-validation forcing mechanism recorded.
20. Data-privacy posture dispositioned (retention, access rights, breach-notification framework, audit-chain interaction — the subject of the contractor data privacy specification).
21. Written management go/no-go with named accountable individuals, recorded as a business decision distinct from all validation evidence.
22. No synthetic residue: production environment provably empty of synthetic fixtures, seed data, and test organizations before first real contractor record creation.

### 7.6 Verification-of-verification

The entry-criteria checklist itself must be independently verified: a reviewer who did not execute the gates confirms each evidence artifact exists, is exact-commit bound, and is not self-certified. Self-certified entry evidence is invalid.

## 8. Non-authorization restatement

This document plans adversarial and assurance activity. It does not authorize penetration testing against production systems, does not authorize real-data entry, does not certify the current system as secure, and does not constitute legal, accounting, insurance, or management approval. Even complete execution of every element of this plan produces only one input into the section-7.5 governance decision; it never substitutes for that decision.
