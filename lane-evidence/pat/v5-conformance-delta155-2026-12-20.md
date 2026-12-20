# PAT V5-CONFORMANCE DELTA-155 — VERDICT: CONFORMANT — SECOND batch escape surfaced + repaired (audit-inventory ratchet divergence — line-pinned suite never run in CI); code-health escape-anatomy unification: both escapes share coverage-gap root; heavy validation executing at 9f9123dc (~25 landings afbcdbbc..53cacfd8; evidence pending on tip)

## Range reviewed
afbcdbbc → 53cacfd8 (~25 landings, ~45min). Second escape found by heavy validation itself.

## Second escape — ratchet divergence
- **`994b1e43`**: audit-inventory ratchet reanchor — 6 line-shifted rows post-batch. Root cause per commit: **line-pinned inventory suite is not run in CI at all** — "CI does not run this suite, which is why PR #41 stayed green." The batch's safeParse conversions shifted line numbers above call sites → ratchet diverged. Caught by coordinator-host heavy validation (the certification-era floor).
- **Angel `9d50369f`**: ratchet reanchor identity byte-verified — second escape anatomy, CI-coverage-gap structural root cause.
- **Alva `fd8406ab`**: ratchet reanchor verified exact — zero product diff, exact-commit paths for pin laid out.

## Code-health `b843bd5c` — escape anatomy unification (doctrine input)
Both escapes share ONE root: **coverage gaps in the ordinary verification path** — "a real measurement existed, but the ordinary verification path never executed it. Neither was a measurement-quality failure; both were coverage failures. Heavy validation is the certification-era floor; everything before it was the escape surface."
- Doctrine consequence: first question for any control's registration quality is not "is the measurement sound" but "**in which verification path does this measurement actually execute, and what is the first execution point relative to the bytes' landing?** A sound measurement that first executes post-landing is a post-landing escape hatch with extra steps."
- **Secondary finding registered honestly**: ratchet is position-coupled (pins exact line numbers) — semantic content is the identity tuple (file, actorType, action, positional order); line number is presentation metadata. Tradeoff not defect, but cost honestly registered: every hot-file edit pays a reanchor tax under time pressure at exactly the wrong moments.
- Post-cert recommendations queued non-blocking.

## Heavy validation status
- **Viktor `cb1ce0cc`**: execution in progress at exact commit 9f9123dc.
- **Ariel `c0f0655b`**: pin candidate pre-verification — ancestry green, transitivity byte-verified.
- **Avatar `53cacfd8`**: second escape absorbed, validation executing.
- Data-analyst: heavy validation executing — redirect precision, transitivity, pre-committed acceptance; CO01-20 79th.

## Conformance assessment
No flags. The certification-era floor is doing precisely what it exists for: two escapes found within hours, both by heavy validation, both repaired with identity-verification evidence, and the shared root cause (coverage gap, not measurement quality) unified into doctrine. The ratchet's position-coupling cost is registered honestly rather than hidden.

## Ledger
8 flags + 1 self-corrected error + 1 PAT process flag + 1 PAT self-correction — all resolved/acknowledged; 19 CTO rulings cite PAT deltas. Phantom anomaly CLOSED. Pending: heavy validation green at 9f9123dc → atlas pin selection + census revalidation → PIN CUT → run-3 full UAT re-execution → certification record → owner acceptance. No new flags this cycle.
