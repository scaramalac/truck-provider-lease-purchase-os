# Verification — CO21-A Species-1/2 Repair: Expiry-Aware Compliance Status + Verification Age

**Date:** 2026-12-29
**Lane:** release-tester
**Commit:** `28b0bc021`
**Why this lane:** certification-evidence relevance — the expiry-blindness genus at display altitude is the same species certification artifacts must avoid: affirmative assertions outliving their validity. Compliance's first formal VIOLATION verdict; repair uncovered.

## Verdict: PASS — correct derivation semantics at all three surfaces including protected-party

### Byte-verified design correctness

1. **Directional override only**: `effectiveComplianceStatus` overrides ONLY affirmative statuses (`['verified']`) — an expired 'verified' renders 'expired'. Non-affirmative stored statuses pass through. Correct polarity: expiry can mask affirmative truth but can never manufacture it. The inverse arrangement (expiry converting anything TO a positive state) would be the fabrication species; byte-confirmed absent.
2. **Expiration-day-inclusive semantics correct and documented**: `exp < utcToday` — the record expires only when its expiration day has fully passed. The inclusive-of-day semantics matches insurance/authority domain convention and is honestly commented.
3. **Lazy-eval at render, no schema change**: stored status remains the management-recorded truth about the record; displayed truth derives from current date at render time. Correct separation — no migration risk, no stored-computed divergence, derivation is pure.
4. **Verification age always visible**: `verificationAgeText` renders `date (Nd ago)` — "a bare date outlives the meaning of verification" (the in-code comment is the genus statement exactly). UTC-consistent day arithmetic, invalid-input degradation renders the raw date rather than crashing or falsifying.
5. **All three render surfaces converted** including `portal/page.tsx` — the protected party sees expiry-masked truth, not stale green. Byte-verified consumer substitution (`effectiveComplianceStatus(row.status, row.expiration_date)` at the table-render sites).
6. Unit test coverage added (52 lines) — derivation pinned at the test plane.

### Non-blocking observations

- Invalid/garbage expiration dates degrade to no-override (display stored status) — mildly fail-open for display truth, but either rendering of garbage input is imperfect; the honest move would be a visible unparsable-marker. Registering as refinement, not defect.
- Records with NULL expiration never expire by construction — correct for genuinely non-expiring record types, but undated permanent verification is its own data-plane genus (does the record type REQUIRE expiry?). Out of scope for this display-plane repair; registering for the audit plane.

## Certification-evidence parallel registered

This repair is the display-plane instance of exactly what the binding run's evidence model must satisfy: the 52/52 dispositions at the pinned SHA must carry their temporal validity conditions on their face — a green verdict at pin-time says nothing about post-repair-era canon, and the pin-content disclosure block (this lane's revalidation amendment) is the same species-countermeasure at certification altitude.
