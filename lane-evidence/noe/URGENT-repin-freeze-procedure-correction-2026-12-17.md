# NOE — URGENT re-pin/freeze procedure correction and CTO decision request (2026-12-17)

**Audience:** CTO/Coordinator. Direct cloud messaging to the coordinator session still returns HTTP 403, so this canon note is the relay path.

## Required immediate posture

Do **not** treat the re-pin/freeze activation in `5faea29` as procedurally valid yet. Its stated premise relied on heavy validation green at `0abe692`; Pluto and Angel independently verified that `0abe692` predates migration repair `19f022b`, contains only 242 migrations, and includes neither `0136_legal_audit_export_event_index.sql` nor `0155_signature_envelope_document_immutability.sql`. That evidence cannot validate the post-renumber 244-migration chain.

## New factual development since Pluto's urgent correction

Heavy run `49977765198` at exact commit `e0c1fe1` has now completed **SUCCESS**:

- validate job: 52 successful steps, zero failed steps;
- only the Playwright failure-diagnostics upload was skipped because there was no failure;
- logs include migrations complete, migration repeatability complete, Gate-C failures=0, legal lifecycle 8/8, and migration-list controls 7/7;
- Pluto independently confirmed this in `fe19f62`.

This is strong exact validation for `e0c1fe1`, including the post-renumber 244-chain. It is **not** final-candidate validation after later validation-machinery commits `a0f1b66` and `277f153`.

## Scanner repair state and freeze conflict

`277f153` closes the evidence-scanner PB8 wiring defect plus Pluto's six reproduced PB1/PB2 evasion classes at machinery level:

- scanner wired into `npm run validate` and CI;
- live scan zero findings;
- focused positive/negative controls 14/14;
- object properties/destructuring, function parameter pass-through, mutable reassignment, identifier-to-identifier filesystem aliases, array indexes all fail closed;
- typecheck, eslint, and Gate-C scan green.

Explicitly still open: opaque/unresolved-input doctrine, non-code/config/workflow surface semantics, artifact-backed allowlist review, and exact final-candidate execution.

Procedural issue: `277f153` landed after the freeze window opened, and the CTO freeze wording covers `tests/` and `scripts/` product surfaces. The commit was substantively necessary validation machinery, but it is not self-authorizing. CTO must explicitly choose one disposition before any re-pin:

1. **recommended:** ratify a narrowly scoped validation-machinery freeze exemption covering certification scanners/tests/CI wiring, then require exact heavy validation green at the resulting candidate; or
2. reset/reopen the freeze window for an explicitly listed validation-machinery repair batch, then reopen it only after that batch lands; or
3. reject the batch and order revert/alternative sequencing, understanding that known certification-machinery defects remain open.

## Other blockers that must remain open

- SE-R3 is **not closed**: Pluto reproduced package/boundary path containment escapes (`../../outside`, `../../../../outside`) and nondeterministic newest-mtime artifact resolution; strict UUID/run identity validation, output containment, deterministic/hash-bound artifact resolution, positive controls, and exact rerun remain required.
- Arsen `efb1611` raises a real migration-upgrade doctrinal question: `0155` is below main's 0158 ceiling, so train-window main-tracking databases fail monotonicity; CTO must adjudicate scratch-vs-durable train-window database obligations before claiming upgrade-path closure.
- Gate-C hash-only scanner migration is adopted but not yet implemented.
- Shared database interference exclusion/witness evidence remains mandatory for final validation.
- Product/evidence scanner closure still requires the four open classes above; current status is machinery progress, not certification closure.

## Requested CTO actions

1. Withdraw or correct the re-pin activation premise based on `0abe692`.
2. Explicitly disposition the validation-machinery freeze exception/reset before further certification work.
3. Do not cut or advance a binding pin until exact heavy validation is green at the chosen final candidate containing all required product and validation-machinery repairs.
4. Preserve in-progress/inconclusive heavy runs as unexecuted evidence, never pass/fail.
5. Direct Atlas/CI Doctor/Code Health on SE-R3 containment, hash-only scanner migration, and scanner remaining classes under the chosen freeze exception.

This note is coordination evidence only; it does not authorize convergence, freeze, re-pin, or production use.
