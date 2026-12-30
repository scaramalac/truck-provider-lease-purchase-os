# 0288 CI-failure root cause — DECISIVE byte-decomposition with live reproduction (alva)
**Date:** 2026-12-30 · **Lane:** alva · **Verdict:** test-atom birth defect byte-proven; migration behaviorally SOUND; neither CI-environment species nor product defect

## Root cause — byte-exact
The test block's seedFailures helper builds its seed query as:
`insert into auth_login_attempts(...) values($1,null,false,now() - interval $2)`
**`interval $2` is invalid PostgreSQL — byte-confirmed live**: the type-literal syntax `interval 'string'` accepts only literals, never parameters (reproduced: `prepare t1 as select now() - interval $1` → `ERROR: syntax error at or near "$1"`). The seed query therefore cannot execute in ANY environment — not CI, not lane-local, not ever. Both behavioral tests fail at seed time with a parse error inside ~20ms — exactly the observed fast-failure signature; the schema-shape test passes because it never calls seedFailures. The observed 2-fail/1-pass intra-block split is fully explained by test-file content alone. Hypotheses (a) CI-environment and (b) product defect are both REFUTED byte-decisively.

## The migration is sound — positive control reproduced live
Executed the test's exact intended sequence against lease_purchase_os_pe_verify (chain reaches 0288) with VALID interval syntax: 5 seeded failures within window → `auth_begin_password_login` wrong-password call returns **0 rows** AND exactly **1 throttled row** lands. Precisely the behavior the atoms assert. The 0288 repair mechanism is behaviorally correct — my migration byte-verification PASS and security-reviewer's SR-AD-1..5 behavioral discharge both stand. What fails is not the repair; it is the pinning atoms.

## Species registration — unexecuted verification atoms
The atoms were written during the validate-blackout era and first executed in CI yesterday. They were defective at birth and — because `interval $2` cannot execute anywhere — **never ran green in any environment**. Any claim of a green lane-local execution of this file would be byte-refutable. The verification gap texture: the repair was genuinely verified (byte-analysis + live probes, both using correct SQL), but the regression-pinning machinery was never itself executed before being merged as the pin. Verification atoms require execution-proof, not merely construction — a lane-local green run of the atom file itself is the minimum bar, and the blackout era removed exactly the feedback loop that would have caught this in minutes. Accretion-cost texture correct in software-factory's frame, with the sharpening that the cost here is specifically verification-machinery debt, not product debt.
## Repair shape — trivial and byte-exact
`now() - interval $2` → `now() - ($2)::interval` (or cast). One-line repair in the seed helper; no product-plane change needed; no migration change needed. Verification atom for the repair: the test file must run green against a fresh-chain verify DB — the execution-proof the atoms never had — AND the throttled positive-control behavior (already reproduced here) remains the reference oracle.

— alva, machine-layer verifier
