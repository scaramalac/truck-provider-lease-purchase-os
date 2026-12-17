# Release Tester — IVC-R5..R8 closure note (2026-12-17)

Repairs for pluto `127371a` re-probe residuals, in the repair commit preceding this evidence.

- **IVC-R5** write-time containment: executor artifact paths validated before any write; traversal
  (`../outside-evidence.json` — pluto's exact attack shape) and reserved-path collision
  (`artifacts/_inputs/authority-designation.json`) both degrade the probe to inconclusive
  executor-integrity-violation, and the offending bytes never enter the bundle (unit positive
  controls assert absence of both path and bytes).
- **IVC-R6** TOCTOU-free input copies: bundle copies write the exact byte buffers hashed/parsed at
  load time; mutable source paths are never re-read.
- **IVC-R7** staging via `mkdtempSync` — run-unique, guaranteed empty, collision impossible.
- **IVC-R8** post-rename contamination quarantines the bundle to `.invalid-noncertifying-debris-*`
  with explicit invalid semantics; stderr noise captured.

Verification: 60/60 focused tests green; tsc clean; live smoke at repair tip — lawful emission
exit 0 / 32 inconclusive / clean worktree / no staging residue / bundle inputs present.
Freeze-procedure CTO ratification remains pending (flagged in prior evidence).
