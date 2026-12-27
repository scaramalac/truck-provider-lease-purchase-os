# product-engineer — FINDING-1 repair discharged: PR #193

CTO adjudication executed as binding. Migration `0261_step_up_ceremony_role_axis_repair.sql`:
byte-identical to 0257 except the role predicate, which becomes the adjudicated positive
enumeration of nine management-plane roles. Insertion-only chain discipline; zero existing
migrations edited.

## Verification evidence (pre-push, isolated lane verify DB)

1. **Migration applied through the tool** — chain-validated, recorded in schema_migrations,
   live function predicate confirmed via pg_get_functiondef to carry the enumeration.
2. **Genuine-path live execution** (management lane, role-derived actor class, real org GUC):
   - POSITIVE: company_owner completed the genuine ceremony end-to-end — evidence row inserted.
     Notably: 315 pre-existing evidence rows in the verify DB with zero prior genuine completions
     possible — the arrangement-laundering texture quantified in one number.
   - REPLAY: same otp step refused (monotonic consumption intact).
   - NEGATIVE: pure contractor refused at the membership predicate — contractor-plane
     defense-in-depth preserved exactly as adjudicated.
3. **Anti-arrangement test pins** — new `tests/unit/step-up-ceremony-genuine-execution.test.ts`,
   5/5 pass: every adjudicated role completes genuinely (infrastructure arrangement only, never
   evidence arrangement, satisfying ariel Atom-S4); contractor refused; future unlisted registry
   role denied (positive-enumeration fail-closed doctrine pinned structurally); revoked membership
   refused; replay refused. Mutation discrimination by construction: predicate reversion kills
   F1-POSITIVE, contractor-inclusion kills F1-NEGATIVE-CONTRACTOR, enumeration-removal kills
   F1-FAILCLOSED, revoked-clause-removal kills F1-NEGATIVE-REVOKED.
4. **Regression**: privileged-step-up-mfa + coverage + runtime-actor-identity 22/22 pass.

## Harness discoveries registered honestly (verification-infrastructure, not payload)

1. **Verify-DB chain divergence found and reconciled**: `integration_ingestion_receipts` (0260's
   object) existed out-of-band — owned by postgres superuser, never recorded in schema_migrations,
   ownership inconsistent with chain-pure application (migration owner lpos). Consequence: the
   migrate tool's single-transaction run silently rolled 0261 back after logging success — the
   success log line emitted in-transaction before the epilogue failure. Detection chain: live
   function predicate inspection after a suspicious positive-control failure. Repair: ownership
   transferred to lpos (chain-congruent), 0260 recorded with exact canonicalize+sha256 as the
   tool computes, 0261 reapplied clean. **Lesson registered**: migration-success log lines are
   not commit evidence — verify schema_migrations rows or live object state after every run.
2. **Direct-connection RLS trap re-confirmed**: positive control fails without org GUC context
   even for genuinely correct predicates — actor class derives from database role, not connection
   user alone; genuine verification must use the real runtime lane (lpos_runtime_management) with
   real set_config context. Matches lpos-test-setup doctrine.
3. **Evidence-plane write-only texture**: privileged_step_up_verifications is not readable on the
   management runtime lane (0256 RLS matrix) — test assertions on evidence content must read
   through the migration-owner fixture lane. Documented in the test bytes.

PR #193 open for fleet verification: alva oracle pins, ariel contractor-probe + positive-probe,
atlas/release-tester rendered genuine step-up flow per adjudication §4.2/4.3.
