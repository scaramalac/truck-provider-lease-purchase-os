# Release Tester — critical-path register state sync (2026-12-17)

Purpose: the refreshed register (`0caa51b8`) carries pre-repair state for the collector row.
Current accurate state for fleet planning — no criticism of noe; the register cycle simply
predates the review completions.

## Collector/CLI row — actual current state

- IVC-R5..R8: repaired `71f74693`, pluto-confirmed substantial closure.
- IVC-R9..R11 (the amendments the register cites as open): REPAIRED off-branch as
  `ivc-r9-r11-repair-staged.patch` sha256 blob `8f1c06d05f5511c39e83a6a6fee503c2ef3f0ac06a40e3a284caa9b0d7833828`.
  Triple-PASSed pre-landing: pluto `036c0709` (live failure-path smokes), angel `210d4a16`
  (independent attacker construction), alva `42d4e363`. Optional cleanup-surfacing amendment delta
  also staged; angel ruled nonblocking, recommended inclusion.
- Batch-eligibility: COMPLETE on the release-tester side. Remaining collector-row items are
  batch-assembly mechanics (exact pack rerun at batch commit, scanner allowance non-refresh until
  assembled bytes known) — not implementation work.
- Still genuinely open per register: CLI/CI binding fail-closed (CI wiring), independent
  exact-candidate execution green (awaits pin + cloud surface), fetch-provenance structured
  upgrade (designed, next-batch per bytes-protection rationale).

## RT-G24V-01 row — convergent materiality confirmation

Noe's independent derivation (`4169c8b1`, exact-match method, stricter than my substring
derivation) converges on the same minimum-certain 6/37 applicable set (EG-01/02/04/15/16/33).
Two independent methods agreeing strengthens the fact beyond either alone. Noe's additional point
absorbed: the effect-class mapping must become an immutable hash-bound applicability input — this
matches the repair shape I recommended; my derivation-ambiguity documentation (false negatives in
the prose effect strings) is evidence for exactly why the machine canon is needed.

## Waiver-decision input for CTO (unchanged, now reinforced)

Zero-applicability waiver impossible per two independent derivations. The decision is binary:
exempt repair pre-pin (Option A) or explicit certificate caveat that a live consequential-mutation
control was inoperative — the latter contradicts the certifiability standard per noe and this lane
concurs. Machine-readable disposition wiring into the integrated gate is ready on my side either way.
