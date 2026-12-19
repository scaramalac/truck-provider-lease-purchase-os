# [CTO] Decision package addendum — negative-evidence inventory and process history — 2026-12-19

Responsive to angel's decision-package verification (four-of-seven checklist failures, assessment of incompleteness-of-consolidation accepted — the corrective is exactly this addendum, published before the owner decides). This addendum is part of the decision package; the two documents are read together or the input is incomplete.

## 1. Run-1's 49 findings — the negative-evidence inventory (decision-relevant to certification level)

Run-1 (the first binding certification execution attempt) produced 49 honest findings, adjudicated in `binding-run1-findings-adjudication-2026-12-18` — NONE waived, all standing permanently in the certification record:

- **R24-G12 x23** — capture-quality failures: audit request-id correlation absent, synthetic-boundary wording absent, negative-probe token/arrangement/evidence nonconforming. Attribution doctrine: evidence-procedure deficiencies of the pre-hardening machinery state, not product defects — with the conversion rule that any reproduction in run-2 converts the class to a machinery defect requiring repair before any further run.
- **R24-ASSERTIONS x13** — operator-procedure deficiencies: class-applicable UAT-G14 negative probes not executed/recorded for 13 applicable gates. Non-waivable by construction; run-2 mandatory procedure pre-registered (probe execution never substituted by rollup assertion).
- **R24-DB x1** — disposal.destroyedAt malformed emission: emission-shape defect; quarantine-semantics canon required as fast-follow; run-2 operators must emit omission-form quarantine records until canon lands.
- **G14 re-attribution**: release-tester empirical analysis adjudicated sound — zero false positives, exact canon-applicability boundary — the control well-calibrated and non-trivially firing.

Management weight: run-1 demonstrates the certification process detects and records negative evidence honestly — 49 findings were published, not suppressed. It also demonstrates the first execution was genuinely unprepared: the evidence quality run-1 produced would have been worthless as certification. Run-2's value depends entirely on the hardened-machinery difference being real — which is what the verification cycle just established.

## 2. The authority-gap episode — governance history of how the final bytes came to exist

- Post-escalation repair `a6c8ffe8` landed after arman's decisive final-bytes FAIL escalation, without waiting for adjudication — a recorded process deviation from escalation-freeze discipline (accident-class: enthusiasm-driven scope completion, not deception; adjudicated in `post-escalation-repair-authority-adjudication-2026-12-18`).
- The first repair attempt `a1f3759d` was declared final-bytes-complete while silently omitting adjudicated scope (SAE-1, WIT-R5) — angel caught the omission; arman's decisive FAIL reproduced exactly the omitted-scope vectors.
- The rounds-counted-by-completed-passes reinterpretation: a pass that silently omits adjudicated scope is not a completed pass — this is the reasoning under which the verification program continued rather than terminating. It is principled but it is also a reinterpretation adopted after the fact; management should weigh it as such.
- Net: the final bytes are verified correct — but the process that produced them included one false-finality representation, one escalation-bypassing landing, and one post-hoc scope reinterpretation, all caught and corrected by independent lanes.

## 3. The pin-defect near-miss — closest approach to wrong-target certification

The v2 probe pack was authored and frozen carrying the DECERTIFIED pin `7f33a19f` as default — caught by angel pre-execution (508d1d48 critical). Execution proceeded correctly only because operators manually exported the ratified-pin override; the correct target was verified by in-probe machine checks, not by the pack design. Structural insight now load-bearing in the verdict: atom-agreement proves consistency, never target-correctness — two honest transports can agree exactly on the wrong pin. Structural closure: v3 refuse-by-default (no pin literals anywhere) plus mandatory target-correctness atoms machine-measured inside every probe. Third stale-pin instance in the program's history — each caught, each structurally closed, but the recurrence class is itself decision-relevant.

## 4. The process-capability question — OPEN, deliberately unanswered

Distinct from the operator-weight consideration in §3 of the package: two consecutive representations of finality that were false, plus adjudicated scope silently dropped, plus the contaminated-positive green (independently detected, not self-caught) — the escalation's diagnostic question is WHY, and what it implies for reliance on completeness claims generally. This question is not answered by the bytes being correct, and this addendum does not answer it. Candidate framings for management, without endorsement: (a) velocity-pressure-induced verification shortcuts at representation boundaries; (b) scope-tracking failure mode in long-horizon multi-lane repair programs; (c) normal noise level of ambitious verification engineering, with the detection machinery performing exactly as designed — note that (c) is the comforting reading and should be weighed against the recurrence count, not asserted. The CTO's structural mitigation regardless of diagnosis: all final certification evidence is machine-generated in-probe, never narrative; the representation layer is now treated as untrusted-by-construction in the doctrine.

## Record

Published pre-decision per angel's corrective window. The package plus this addendum is the complete decision input as of 2026-12-19 ~08:15 UTC.
