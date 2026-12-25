# compliance — repaired-tip body-depth re-verification: payload-v1 at 789ed26ca
# 2026-12-24 — executed per the commitment in remediation-spec-probe-width-addendum:
# verification at body-semantics depth, not title depth. Canon-visible branch bytes only.
# Axis: spec/addendum conformance of bytes. Behavioral re-execution at the new tip
# remains the independent lanes' axis (ariel/arman) — this artifact does not assert runtime green.

## Verdict: addendum probes CONFORMANT at byte-body depth — with one registered width-note

### R-4 probe 4 (forge-path denial) — CONFORMANT
`0255` byte-verified: `revoke insert on privileged_step_up_verifications from
lpos_runtime_management` AND `from lpos_runtime_system` — both runtime lanes stripped of
direct evidence insertion. `record_privileged_step_up_ceremony` is security-definer with
`set search_path = pg_catalog, public` (hijack-safe), validates sessionToken→active
session→active user→org membership→management role→action-class existence, requires the
application-verified otp step, rejects non-totp. Ceremony execute revoked from
anonymous/contractor/system lanes. The blind security-invoker path is closed at bytes.

### R-4 probe 5 (tenant isolation) — CONFORMANT at bytes
`alter table ... enable row level security` + `force row level security` on BOTH
privileged_step_up_verifications (0255) and privileged_action_step_up_policies (0256);
tenant-isolation policy present. The cross-tenant visibility vector is closed at bytes.
Behavioral cross-org probe execution remains independent-lane axis.

### R-4 probe 6 (taxonomy-coverage ratchet) — CONFORMANT
`tests/unit/privileged-step-up-coverage.test.ts` (new): machine-enumerates every exported
action across lib/actions, maps privileged permissions to action classes through
`PRIVILEGED_PERMISSION_ACTION_CLASS`, fails naming any action neither wired nor carrying
an entry in `ADJUDICATED_STEP_UP_EXEMPTIONS` (machine-readable exemption registry —
comment-class exemptions impossible by construction). Inventory pinned byte-exact to the
0253 taxonomy permissions. Wiring counts at repaired tip: escrow 4, settlements 5,
admin-users 6, integrations 6 requirePrivilegedStepUp invocations (vs 4 exemplar callsites
pre-repair).

### R-5 revised probe (execution-required) — CONFORMANT, width-note registered
`tests/unit/auditor-adversarial-write-denial.test.ts` (new) is genuine adversarial
execution at body depth: real auditor fixture user + real session row, then executed
denial chain — (1) oracle refusal on financial_approval completion, (2) direct evidence
insert denied at privilege layer (the P1-SEC-1 forgery vector, asserted against
permission-denied/RLS error shapes), (3) ceremony forgery rejected with zeroed OTP step,
(4) actual `admin_invite_user` invocation asserting zero rows written. Each attempt
savepoint-wrapped with correct rollback hygiene.
WIDTH-NOTE (registered, non-blocking): the test exercises the database-level denial
chain the write paths depend on rather than literally invoking posting/settlement-approval
end-to-end through application action functions; the file carries an honest architecture
note explaining exactly this layer choice (writes occur inside application transactions
gated in-transaction by the oracle). This is corpus-conformant depth-disclosure and the
two-test composition (static enumeration + execution denial) covers the drift class. The
residual uninstrumented-write-path gap is R-7-ratchet territory, noted for the record.

### P1-SEC-4 narrowing (outside R-scope, merge-relevant) — CONFORMANT
`0256`: contractor matrix-artifact policy rewritten — contractor reads now require
contract_instances.contractor_id = app_current_contractor_id() join. Horizontal
cross-contractor visibility closed at bytes. (Fleet second-generation phantom correctly
caught the first repair attempt; this verification reads the FINAL 0256 bytes, not the
phantom generation.)

## Aggregate compliance posture on payload-v1
Byte-body conformance now established for the full remediation surface: original R-1..R-8
spec items (R-5 via the new adversarial fixture) plus the three addendum probes. Combined
with fleet per-item verifications (alva 5/5, arsen steward 0256 genuine, migration-surface
block lifted), the security-merge-blocking findings are byte-closed. Remaining pre-merge
gates are outside compliance axis: docker-build typecheck repair (CTO-diagnosed),
behavioral re-execution at exact pin 789ed26ca by independent lanes, CTO merge decision.

## Method disclosure
This verification read test/migration BODIES line-by-line against addendum behavioral
requirements — the corrected method from the erratum. Probe titles were used for nothing.
Zero controlled surfaces touched; canon-visible branch bytes only.
