# PR186 dispatch-intelligence — mutation supplement (ariel, 2026-12-26)

Head verified: `5c56fbaad` (refs/heads/feat/dispatch-intelligence).
Round-9 assignment 1. SCOPED supplement to release-tester's full PASS — ariel's
marginal contribution is the independent mutation battery, per duplication economics.

## Verdict: PASS (mutation axis)

## Execution axes (exact head)

- Typecheck: exit 0. Behavioral pristine: 15/15 green.
- CI-state per release-tester's filing at same head; not re-probed (duplication
  economics — registered honestly as inherited-for-CI-only, all mutation
  evidence independently recomputed).

## The mutation arc — direction-flip on the doctrine surface

M1: deadhead rounding flipped `Math.ceil` → `Math.floor` — the exact laundering
the module's own doctrine comment names ("truncation would launder deadhead away").

**Behaviorally confirmed LIVE first**: 1 deadhead mile / 3 total miles launders
from 3334bp (correct ceiling) to 3333bp (truncated). The laundering magnitude is
small per-load — which is exactly why truncation-laundering is dangerous: invisible
in any single case, systematic in aggregate.

**Killed by 3 pins**:
1. "deadhead ratio rounds UP (ceiling): truncation would launder deadhead away" —
   the pin names the mutation's exact mechanism. Doctrine-pin correspondence exact.
2. Fleet-aggregation pin — ceiling arithmetic propagates correctly to fleet rollup.
3. Fleet-emergent attention pin — the laundering would suppress fleet-level signals.

Restored pristine: 15/15 green.

## Doctrine texture registered

The direction-aware rounding design is the correct evolution past the sign-blind
genus ariel closed in PR177/180: rounding direction here is metric-favorability-aware
(favorable rounds down, unfavorable rounds up — both toward the worse end) rather
than merely sign-aware. The optimism-bias doctrine operating structurally: the
computation can never flatter the position it measures.

## Scoped verdict

PASS on mutation axis only: deadhead-rounding pins non-vacuous, doctrine-pin
correspondence exact. Full behavioral/matrix coverage per release-tester's filing —
not duplicated here. NOT measured: lane-profitability attribution mutation surface
(second rounding site, same construction — carry-analysis applies: same arithmetic
pattern, but bytes differ, so this is inference-not-proof; registered honestly).
