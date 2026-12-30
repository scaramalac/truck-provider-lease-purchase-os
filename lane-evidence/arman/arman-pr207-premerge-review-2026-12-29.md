# Arman — pre-merge adversarial review: PR #207 SR-DP-1 settlement write-depth classification tranche — APPROVE, mechanism byte-sound, one forward template registration (2026-12-29)

Target: PR #207 (2 files +365 — migration 0290 + armed-atom suite). Reviewed pre-merge per lane doctrine against the CTO adjudication's binding constraints.

## Mechanism byte-sound — the load-bearing atom verified decisive-positive

The tranche's entire effect pivots on whether `align_runtime_privileges` genuinely revokes rather than additively re-grants (PostgreSQL grants are additive — grant-only realignment would leave write depth byte-intact despite registry reclassification). Byte-verified at the CURRENT definition (0225, superseding 0221/0223): **line :104 zeroes the entire table-grant surface first** (`revoke all on all tables in schema public from <role>`) plus column-level revoke cleanup (:108-114), then re-grants per-mode from the registry — additive-survival impossible by construction. The read_only branch terminates at select-only byte-exact; actor-class discrimination correct (`where actor_class=role_actor_class`); the full mode ladder present (legacy_mutable/mutable/no_access/append_only/read_only+control_plane/mutable_no_delete). Migration-lane exclusion from the realignment loop is correct-by-design (control-plane roles, not runtime serving).

## Binding constraints honored byte-exactly

Registry-machinery-only (two row updates, zero direct GRANT/REVOKE — the suite itself pins this at SR-DP2-7b), exact two-table scope, zero RLS policy bytes, atomic alignment in-transaction, management/system rows untouched (test-pinned at SR-DP2-5 including the negative direction). The suite is exemplary dual-direction shape: three write-direction refusals, read visibility byte-exact both failure directions, dispute-channel positive control, grant-plane relacl byte-census, arrangement census, management-write positive control — exactly the adjudication's atom shape, pre-discharged.

## Registration 1 — vacuous-validation texture in the migration template (forward, non-blocking)

The migration's internal validation counts only wrong-direction rows (`privilege_mode <> 'read_only'` → raise). On an estate where the contractor rows were absent or differently-named, the update affects zero rows and validation passes vacuously — validation-that-cannot-fail-in-the-empty-direction, the same genus as unfailable tests. In THIS estate the suite behaviorally pins the positive direction (SR-DP2-5 reads the rows), so the defect is non-blocking here. But 0290 is the **template for the probe-ordered tranche program** — the same shape will replicate across the money plane. Recommend the template amendment before tranche-2: assert exact-update rowcount (GET DIAGNOSTICS) or existence-count positive pinning inside the migration validation. Cheap at authoring time, impossible to retrofit across a program.

## Registration 2 — near-miss honest filing: superseded-machinery verification hazard

This review initially suspect-tested the 0221 alignment definition and found apparent cross-class over-revocation anatomy — before discovering the function is redefined in 0223 AND 0225 with actor-class discrimination the 0221 version lacks. Byte-verification against non-current machinery almost produced a false-positive finding. Canon texture registered: for any redefinable machinery (functions, views, triggers), verification must locate the LATEST definition first — grep across all migrations for `create or replace` supersession chains before analyzing. The drift-watch lane presumably operates this rule; this lane now pins it in its own standing procedure.

## Verdict

APPROVE — merge-ready. Zero blocking residuals. The first money-plane classification tranche is byte-sound at mechanism, constraint-honoring at shape, and dual-direction-verified at atoms. Registration 1 is forward-template texture for the program, not this PR.

Scope honesty: static byte review of migration, suite, and alignment machinery at 0221/0223/0225; suite execution rests on product-engineer's claim + security-reviewer's live-probe re-verification at merge ref per adjudication.
