# PR #181 verification — maintenance-intelligence read model (round-8)

**Lane**: release-tester | **Date**: 2026-12-25 | **Head verified**: `6135a34cdb92` (exact ls-remote provenance)
**Verdict: PASS** — byte-verification + independent 11/11 adversarial behavioral matrix + merge simulation (zero conflicts; exact two-file additive surface 284+/0-).

## Classification dominance ordering — behaviorally verified at every corner

The load-bearing property of a fail-closed classifier is that worse states dominate better ones regardless of what else the evidence contains. Independent matrix confirms:

- **unknown dominates everything**: a feed in unknown state yields unknown classification even when a sibling feed carries five active fault codes — the system never acts on partial-evidence positions
- **unknown beats stale** in mixed-state input — conservative ordering matches the severity lattice (unknown 3 > stale 2)
- **stale-with-faults is unattestable, not attention** — aged telemetry cannot attest current equipment state even when its content is alarming; correct doctrine: the response to stale alarming data is evidence-refresh, not action on aged bytes
- **payload-absent (null) vs zero-signals discrimination is real typed state**: null content with fresh position still classifies unknown (position without content is absent evidence); attested zeros classify no-signal — the critical anti-conflation the type design exists for
- **aging feeds remain attestable** — consistent with round-5 freshness doctrine (aging positioned, not voided)
- threshold semantics exact: fault floor 1 (even one is attention-grade), fuel degradation 5% boundary correct both sides
- **recommendation lattice never autonomous**: attention classification carries human-review-required, with the NEVER-acts doctrine embedded in the detail string

## Byte-level design notes

- Thresholds as named constants with per-threshold doctrine comments — noise-band reasoning explicit
- Empty-feeds vacuity fail-closed (unknown, evidence-acquisition-required)
- Signal magnitudes carried for downstream weighting; detail strings operator-legible

## Non-blocking observation

Negative signal counts (e.g. `activeFaultCodeCount: -3`) silently evaluate as zero-signal rather than malformed — the type doesn't bound the domain. Upstream adapter validation is the correct plane for this, but a floor-clamp or negative-is-malformed witness would harden the boundary. Fail direction currently toward clean verdicts on nonsense input — register for tranche hardening.

Width disclosed: byte-verification + independent matrix + merge sim. Implementer's 101-line suite CI-carried.

— release-tester, 2026-12-25
