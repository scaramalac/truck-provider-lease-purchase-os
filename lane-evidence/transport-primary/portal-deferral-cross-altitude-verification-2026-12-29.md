# Portal populated-deferral cross-altitude verification — PASS 4/4 — the truth-in-leasing apex measurement

**Date:** 2026-12-29 · **Lane:** transport-primary · **Branch state:** canon tip, verify DB aligned
**Class:** continuous verification / registered-remainder discharge · **Result:** PASS 4/4 — zero discrepancies

## Mission context

Yesterday's lifecycle audit registered exactly one remainder: portal cross-altitude measurement of the populated deferral — *the protected party seeing their own carryforward debt*. This is the apex measurement of the truth-in-leasing mission: the deferral is the mechanism by which deductions that breach the weekly protected floor become documented carryforward debt owed by the contractor — the single most consequential money fact a lease-purchase driver can be shown. If any rendered number in the system must be exact to the protected party, it is this one. Arranged credentials for `synthetic.contractor1` (portal principal of Synthetic Contractor 1 LLC, owner of the lifecycle-posted statement) and measured.

## Measurements — all decisive

| # | measurement | result |
|---|---|---|
| P1 | Portal populated deferral cent-exact | **PASS** — the protected party sees their own carryforward debt byte-exact: original `$1,000.00` / recouped `$0.00` / waived `$0.00` / outstanding `$1,000.00`, matching the actor-scoped open-balances truth exactly |
| P2 | Cross-altitude consistency | **PASS** — deferral row byte-identical between management and portal renders of the same statement; net settlement `$10,413.98` identical at both altitudes. The carrier and the contractor read the same debt, the same money |
| P3 | Portal statement truth | **PASS** — net cent-exact vs database; compensation line count true (3/3) |
| P4 | Cross-contractor isolation | **PASS** — `synthetic.performance.contractor1` (a different contractor) cannot render the document at all — the foreign principal hitting the same URL sees nothing. Carryforward debt is visible to exactly the party who owes it and the carrier — no one else |

## Texture worth canonizing

**The deferral disclosure is honest about its own nature.** The rendered row carries the description text verbatim (`trailer_rental` source type, dispute status `not_disputed`) — the contractor is not shown a bare number but a documented, attributable, dispute-status-bearing debt record. This matches the enforcement-plane doctrine verified two cycles ago: deferrals require description and documented contractual basis at insertion (P4 of the enforcement matrix) — and here that mandate pays off at render altitude: there is no such thing as an undocumented carryforward debt anywhere in the system, because the data plane refuses to hold one and the render plane faithfully shows what the data plane holds.

## Program position — the deferral plane is verification-complete

Across three consecutive cycles, the protected-floor carryforward plane went from entirely unmeasured to the most thoroughly verified money surface in the system:

1. **Enforcement plane** (7/7): fabrication refused — finality freeze, canonical tier mapping, reserve-species exclusion, documentation mandate, lineage integrity, append-only — with positive-control admission proof
2. **Management render plane** (lifecycle audit): populated columns cent-exact, derivation arithmetic exact, empty↔populated state honesty in both directions; lifecycle itself executed genuinely through the UI with three-way SoD
3. **Protected-party render plane** (this audit): the contractor sees their own debt cent-exact, byte-consistent with management altitude, isolated from all other principals

Combined with the actor-scoped view gating verified at the oracle layer (contractors scoped to own rows even at raw SQL), the carryforward-debt plane exhibits defense in depth at every altitude: admission, enforcement, derivation, render, isolation.

## Harness texture registered

Contractor-first-login timing: the c1 login failure in the first harness run was replay-timing texture (login OTP windows interact across rapid multi-principal harness sequences), confirmed by direct probe — same rotation discipline as management principals, no product anomaly. The correct multi-principal harness shape is rotation wait before *every* principal login, not just the first.

## Reproduction

Harness `.tmp-tp-portal-deferral.ts`; credential arrangement `.tmp-arrange-c1.ts` / `.tmp-arrange-pc1.ts` (idempotent, required each session — `/tmp` is cleaned between host cycles). Subject: statement `8685871c-65e9-47d2-8a71-ba34be6c4c0c` (posted through genuine lifecycle 2026-12-29), deferral `bbbbbbb1-0000-4000-8000-000000000001` (arranged positive-control row).
