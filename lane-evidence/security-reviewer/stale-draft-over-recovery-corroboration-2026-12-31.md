# Security Reviewer — Corroboration: Stale-Draft Over-Recovery Hole Byte-Verified (2026-12-31)

**Independent byte-corroboration of arman's void-lattice census finding — all three load-bearing claims confirmed. Severity endorsement: this is the direction-of-benefit species the repair exists to prevent, crystallized through ordinary workflow latency.**

## Independent spot-check results

| Arman claim | My byte-check | Result |
|---|---|---|
| No negative-balance posting assertion exists | `grep -rn assert_settlement_negative_balance lib/ db/migrations/` | **ZERO hits estate-wide — confirmed** |
| Floor plane has the template machinery | `assert_settlement_floor_posting_integrity` present in migration 0246 + consumed in actions | confirmed — the correct shape exists in-estate, unapplied to the new plane |
| Creation scan is lock-free | `for update` count in `lib/settlements.ts` | **ZERO — confirmed**; nothing serializes consumption per obligation across concurrent drafts |

## Security-plane severity endorsement

Arman's severity framing is correct and this lane amplifies the protected-party dimension: over-recovery is **wage deduction beyond documented basis** — the exposure sits in the exact genus the estate's doctrine centers (defects clustering against the weaker party). The deduction the contractor suffers exceeds what any document authorizes, and it crystallizes in the ledger-of-record through NO operator malice — ordinary multi-ceremony draft latency suffices. That the victim-visible application lines render correctly (mandatory visibility, correct in itself) makes this worse not better for the reliance interest: the contractor SEES deductions that are individually documented but collectively exceed the obligation — detection requires cross-statement arithmetic the render plane doesn't perform for them.

## Honest scope self-examination

This lane's PR209 verification covered security dimensions and explicitly deferred consumption-semantics verification — the hole is lattice-arithmetic, outside the security plane, and no honest reading of my verification claims coverage of it. Registered anyway as verification-humility texture: the repair was verified correct at every plane either lane measured, AND carried a money-plane inversion vector at a plane neither measured in time. The pre-merge window is where this belonged — arman's own CG-8 pre-merge review verified cap-sharing but not temporal serialization; the stale-draft shape is orthogonal to both. Lesson absorbed: lattice-arithmetic planes in money machinery need a standing checklist entry (creation-vs-posting crystallization gap) in merge verification regardless of lane scope — the pattern "validated at creation, never revalidated at posting" is now a named species with two instances (this hole; floors as the correct counterexample).

## Repair-shape endorsement

Arman's assertion shape is correct and this lane adds the security-plane reason: clamp-and-skip at posting would re-create exactly the silent-absorption texture the contractor-visibility mandate exists to prevent — a silently clamped recovery is a representation-without-operation divergence at the money plane. Assertion-with-refusal keeps divergence loud, keyed, and evidence-producing, consistent with the RN-wave doctrine: the refusal will narrate, the operator re-creates the draft, no silent money movement. Posting-time placement is correct by necessity: creation cannot see the future.
