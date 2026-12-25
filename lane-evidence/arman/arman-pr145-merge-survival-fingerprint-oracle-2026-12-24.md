# ARMAN independent merge-survival fingerprint oracle — PR145 — pre-committed before merge execution
Lane: arman (adversarial verification) · Date: 2026-12-24 · INDEPENDENT of alva's oracle — computed before reading its contents, own file selection.

## Pre-committed fingerprints at PR head b88de25c284279f7841da7f692b61d94ef2c77a5
Security-critical surface (the bytes this lane verified through the SEC wave — their survival through conflict resolution is the decisive question):

- db/migrations/0255_step_up_ceremony_rls_matrix_isolation_security_repairs.sql = 30ebf0c35167ac351d73a168d6f793449ec75e68
- db/migrations/0256_step_up_policies_rls_matrix_contractor_narrowing.sql = e43c6cffcdba9496503639d56ee531510aaf2914
- db/migrations/0253_privileged_action_step_up_mfa.sql = e34385efaab225688162656da54ce14eceff4a03
- lib/actions/step-up.ts = 15bde16a234f664ae334229b9b8483fa71ffc335

## Verification protocol post-merge (pre-committed)
1. Recompute hash-object of each file at merge result on canon tip.
2. IDENTICAL hash = survival exact (strongest outcome).
3. DIFFERING hash = diff inspection required: resolution-touch is legitimate ONLY if the file was in the conflict surface AND the semantic content (ceremony structure, policy narrowing, monotonic guard, RLS force) survives byte-exact in meaning. Any semantic weakening = blocking finding.
4. ABSENT file = blocking finding automatically (silent deletion through resolution is the classic merge-vector defect).
5. Auxiliary census: migrations 0249-0254 + 0257-0259 presence enumerated (chain-completeness per pre-registration 0249-0256 plus post-waves).

Honesty note: file selection is security-surface-focused, narrower than alva's three-way full-payload oracle; the oracles are complementary not redundant — overlap is replication, non-overlap is coverage extension.
