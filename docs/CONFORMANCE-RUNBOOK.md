# Conformance runbook — canon-compliance remediation probe inventory

Purpose: mechanical conformance review of the compliance-remediation implementation
(spec: lane-evidence/compliance/compliance-audit.md remediation items C-1/C-2/C-2A/H-0;
canon-compliance-remediation-spec-2026-12-21.md items R-1..R-8). Every acceptance probe
carries a stable identifier embedded in the test title (spec §6.1); suites are runnable
exactly as below. Written 2026-12-22; certified 132/132 green on that date.

## Execution environment

DB-backed suites require the isolated lane database `lease_purchase_os_pe_verify` (pure
migration chain of this tree). Env override procedure: see AGENTS.md "Lane verification
database" — copy the exact export block, then run suites with `npx vitest run <files>`.
Sequential execution only on this host class — parallel batches induce load-flakiness
(documented; not product flakiness).

## Probe inventory by spec item

### C-1 — consent-bound applicability derivation

| Probe ID | Suite | Binds |
|---|---|---|
| APPLY-1 | spec-probe-ids.test.ts (fast) + c1-applicability-probes.test.ts (DB fact-level) | accelerated-ownership applicability resolves canonical document set |
| APPLY-C1-WALK | spec-probe-ids.test.ts | walk-away separates ownership artifacts from lease set |
| APPLY-C1-ELECTED | c1-applicability-probes.test.ts | elected ancillary applicability derives from signed election rows |
| APPLY-C1-CONGRUENCE + RESERVE-ELECT-1 | c1-applicability-probes.test.ts | reserve elections congruent across applicability and disclosure |
| UI-C1-NO-DEFAULTS | spec-probe-ids.test.ts (static scan) | contractor-facing election controls ship with zero pre-selected state |

### C-2 — canonical economics

| Probe ID | Suite | Binds |
|---|---|---|
| FIN-1 | spec-probe-ids.test.ts | nonzero financing charge/rate/residual hard-fails validation |
| MARKUP-1 | spec-probe-ids.test.ts | acquisition economics bound to evidence requirements |
| MARKUP-2 | spec-probe-ids.test.ts | F-ACC exact render: basis $54,080.00, markup $13,520.00 = exactly 25%, cash price $67,600.00 |
| PURCH-C2-SCHEDULE (+negative, +evidence-negative) | lifecycle-transition.test.ts | purchase schedule machinery canonical |

### C-2A — unresolved-field remediation

| Probe ID | Suite | Binds |
|---|---|---|
| STARTUP-1 | spec-probe-ids.test.ts | startup deferral other than canonical two-week constant rejected |
| WALK-1 | spec-probe-ids.test.ts | walk-away rejects purchase representations; missing schedule identity/version/hash fails closed |
| PURCH-1 | spec-probe-ids.test.ts | after 104 canonical payments remaining obligation exactly zero, fullyPaid true |
| (generation zero-blocker pin) | contract-generation.test.ts | generated canonical packages carry zero counsel_or_business_decision_blocker entries; assertion is exact-zero |
| (positive-path probe) | signing-gate-c2a.test.ts | documents carrying only intentional future-event blanks pass the signing gate |
| c2a-unresolved-probes.test.ts | c2a-unresolved-probes.test.ts | unresolved-field classification and blocking semantics |

### H-0 — related-party/independence honesty

| Probe ID | Suite | Binds |
|---|---|---|
| REL-H0-MANAGEMENT-TEXT | h0-artifact-probes.test.ts | legacy enum/boolean/free-text without artifacts fails generation |
| REL-H0-EXACTLY-ONE | h0-artifact-probes.test.ts | election without matrix artifact fails generation |
| REL-H0-UNKNOWN-BLOCKS | h0-artifact-probes.test.ts | execution-blocking matrix keeps generation blocked |
| REL-H0-HASH-TAMPER | h0-artifact-probes.test.ts | one-byte matrix content change fails hash verification; artifacts update-immune |
| REL-H0-IN-HOUSE | spec-probe-ids.test.ts | in-house Equipment Group financing cannot be represented as independent |

### Insurance positive-election path (hardening beyond spec scope)

| Probe ID | Suite | Binds |
|---|---|---|
| INS-POS-VALIDATES / FAILCLOSED-1/2/3 / DISCLOSURE-REQUIRED / MARGIN-BOUND | insurance-positive-path.test.ts | validation fail-closed completeness per elected line |
| INS-POS-RENDERS / NEGATIVE-UNCHANGED / NEVER-FABRICATES | insurance-positive-path.test.ts | exact-fact rendering; honest negative; render-layer defense-in-depth |
| INS-POS-BASELINE-REPLACED / BASELINE-UNCHANGED-NEGATIVE | insurance-positive-path.test.ts | $250/week modeling amount treatment |
| INS-POS-TP007-POSITIVE / TP007-NEGATIVE | insurance-positive-path.test.ts | deduction line exact derived sum vs exact zero |

### R-1/R-2 — execution-reconciliation gate, decision review enforcement

Suite: execution-decision-gates.test.ts (probe titles prefixed R-1/R-2). Migration
0252 trigger machinery; synthetic-completion path records matched reconciliation before Migration 0254 aligns the real contractor controlled-function path (byte-verified replacement of 0224's function recording honest synthetic reconciliation pre-finalization) — without it the production embedded signing path deadlocks at the gate; pinned by contractor-signing-isolation 7/7.
state transitions.

### R-3 — posted-row privilege audit

Suite: posted-row-privilege-audit.test.ts (titles prefixed R-3). Exact pinned privilege
state via pg_catalog relacl; drift fails the audit. 2/2 green.

### R-4 — privileged-MFA step-up enforcement

| Probe ID | Binds |
|---|---|
| R4-DENIED | completion without step-up denied per action class |
| R4-FRESH | in-window step-up permits completion |
| R4-STALE | staleness beyond exact window denies — windows bound at ±1s (financial 600s, legal 300s, administrative 900s) |
| R4-EVIDENCE-SHAPE | records carry action-class/timestamp/MFA-method, append-only |
| R4-WIRED | completion points invoke oracle per class |
| R4-CEREMONY | ceremony verifies and consumes fresh TOTP before recording; never records on invalid codes |

Suite: privileged-step-up-mfa.test.ts. Migration 0253. Enforcement wired:
approveSettlementAction (financial), verifyManualExecutionAction (legal),
assign/revokeUserRoleAction (administrative); ceremony surfaces at /settlements,
/legal-workflows/[id], /administration.

### R-5 — named-auditor read-only regression

Suite: auditor-readonly-regression.test.ts. AUD-R5-WRITE-DENIED: every write/manage
permission scanned from lib/actions sources resolves false through runtime oracle
user_has_permission for a real independent_auditor fixture user; finance.profitability.read
resolves true; pin binds by exact role name through FK.

### R-6 — audit-chain verifier live execution

Suite: audit-chain-verification.test.ts. Injectable row-source refactoring: verifies
real chain green, tampered row-source detection (FORCE RLS makes live-row corruption
impossible by design — sensitivity proven at verification-input layer).

### R-7 — launch-gate registry ratchet

Suite: launch-gate-registry-ratchet.test.ts. RAT-REG-1/2/3: registry enumerates 7
consequential-action surfaces ratcheted bidirectionally against migration-scanned
launch_gate_approved wiring.

### R-8 — destructive-protection runbook

Suite: destructive-protection-runbook.test.ts. RUNBOOK-R8-EXISTS/HONEST/BREAKGLASS/
MANUAL-EVIDENCE: docs/DEPLOYMENT.md section exact about machine-enforced vs
procedure-enforced, credential custody, break-glass; direct psql/dropdb honestly
disclosed as NOT machine-blocked.

### Cross-surface seam coherence — feedback param wiring (post-spec hardening)

Suite: feedback-seam-coherence.test.ts — mechanical scan-pins for the defect class
where action redirects carry param keys the target surface never renders. Not spec-scope;
hardening added 2026-12-22 after the legal-workflows ceremony seam defect repair.

| Probe ID | Binds |
|---|---|
| FEEDBACK-SEAM-PERF-P1/P2/P3 | every /performance error redirect has a banner entry; banner renders with alert role; unknown codes never silent |
| FEEDBACK-SEAM-SUCCESS-SETTLEMENTS-PARAMS-RENDER | voided/reconciliationOpen redirects render confirmations |
| FEEDBACK-SEAM-SUCCESS-INTEGRATIONS-PARAMS-RENDER | processed/reviewed redirects render confirmations |
| FEEDBACK-SEAM-DASH-P1-BOTH-STATES-RENDER | dashboard notification=read/invalid both render |
| INSURER-CONSENT-P1-SIGNED-FIRST | insurer identity derives hash-bound signed payload first, catalog fallback |

### CLI entry point transpile health (post-spec hardening)

Suite: scripts-transpile-health.test.ts — transpile-only syntax verification of every
scripts/*.ts CLI entry point. Covers the exact blind spot of host typecheck
impossibility: CLI scripts are never imported by behavioral suites, so syntax rot is
invisible until runtime. P3 pins the R-6 audit-chain CLI regression (2026-12-22 defect:
unterminated string literal invisible to the green lib-level suite).

## Comprehensive verification — full corpus (required before any landing)

The curated batches below are for targeted verification of specific spec items. They are
NOT sufficient as landing evidence — proven 2026-12-22 when curation-by-memory missed four
tree-modified suites including contractor-signing-isolation, hiding the R-1 signing deadlock.
The required comprehensive invocation is the complete corpus, single-worker sequential
(parallel execution is load-flaky on constrained hosts):

```
npx vitest run tests/unit/ --maxWorkers=1
```

Sweep composition must be diff-derived, never curated: any landing review should compare
the executed suite inventory against `git status` modified files and require every modified
suite to appear in the executed set.

## Batch runbook (sequential)

```
npx vitest run tests/unit/spec-probe-ids.test.ts tests/unit/insurance-positive-path.test.ts tests/unit/feedback-seam-coherence.test.ts tests/unit/scripts-transpile-health.test.ts tests/unit/contract-generation.test.ts tests/unit/contract-rendering.test.ts tests/unit/c2a-unresolved-probes.test.ts tests/unit/signing-gate-c2a.test.ts
npx vitest run tests/unit/c1-applicability-probes.test.ts tests/unit/h0-artifact-probes.test.ts tests/unit/canonical-artifacts.test.ts tests/unit/privileged-step-up-mfa.test.ts tests/unit/legal-lifecycle-operations.test.ts tests/unit/signature-lifecycle.test.ts
npx vitest run tests/unit/execution-decision-gates.test.ts tests/unit/posted-row-privilege-audit.test.ts tests/unit/auditor-readonly-regression.test.ts tests/unit/audit-chain-verification.test.ts tests/unit/launch-gate-registry-ratchet.test.ts tests/unit/destructive-protection-runbook.test.ts
npx vitest run tests/unit/ancillary-settlement-cycle.test.ts tests/unit/purchase-credit-rr061.test.ts tests/unit/lifecycle-transition.test.ts tests/unit/settlement-reconciliation-approval.test.ts tests/unit/admin-users-cut-conformance.test.ts tests/unit/election-persistence.test.ts tests/unit/legal-fact-derivation.test.ts tests/unit/matrix-persistence.test.ts
```

## Known environmental constraints

- TypeScript typecheck (`tsc --noEmit`) is environmentally impossible on the lane host
  (34GB insufficient heap) — CI/Linux typecheck at push time is a hard landing requirement
  (CTO process note typecheck-blind-spot-process-note-2026-12-22).
- Parallel vitest batches on this host class induce load-flakiness; sequential passes
  consistently. Any conformance re-run must execute sequentially before attributing
  failures to product code.
