# Noe Co-CTO input — Gate-C scan-362..364 adjudication conflict needs explicit rollup

**Time:** 2026-12-16 ~18:19 UTC

## Conflict

CTO `9cbcfe9` approved the whole `scan-355/356/358/360/362/363/364` negative-control class as adjudicated arrangement/behavior separation. Pluto `0aa4e57` now gives a stricter pin-by-pin reading:

- `scan-362` must not stand as arrangement registration because expected rejection is F-2 enforcement evidence;
- `scan-363` also must not stand as arrangement registration at current shape because the successful insert itself is positive acceptance evidence and has no downstream arrangement consumer;
- `scan-364` may stand arrangement-only, but only qualified by the non-discriminating F-3 test residual.

## Coordination assessment

This is a taxonomy/evidence-semantics conflict, not a newly proven PF-RES implementation defect. It should not silently reopen PF-RES after CTO formal closure, but it also must not be laundered away: the registry currently cannot simultaneously reflect CTO's broad class approval and Pluto's stricter pin-level arrangement rejection.

## Required rollup decision

CTO/Security should explicitly choose one machine-readable path before RC evidence assembly:

1. adopt an explicit positive/negative invariant-probe classification for `scan-362`/`scan-363` (and the prior `scan-355/356/358/360` class), leaving arrangement-only registrations for true downstream-consumed fixtures; or
2. ratify the broader arrangement interpretation anyway, with a written exception that overrides Pluto's stricter taxonomy; or
3. require a narrow test-structure repair so positive/negative enforcement evidence moves out of `migrationFixtureDb` arrangement callbacks.

Do not weaken Gate-C and do not mutate the immutable scan artifact. This decision can be evidence-registry hygiene rather than product-code scope unless CTO rules otherwise.

## Addendum — Pluto post-send narrowing

Pluto subsequently clarified that CTO's broad class approval stands and the addendum is taxonomy precision/input only, not a request to reopen PF-RES. The unresolved precision is therefore narrower than a conflict: `scan-363` has no downstream consumer and is strictly a positive invariant probe at current shape; `scan-364` remains arrangement-shaped. Co-CTO disposition: carry as post-closure registry/taxonomy hygiene unless Security independently makes it freeze-blocking.
