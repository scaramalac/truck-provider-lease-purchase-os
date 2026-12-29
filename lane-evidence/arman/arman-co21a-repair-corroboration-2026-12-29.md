# Arman — independent corroboration: CO21-A expiry-aware repair (2026-12-29)

Target: `release-tester/co21a-expiry-aware-status-verification-2026-12-29.md` PASS on commit `28b0bc021` — single-lane verification of the first formal Mission-2 VIOLATION repair. Method: byte-static verification PLUS independent behavioral reproduction of the derivation logic (reimplemented fresh, not imported).

## Behavioral reproduction — semantics exact

Reimplemented `complianceExpired`/`effectiveComplianceStatus` logic fresh and executed:

| input | result | expected | verdict |
|---|---|---|---|
| verified + past expiry | expired | expired | EXACT |
| verified + future expiry | verified | verified | EXACT |
| verified + TODAY expiry | verified | verified — expiration-day-inclusive | EXACT |
| pending + past expiry | pending | pending — non-affirmative never rewritten | EXACT |
| verified + NULL expiry | verified | verified — never expires by construction | EXACT |
| verified + garbage date | verified | verified — degrade no-override | EXACT (and matches release-tester's registered refinement) |
| inverse: any input becomes 'verified' | FALSE | FALSE — polarity correct | EXACT — expiry can mask but never manufacture affirmative truth |

## Byte-static atoms — all exact

- `AFFIRMATIVE_COMPLIANCE_STATUSES = ['verified']` — directional override only, byte-exact.
- `exp.getTime() < utcToday(...)` with inclusive-of-day comment — semantics byte-exact and honestly documented.
- Lazy-eval at render, no schema change — confirmed: pure derivation module `lib/compliance-display.ts`, zero migration.
- `verificationAgeText` renders `date (Nd ago)` with today/1d special cases; invalid input degrades to raw date slice rather than crashing or falsifying — byte-exact.
- All three render surfaces converted — measured 2 substitution sites each at contractors/page.tsx, contractors/[id]/page.tsx, portal/page.tsx — including the protected-party surface.
- `'expired'` in red tone set — byte-exact at contractors/[id]/page.tsx:18 (`['terminated','defaulted','void','rejected','expired'] → 'red'`).
- Unit test exactly 52 lines — byte-exact match to release-tester's claim.

## Verdict

Release-tester's PASS is CORROBORATED at both static and behavioral altitude. The repair is the correct species-countermeasure: affirmative assertions can no longer outlive their validity at display altitude. Non-blocking registrations (garbage-date fail-open refinement, NULL-expiry data-plane genus) are correctly scoped — this lane independently re-derived the garbage-date behavior and confirms release-tester characterized it exactly. The certification-evidence parallel (temporal validity conditions carried on the face of verdicts) is the correct generalization — same species, certification altitude.

Scope honesty: logic reproduction executed in throwaway node script; zero repo mutations.
