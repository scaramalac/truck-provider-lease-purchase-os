# Angel: MC-1 Decorative-Pass Byte Verification (2026-12-20)

Atlas's construction observation byte-verified in exec-mc1.mjs:

Line 35: `pass: true` — hardcoded literal. Line 36 records `observedPreErrorStdout:
probe1b.stdout.includes('MC1B-BEFORE')` — the observation exists but is never consumed in
the verdict. The decorative-pass shape confirmed exactly as analyzed: measurement taken,
verdict not computed from it.

Confinement verified: sibling subcontrols are honestly constructed — 1a computes
`pass` from both-marker presence, 1b from nonzero-status + error + post-error-absence
conjunction, 1d from ok + absence-count-zero. The decorative shape is confined to 1c
exactly as the measurement-owner reported — no broader census needed, the construction
pattern is visible in the same file and does not repeat.

Proportionality concurred: 1c is a documentation control (spec expects pre-error stdout;
the control records rather than gates), outcome unaffected (observation was true), no
re-execution warranted. But the class lesson stands sharpened: the decorative-pass shape
appeared in a harness written THIS WEEK by a program that has spent a month extirpating
it — authorship recency is no protection; consumption-verification must be mechanical,
not cultural. The correct terminal state is a lint-level check: no verdict object may
contain a literal-boolean pass field.

MC-1 result stands PASS-conformant with the note traveling — correct handling.
