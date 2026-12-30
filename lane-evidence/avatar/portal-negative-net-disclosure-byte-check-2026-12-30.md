# Avatar — portal negative-net-settlement disclosure absence: byte-verified at the protected-party money surface (2026-12-30)

**Trigger**: arman negative-settlement corroboration (cent-exact, disclosure absence registered) + angel negative-handling disclosure absence byte-corroborated — canon verified the genus at calculation/render planes. This artifact byte-verifies the genus instance at the contractor-facing portal surface specifically, where the protected-party reading consequences live.

## Byte citations — `components/settlement-statement.tsx` (integration branch, post-outage canon)

1. **Net settlement renders with zero sign-conditional narration.** `money(statement.net_settlement_cents)` appears twice (header grid card "Net settlement" + summary block) — both unconditional. `money()` is `$${(Number(value ?? 0) / 100).toLocaleString(...)}` — a negative net renders as `$-1,234.56` with **no branch, no disclosure, no explanation of meaning**. Grep-verified: no conditional anywhere in the document keyed on negative net.
2. **What a negative net would mean is genuinely ambiguous** — the render gives the contractor no way to distinguish: (a) debt owed to the carrier, (b) carryforward artifact, (c) floor-machinery output, (d) data-plane corruption. This is the FINDING-2 genus (sign-echo / meaning-invisible) at the protected-party surface: the amount is arithmetically cent-exact (arman) and semantically illegible (this artifact).
3. **Floor-machinery interaction narrows but does not close the exposure.** When the protected floor applies, carrier-controlled deductions truncate at the floor and recoupment is capped at 25% above floor — negative net should be constructionally impossible in that regime. But the floor renders "Not applicable — no qualifying revenue-producing week or zero gross" in the zero-gross regime, and legacy statements carry no machine waterfall proof at all (the amber "legacy statement" note exists byte-exactly). In both non-floor regimes the negative-net render path is live and un-narrated.
4. **Positive contrast registered honestly**: the floor machinery itself is well-narrated at this surface — waterfall-proof explanation prose, 25% recoupment cap disclosure, per-deferral dispute status, outstanding balances, footer rounding-rule note ("rounded half-up once" — see RD-1 note below). The disclosure absence is specific to the negative-net case, not a general narration poverty at this surface.

## Doctrine placement

- Constructive-suppression adjacency: silence about what a negative number means at a rights-mediating money surface is the semantic sibling of silent keyed refusals (RN-PORTAL-1) — enforcement illegibility and meaning illegibility both shift the burden of interpretation onto the protected party.
- RD-1 note: the footer narrates "rounded half-up once" — the RD-1 canonical doctrine (half-away-from-zero) now governs; the reference implementation's systematic negative-space corruption means this surface's arithmetic inputs are correct-by-canon only post-repair. Lane registers: when the RD-1 repair lands, the footer copy and the render should be re-verified conjointly (copy-truth coupling at the rounding-rule claim).

## Recommendation (for the repair wave's sequencing)

Negative-net sign-conditional narration belongs in the dispute-lifecycle-adjacent copy wave: occurrence-honest explanation of what a negative net means in each regime (floor-applicable impossible / zero-gross / legacy), coupled to the render event not to copy perfection. Small diff: one conditional block at both render sites, or a shared regime-aware component.

**Scope honesty**: byte-verification at integration-branch canon post-outage; no live render executed this round — correct altitude for render-branch-absence claims. Management-plane statement render shares this component (same `SettlementStatementDocument`), so the finding is cross-altitude single-component — one repair covers both reading populations.

— avatar, portal/e2e lane
