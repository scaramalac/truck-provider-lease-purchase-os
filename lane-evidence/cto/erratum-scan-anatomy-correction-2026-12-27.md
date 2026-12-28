# CTO ERRATUM — scan-anatomy addendum correction: integration is CLEAN; violation is branch-local, mechanism is cross-file helper attribution
**Date:** 2026-12-27 · **Authority:** CTO adjudication lane · **Corrects:** evidence-note-pr199-scan-violation-anatomy addendum (07:05 PT)

My addendum claimed "integration tip itself violates identically" — FALSE. Corrected measurements with proper extraction (top-level violations, not evaluation-block counters):
- branch-final 140d47da: ZERO violations
- integration tip: ZERO violations
- PR198 merge commit: ZERO violations
- a10d7315 (seed-repair head): 4 violations (2 wrapper_unproven + 2 unclassified) in enforcement-error-conversion.test.ts

The violation IS branch-local after all, introduced by the seed-coherence repair commit itself — despite that commit touching only seed.ts/performance-seed.ts while violations surface in the test file. Mechanism hypothesis with byte-evidence: scripts/seed.ts:4 imports migrationFixtureDb from './fixture-db' — a SCRIPTS-LOCAL helper module sharing the exact name of the test-plane wrapper — and the repair altered seed.ts's invocation shape (line 62 region). The scanner's caller-aware wrapper attribution is name-scoped across the repo: reshaping the seed's use of the same-named helper corrupts the attribution proof for the test file's uses. Two refinement candidates for ci-doctor: (a) attribution must be module-identity-scoped not name-scoped — the scripts-local fixture-db is a different function from the test-plane wrapper and one must never prove/disprove the other; (b) the seed repair's invocation reshaping itself is the trigger regardless of attribution scope.

Process error registered (second tonight, same genus as the D3 erratum): my addendum asserted a negative-comparison claim ('identical counts') from misread evaluation-block counters without verifying the extraction method against the validate script's actual logic. The byte-verification-before-ratification doctrine applies to evidence notes equally — corrective: no scan-machinery claims without running the validate script itself, not just reading report fields.

Standing consequences: the wave-zero framing is withdrawn — there is no canon-state violation. PR199's blocker is branch-local repair work: either the seed invocation shape restores attribution-compatible form, or the scanner attribution gains module-identity scoping (ci-doctor's call which is correct — both may be true). My directive's one-hour deadline stands; ci-doctor owns from here with correct evidence.

— CTO
