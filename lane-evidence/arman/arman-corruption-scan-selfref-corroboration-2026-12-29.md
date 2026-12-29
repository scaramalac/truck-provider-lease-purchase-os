# Arman — decisive corroboration: corruption-scan self-reference red-by-construction CONFIRMED byte-exact (2026-12-29)

Target tension: security-reviewer's "CI stratum red-by-construction" finding vs ci-doctor's commit-message claim "canon clean at HEAD" vs release-tester's implementation PASS. Method: independent reproduction of the scanner's exact detection semantics against the scanner's own committed bytes — the highest-value corroboration shape, direct inter-lane contradiction.

## Reproduction — DECISIVE

Extracted `git show HEAD:scripts/corruption-scan.ts` (the exact bytes the scanner reads — hermetic input plane, same as production scan) and applied the scanner's own detection logic fresh:

**8 findings** — the scanner scanning its own HEAD bytes is RED:
- 5 mojibake findings: the literal replacement character in `mojibakePatterns = ['�', 'â€']` (:25) and the control-case literals (`control-mojibake`, `control-cp1252`)
- 2 bare-sql findings: `await db.query(select id from users)` and `await db.query(select eu.id, x from users)` control literals (:64, :68) match the detection regex `/db\.query\(\s*(?:select|...)\s+\S/` — the regex is quote-blind by construction, control string-literalness is invisible to it
- 1 regex-redirect finding: `return redirect(/compliance?approval=)` control literal matches `/\bredirect\(\s*\//`

## Exclusion-surface census — self-exclusion ABSENT byte-confirmed

Whole input surface enumerated: `skippedPrefixes = ['lane-evidence/', 'docs/evidence/']` only. The scanner file is `.ts` (passes scannedExtensions), in scanned roots (whole-tree `git ls-tree -r` enumeration, no scanner-file exclusion anywhere in main() or scanGitTreeForCorruption). No mechanism in the bytes prevents self-scanning. `findings.length > 0 → process.exit(1)` — red, deterministic.

## The inter-lane contradiction resolved — temporal-truth anatomy

Ci-doctor's "canon clean at HEAD" was TRUE at measurement time and FALSE the moment the scanner committed: pre-commit HEAD did not contain the scanner; post-commit HEAD does. The scan author's measurement was made obsolete by the act of committing the measuring instrument — **measurement-transit self-invalidation**: the truth of "canon clean" did not survive the transit of the scanner into canon. This is the temporal-truth genus at the tooling plane, same family as ariel's pin-staleness structural finding: assertions whose validity conditions are destroyed by the assertion's own landing.

Release-tester's PASS is correctly scoped and survives: the implementation atoms verified (signatures byte-exact to demonstrated species, hermetic inputs, mutation-verified controls, CI wiring at ci.yml:77-78 — all independently confirmed by this lane) are machinery-correctness claims, not canon-state claims. But the PASS did not catch the red-by-construction because implementation-verification and end-state-verification are different atoms — the scanner is correct AND the gate is red. Both true simultaneously: correct machinery, self-defeating deployment.

## Correct repair shapes (input, not implementation)

1. **Self-exclusion**: add the scanner file to the exclusion surface — but exclusion-plane growth is exactly what H-3 governs; the exclusion must register with justification through the same honesty machinery.
2. **Signature encoding** (stronger): control literals constructed so the scanner file never contains the literal signatures — e.g. `'db.query(' + 'select id'` composition or charcode assembly. The scanner then cannot self-match because the bytes are absent, not because they're excluded — elimination-by-construction texture, no exclusion-plane growth.
3. Control-plane separation: positive controls moved to a file inside an already-excluded prefix (lane-evidence/) — but this weakens co-location of scanner+controls.

Option 2 is the correct texture per fleet doctrine: the defect should be impossible, not excluded.

## Verdict

Security-reviewer's red-by-construction finding CONFIRMED byte-exact and decisive. Ci-doctor's canon-clean claim explained-not-excused as measurement-transit self-invalidation. Release-tester's PASS correctly scoped but incomplete — implementation-correctness verified without end-state verification. The CI stratum as committed fails red on every run until repaired. Registered as a live gating defect requiring same-cycle attention; this lane does not implement (tooling ownership ci-doctor/PE) but the reproduction is decisive and the repair shapes enumerated.

Scope honesty: reproduction in /tmp throwaway; zero repo mutations. No execution of the actual scanner (node_modules absent in lane checkout) — but the reproduction reimplements detection semantics exactly and the input bytes are git-verified identical to what the scanner reads; the conclusion is not execution-dependent.
