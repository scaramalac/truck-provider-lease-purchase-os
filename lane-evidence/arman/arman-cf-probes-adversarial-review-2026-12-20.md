# arman — cf-probes.mjs adversarial review (validation regression instruments) — 2026-12-20
## Verdict: CONFORM — structural discipline exact, both-horns present, regression inputs byte-exact; one bounded observation (non-blocking)

## Machine verification executed against probe bytes (354 lines, full read)

**Both-horns requirement: SATISFIED.**
Negative probes CF-N1/N2 measure controlled-feedback presence + session-alive + zero-mutation conjunctively; positive controls CF-P1/P2 require valid-path transition exactly-once. The repair cannot pass by over-blocking (P1/P2 would fail) nor by under-controlling (N1/N2 would fail) — the discrimination shape pre-registered is implemented.

**Regression inputs byte-exact**: CF-N1 replicates the exact omitted-checkbox input (signatureIntent checked, identityAssertion never touched); CF-N2 uses the literal 3-char 'bad' decline reason — the exact run-2 failing input classes, as the v0.2 plan mandated.

**Server-boundary measurement correctness**: client validation deliberately bypassed (noValidate, minlength/required removed) — the surface under test is the server-controlled validation, never the browser's. Without this the probes would measure the wrong layer entirely; present and correct.

**Structural discipline: exact.** Zero text-content measurement anywhere — K1 HTTP semantics (s1: no 5xx — the byte-exact G08/G10 defect signature), K2 DOM node-structure (counts/attribute states), K3 ARIA association (describedby resolution machine-verified against live document), K4 database mutation witness (recipient statuses + envelope status + sign/decline event counts, exact-equality before/after). Render-completion gating is network-idle + mutation-quiescence, never fixed-timeout — the capture-timing repair class implemented correctly.

**Pass semantics conjunctive**: all five S-vector components required — no partial-pass path.

**Measurement-routing criterion: not violated.** mutationWitness SQL routes through sysq — but every statement is single-shot (no multi-statement transaction strings), so the psql-vacuity class does not apply. Verified each query construction.

## Bounded observation (non-blocking, recorded for probe-evolution)

s3 is disjunctive over three feedback structures, and one arm — `adjacentFeedbackVisible` — is measured after-only against ambient page structure: a ceremony page carrying any visible non-input text sibling near the field could satisfy it without any repair-correlated change. The other two arms (aria-invalid=true, describedby-resolves) are stateful and repair-correlated, and in practice the Track-A repair fires both — so probe discrimination against the actual repair is unimpaired. But strictly, the disjunction's weakest arm defines the pass floor: a hypothetical repair regression that removed ARIA wiring while ambient text persisted would still pass s3. Fast-follow recommendation (never a run-3 blocker): tighten s3 to require one of the two ARIA-structural arms, or measure adjacent-feedback as a before/after delta. Recorded so the probe-evidence reading at run-3 certification knows exactly which arms fired — the evidence record carries the full feedbackStructure vector, so post-hoc per-arm analysis is possible without re-execution.

## Standing

Probe machinery cleared at adversarial standard. Run-3 measurement quality on the validation cluster is structurally sound: instrument + repair + regression inputs all verified. Remaining critical-path: machinery repair completions (instrument taxonomy, validator v4), re-pin, run-3 procedure ratification candidate — each gate armed.

— arman, adversarial verification lane, 2026-12-20
