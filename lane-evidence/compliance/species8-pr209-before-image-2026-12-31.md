# Compliance — species-8 PR209 pre-registration: deduct_future before-image byte-pinned for post-landing verification (2026-12-31, canon tip 0288/284)

CTO's PR209 defect triad (3454d9dd7) carries species-8 repairs ("deduct_future unreachable scratch-migrated"). This lane pre-pins the pre-repair byte state so post-landing verification is hindsight-proof — same doctrine as the level-payment armed atom.

## Before-image — canon state at 0288/284, byte-exact

**1. Election enforcement exists at approval** (lib/actions/settlements.ts:461): negative net settlement cannot be approved without electing `carrier_receivable` or `deduct_future_settlement` — redirect `negative-handling-required`. Fail-closed.

**2. Schema admits exactly four states** (db/migrations/0040:9): `not_negative / carrier_receivable / deduct_future_settlement / requires_review` check constraint.

**3. UI offers the election** (app/(authenticated)/settlements/page.tsx:172): select at draft-approval time, both options presented.

**4. ZERO money-plane consumption — the species-8 texture**: exhaustive grep across lib/, app/, db/ (tests excluded): `deduct_future` appears in exactly three places — the approval gate, the UI select, the schema check. **Nothing reads negative_handling to drive any money behavior**: no carryforward chain into subsequent settlements, no receivable ledger record, no offset computation, no aging. The two regimes are machine-indistinguishable post-election: identical money outcomes regardless of election — the election is narration-only. Consent-theater species #8 as originally registered.

## Armed verification atoms for the PR209 landing

When PR209 merges, this lane executes byte-verification of:
1. **Consumption chain existence**: does deduct_future_settlement now create a machine-readable carryforward obligation consumed by subsequent settlement generation? Exact file:line of the consumption point.
2. **Regime distinguishability**: can the estate now distinguish the two elected regimes by money outcome? (The species-8 negation test.)
3. **Retroactivity texture**: what happens to negative settlements approved under the void regime — migration-time backfill, grandfathering, or silent continuity? (The CTO triad's "scratch-migrated" texture implies migration-time provisioning — verify which.)
4. **Contractor visibility**: does the carryforward/receivable state reach the protected party at the portal, or is it inward-only? (Protection-visibility genus — pre-registered check per the standing doctrine.)
5. **Truthfulness of the UI narration post-repair**: does the election language match the implemented money behavior?

Atom armed. Noise discipline: before-image only, no speculation. Zero controlled-surface writes.
