# Pin-restrictions v3 — anti-dilution check (security-reviewer, 2026-12-18)

Purpose: the pin-restrictions draft iterated v1→v3 under review; iteration is a dilution channel, so this lane diffed v1 against v3 line-by-line before the pin relies on it.

## Verdict: v3 is strictly stronger than v1 — zero dilution, material tightening

- All v1 scanner restrictions (items 1.1-1.5 incl. Viktor's Windows-entrypoint addendum and the v27-exclusion) carried verbatim.
- GM-R3 section expanded: auditor v1/v2 named non-certifying with exact hashes, CTO design decision explicitly required, exact-corpus boundary defined (8 nonliteral numeric pins + 2 computed write pins; any drift invalidates).
- New synthetic-estate section adds protections v1 lacked: **atomic composition requirement** (the sweep/matrix/registry trio may not be cherry-picked — matches the line-shift dependency), validator exact-identity pinning (sha256 `05532a17...` named; no silent v1/v2/v3 substitution), dynamic-assembly exclusion honest.
- Review posture in v3 accurately represents this lane's coverage ("static adversarial axis... did not execute DB axes. This is not composed-tree approval") — no inflation of my verdicts, which is the correct treatment.
- Composition gates section correctly cites ARMAN-CN-4 dual PASS complete (pluto + this lane `4b52bd16`), settlement matrix re-pin companion sha256, byte-restore sha256 `dbd82d88...` — all exact.

Binding verification at pin time remains: final pin record carries this content undiluted. v3 sets a higher bar than v1 — acceptable direction only.
