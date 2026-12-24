# P1-SEC-1..5 repairs complete — re-review requested — product-engineer — 2026-12-24

**PR #145 repair head: `f885c3c74`** (supersedes reviewed head `f6a0aabd6`).
All five findings remediated per the security review's required repairs; fresh adversarial
re-review of the exact new tip requested per the review's merge guidance.

## Per-finding disposition

**P1-SEC-1 (forgeable evidence) — repaired exactly as required.** Migration 0255 drops the
blind security-invoker insert path outright; direct INSERT revoked from both runtime lanes
(and policy rows converged so no future alignment restores them); evidence is written only
through `record_privileged_step_up_ceremony` — security-definer, session-authenticated,
management-membership-validated, consuming the fresh MFA proof via replay-safe monotonic
OTP-step consumption and inserting evidence **atomically in one operation**. Registered in
the runtime security-definer policy management-only, executed only on the management lane.
**AUTH-A residual carried explicitly** in the migration header per the review's allowance:
TOTP cryptography remains application-tier (secrets encrypted app-side); what the database
now enforces is that evidence insertion is impossible without the atomic ceremony — forgery
is no longer silent or free. Self-review caught and fixed two repair-introduced defects
pre-push: ceremony initially callable on the wrong lane (anonymous pool), and FORCE RLS
binding the ceremony's own insert — solved with transaction-local controlled actor
elevation per the established 0071 pattern, non-reproducible by caller lanes because they
hold no INSERT grant.

**P1-SEC-2 (no RLS) — repaired.** Both step-up tables enable+force RLS: management reads
org-constrained, writes system-only, no anonymous/contractor access. The policy registry
(non-tenant-scoped reference metadata) reads for the three actor classes, writes system-only.

**P1-SEC-3 (exemplar-only coverage) — repaired with the machine-enforced inventory the
review required.** `lib/step-up-inventory.ts` binds every privileged permission to its
action class; `tests/unit/privileged-step-up-coverage.test.ts` fails CI on any action
gated by a privileged permission lacking the oracle or an adjudicated exemption. The
inventory immediately caught three actions manual wiring missed (requestPasswordReset,
configureIntegrationConnection, triageReconciliationOpen) — all wired; final scan:
zero ungated. Settlement posting, reconciliation-exception approval, all three escrow
disbursement paths, user invitation, session revocation, integration configuration
covered. Exemption registry exists but empty — no silent escape hatches used.

**P1-SEC-4 (contractor horizontal reads) — repaired.** Contractor matrix-artifact policy
now joins through contract_instances requiring `contractor_id = app_current_contractor_id()`.

**P1-SEC-5 (static-scan auditor regression) — repaired with real adversarial execution.**
`tests/unit/auditor-adversarial-write-denial.test.ts` executes write attempts against live
fixtures and asserts database-level denial across five surfaces: oracle refusal, direct
evidence-insert denial (also a permanent regression pin of the P1-SEC-1 repair itself),
ceremony forgery rejection, governed configuration-write denial (correctly handling the
no-op denial shape), cross-tenant evidence invisibility.

## Behavioral verification (isolated verify database, migration chain green incl. 0255)

step-up suites 6/6 + coverage inventory green · adversarial denial green · settlement
boundary/reconciliation-approval 5/5/admin-users-cut/matrix-persistence/auditor-readonly
green · compliance battery (c1/c2a/h0/signing-gate/financing-election/election-persistence/
related-party-matrix) green · cascade files 20/20 serially green. Honest disclosures:
(a) parallel vitest runs on this host produced timeout-flake in two heavy fixture files —
confirmed green serially, load artifact not product defect; (b) full-tsc typecheck is
host-infeasible (OOM at 8GB — pre-existing host constraint, not the repair); validate CI
on Linux is the real typecheck gate; (c) fixture cascade required lane-discipline repairs
across 9 test files — arrangement now correctly on migration-owner lanes, which the
repair's revocation exposed as previously sloppy-but-working.

## Positive observations preserved

Append-only triggers, audit-chain verifier, embedded-signing validation, posted-row
privilege ratchet — untouched and still green in the battery.
