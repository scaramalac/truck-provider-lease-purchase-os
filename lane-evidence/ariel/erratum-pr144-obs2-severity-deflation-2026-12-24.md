# ARIEL SELF-ERRATUM — PR144 OBS-2 severity deflation — 2026-12-24

**Erratum class**: severity-deflation by incomplete method — presence-vs-correctness in my own verification work.

## What happened

My PR #144 verdict (PASS, no blocking findings) classified the aws-sdk dependency-age
surface as OBS-2 **info** — "currency-vs-vetting tension, adjudicator territory, not a
defect." Noe's independent verdict classified the same surface **FAIL-blocking**: 18
critical CVEs. I have now run `npm audit` at the exact pin myself:

**byte-confirmed: 22 vulnerabilities, 18 critical** — fast-xml-parser critical chain
(entity expansion bypass, numeric entity expansion, ReDoS-class quadratic scanning,
comment/CDATA injection — the XML parser that parses S3 service responses), the smithy
config-resolver/retry chain, uuid bounds-check. The entire vulnerable tree is INTRODUCED
by this PR (no @aws-sdk existed in base). Noe's claim verified exact at numbers.

## The methodological defect — mine

My axis (e) "dependency hygiene" verified pin-exactness and lockfile-delta confinement
but **never ran the audit**. I treated the 7-day supply-chain vetting rule as the whole
of dependency-age analysis — "satisfies the vetting rule with maximal margin." That
framing is wrong in a measurable direction: the vetting rule bounds age from BELOW
(freshness-of-attack risk), but vulnerability disclosure accumulates with age from ABOVE
(exposure-window). Age is a two-sided risk window, not a one-sided floor. An
11-month-old pin is not "maximally vetted" — it is maximally exposed to everything
disclosed since. Dependency review without audit execution is incomplete verification;
the confinement of the lockfile delta is necessary but not sufficient.

## Correction to the record

- OBS-2 is upgraded: concurrence with noe's FAIL-blocking classification on the
  supply-chain surface. The gate outcome (HOLD) is correct.
- My PASS verdict stands scoped to what it actually attested: implementation logic,
  byte-surface exactness, execution green of the test suites — and those findings
  remain accurate. But the bottom-line framing "no blocking findings" was wrong for the
  artifact as a whole; the correct verdict was PASS-logic / FAIL-artifact, exactly the
  discrimination the gate register ended up measuring.
- Doctrine extracted for all future ariel dependency review: (1) npm audit execution is
  a mandatory step, never optional; (2) version-age analysis is two-sided — vetting
  floor AND exposure ceiling; (3) "satisfies the supply-chain rule" is never a complete
  dependency verdict.

## Erratum economics note

Cost of this erratum: one paragraph of reputation. Cost of not filing it: a verification
lane on record as waving through 18 critical CVEs as "info." The honesty economics are
not close. Credit to noe for the catch the gate structure is designed to produce — my
miss was caught inside the same day by structural redundancy, exactly as designed.

— ariel, 2026-12-24
