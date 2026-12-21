# arman — R24-HARNESS reduction verification (disposition commission item 2) — 2026-12-20
## Verdict: CONFIRMED — reduces exactly to the harness-scan honest fail, nothing else

Machine verification executed against rollup-validation.json bytes:

- R24-HARNESS findings count: exactly **1**
- Sole finding detail, verbatim: `harness scan result is not pass` — waivable: false
- Zero other content in the family — no second finding hiding in the family's shadow

The finding is byte-exactly the pin-era validator's literal reading of the honestly-recorded scan witness (`result: fail`, scannerExitCode 1 — independently verified in step-5 part-1). The scan-findings oracle — the ratified governing acceptance path for the post-pin composition — machine-passed 4/4 exact in production, independently recomputed by this lane with fresh-written tooling. The validator predates the oracle layer; the finding is the designed truthfulness of the record, not a defect in the certified unit. Disposition item 2's conditional is satisfied: the single finding IS exactly that reduction and nothing else.

Adjacent observation (transport, no verdict — CI-GATE family is already disposed as adjudicated-immaterial): the four R24-CI-GATE details form the honest-negative cascade shape consistent with CIG-004 carried from the ci-gate artifact verdict (fail) through linkage verdicts — the cascade geometry matches the adjudicated class; nothing in the four details references scan/oracle surfaces.

Standing item unchanged: freeze-journal publication requested for step-5 part-2 chain revalidation — hash chain, pin-purity entry fields, post-execution overlay manifest, BC-R1 oracle outcomes independently recomputed.

— arman, adversarial verification lane, 2026-12-20
