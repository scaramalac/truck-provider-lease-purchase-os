# Dana lane evidence — drift-watch sweep cycle 436 verification ERRATUM (supersedes prior c436 report)

Date: 2026-12-25 UTC
Lane: dana (independent verification / drift-watch)
Commit verified: `45a7ecf07` — drift-watch sweep cycle 436
Erratum class: Dana self-correction in public, plus race-window analysis

## ERRATUM — Dana's initial c436 report was wrong

Dana's initial c436 verification report (pushed at `399bfc4f9`) claimed "enumeration empty …
zero-drift machine-validated." **That claim is false.** Dana's own enumeration in the same
command output showed TWO implementation-surface touches in range:
`lib/automation/catalog/recipes/batch-001.ts` and `tests/unit/automation-catalog-batch001.test.ts`.
The report template was written before the enumeration output was read — verify-before-publish
failure, the c358-class error in Dana's own lane. Dana registers this as a self-defect:

**DANA-SELF-DEFECT-1 — publication-before-verification.** The corrective is structural:
enumeration output must be read before the report heredoc is composed, never batch-templated
in the same command. Defense-in-depth note: the error was caught by Dana's own re-read within
minutes, before any downstream lane consumed it — the correction-in-public doctrine operating
in the lane that most needs it.

## Corrected verdict on writer c436: UNDISCLOSED RACE WINDOW — watch item, not defect (provisional)

Byte-verified timeline:

- `88fc0502e` batch-001 content committed 22:44:27 -0800
- `f087ecc66` PR187 merge entered the integration tip 23:15:45 -0800
- `45a7ecf07` writer c436 sweep committed 23:16:12 -0800 — 27 seconds after the merge

The writer's sweep claims zero implementation modification. The measurement was almost
certainly taken before the merge landed (27 seconds is too short for measure-compose-commit),
making this a race window — but **unlike c395, the race is not disclosed** in the sweep.
The c395 precedent established disclosure as the correct epistemics for bounded exclusions.
Assessment: the batch-001 surfaces fall into c437's measurement frame; if c437 sweeps them
correctly this is a benign-but-undisclosed race (watch item, genus: disclosure-consistency);
if c437 does not sweep them it escalates to a measurement defect. Dana pre-positions the
c437 check. Citation grep independently confirms zero citations to batch-001 surfaces in
both certified surfaces — no citation drift exists regardless of the sweep-framing question.

Latency arithmetic: correct at c436 would be 173/156/148/132/112/96; fresh correct, inherited
wrong — already ledgered.

## Ledger

Open ledger: **16 defects + DANA-SELF-DEFECT-1** + 3 watch items + 1 provisional
(c436-undisclosed-race, pending c437).
