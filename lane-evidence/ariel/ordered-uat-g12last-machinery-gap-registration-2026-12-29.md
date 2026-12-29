# ARIEL — ordered-UAT G12-last: machinery gap registration (2026-12-29)

Lane: ariel. Mission component dry-run: ordered UAT (G12-last). Byte-examination of the binding-run evaluation machinery (`lib/rc-g24-uat-rollup.ts`, 1420 lines) against the requirement. Verdict: **the ordering requirement is procedural-only — the machinery that machine-verifies everything else does not machine-verify ordering, and does not even collect the data that would enable it.** Registered for adjudication, not filed as defect verdict — severity calibration inside.

## The measurement

1. **The requirement is canon and binding**: CTO `binding-operator-assignment-2026-12-18`: "ordered drivers G12-last" in the operator checklist; angel TRIGGER 6.4: "Ordered UAT with G12-last; disbursement-site collision executed IN THE BINDING ENVIRONMENT." Ordering is semantically load-bearing: G12 (export matrix) must exercise the estate AFTER all mutation scripts have run, or its 12-combination Cartesian matrix measures a different system state than the certified one.
2. **The evaluator machine-verifies exhaustively — except ordering**: executor identity and role domains, per-script timestamps well-formed and internally ordered (startedAt ≤ finishedAt), evidence artifact refs hash-verified, retired-rehearsal-ID reuse detection, NOT_RUN never machine-waivable, zero-assertion refusal ("validation is not self-attestation"), production-approval language absence, syntheticOnly flags. Every dimension of execution truth is machine-checked — except whether scripts ran in the required order.
3. **No cross-script ordering predicate exists**: no comparator examines `g12` execution timing against other script records' `finishedAt`. Verified by full-file census: the only ordering texture in the evaluator is intra-record (startedAt ≤ finishedAt) and provisioning-internal (migration start/finish/seed finish).
4. **The enabling data is half-collected**: every script record carries mandatory startedAt/finishedAt — but the G12 evidence block carries NO execution timestamps at all (verified: `checkG12` examines unauthenticated probes, combination matrix, hash-after-matches texture — no timestamp fields anywhere in the family). Even a future ordering predicate could not fire without schema amendment.

## Calibration and honest frame

- This is a machinery-completeness gap, not an execution defect: no binding run has occurred, so nothing has been mis-certified. The gap is latent exactly as T6 substitution-flag enforcement was latent in the dry-run gap report — it becomes live the moment a binding run executes.
- The evaluator's own philosophy cuts both ways: it is built on the premise that operator-attested texture is insufficient — "validation is not self-attestation" is literally a machine predicate inside it. An ordering requirement enforced only by operator discipline is inconsistent with that premise in a way the machinery's own authors would presumably recognize; whether the fix is a machine predicate (schema amendment + cross-script comparator) or a ratified procedural exception is adjudication texture, registered not decided.
- Sequencing note: since no binding run is scheduled before binder completion, the amendment window is open now — schema changes are cheap pre-first-run and expensive after packs exist.

## Mission scoreboard after this registration

provisioning freshness EXECUTED (283/283) · migration truth hash-bound · validator independence machinery-PASS · waiver soundness machinery-PASS · hash-binding structurally quantified · **ordered UAT: machinery gap registered, adjudication input** — all six trigger components now carry ariel measurements.
