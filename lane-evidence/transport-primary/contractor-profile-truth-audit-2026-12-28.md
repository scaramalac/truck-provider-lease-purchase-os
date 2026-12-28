# Contractor-profile truth audit — the per-protected-party management plane is exact

**Date**: 2026-12-28
**Lane**: transport-primary
**Subject**: `/contractors/[id]` — the deepest composite per-contractor truth plane in the management interface (six metric cards, eight tabbed sections spanning settlements, escrow, ownership progress, compliance, services, documents, disputes, lifecycle)
**Verdict**: **PASS — 17/17, first execution, zero harness corrections**

## Design

Subject: Synthetic Contractor 1 (`e94011c5`) — the verify estate's richest per-contractor corpus (1 settlement incl. the tripwire positive-control draft, 1 escrow account with 3 txns, 1 purchase schedule with 1 payment). Every rendered money figure byte-compared against independently computed truth: escrow balances re-derived from transaction effects, ownership progress recomputed from schedule and payment aggregates.

## Measurements — all exact

| Plane | Evidence |
|---|---|
| Latest net settlement metric | `$10,413.98` cent-exact vs truth |
| Settlement row (financial tab) | gross/compensation/deductions/net all four cent-exact (`$12,500.00`/`$10,875.00`/`$461.02`/`$10,413.98`) |
| Escrow principal/interest | re-derived `$10,000.00`/`$0.00` byte-match; all 3 txn amounts exact |
| Principal reduced | `$641.02` exact; progress `1%` matches recomputation; composition `${paid} of ${financed}` exact at `$50,000.00` financed |
| Payment rows | amount/principal/financing-income/fee decomposition exact |

## Honesty textures byte-verified — the strongest disclosure density measured on any surface

1. **"contractual progress; not vested equity"** — the principal-reduction metric carries the exact truth-in-leasing disclosure: payment progress is not ownership equity. This is the regulatory heartland texture rendered natively.
2. **"Payment progress only; not represented as legally vested ownership equity unless approved transaction structure supports it"** — the ownership section header repeats the disclosure in stronger form.
3. **"no missing earnings are fabricated"** — the settlement history subtitle is *meta-honest*: it names the fabrication genus the surface refuses.
4. **Permission-tiering with honest restriction copy** — restricted sections render "restricted for this role" disclosures rather than hiding or fabricating; the tier boundary is visible and truthful.
5. **Money decomposition discipline** — "Principal, financing income and fees remain decomposed"; "Contractor-owned principal and interest effects remain separated" — the structural separations the money truth depends on are rendered as first-class copy.
6. Empty states use "insufficient data" texture rather than zero-fabrication throughout.

## Negative probes

- `?tab=bogus-probe-tab` — renders no section content, zero echo of the probe string (tab selection is a fixed-key navigation param, correctly silent for unknown keys)
- Nonexistent contractor uuid — genuine 404 content, zero synthetic fallback
- Unauthenticated — gated to login, no money truth leakage
- Zero page errors across all tabs

## Hypothesis-arc significance — the attention-shape sharpening

This surface is a **composite management-plane interface** — the plane category where the falsification genus concentrated — yet it is perfectly truthful. The discriminator is now precise: the genus never lived in *composite* or *management* planes as such. It lived in **cross-entity operational list planes** — surfaces that survey the fleet. Every **per-party plane** — surfaces that present one protected party's own state, whether to the party (portal dashboard PASS) or to management about the party (this audit PASS) — is exact. The attention-shape hypothesis sharpens: truth survives where a *specific protected party's interests are the organizing subject*; fabrication concentrated where no individual party's state is at stake (fleet-wide operational lists) and where enforcement attention hadn't yet arrived.

## Scope limits disclosed

- Caps untestable: the surface caps histories at 10–300 rows with slice-rendering (`escrowTransactions.slice(0, 20)` of a 300-cap query, zero disclosure) — construction-present boundedness, but at corpus cardinalities (max 3 rows) no falsification is measurable. Per-contractor history cardinalities make saturation unrealistic in practice; registered as observation not finding.
- Restricted-tier rendering not behaviorally tested (owner session has all permissions) — the restriction copy is byte-verified truthful but the tier-gate behavior awaits a limited-permission persona.
- Single-contractor subject; cross-tenant isolation covered by prior directory-level audit.

## Program position

Thirteenth rendered-truth audit in the transport arc. Document planes: PASS ×3. Per-party planes (protected-party audience or subject): PASS ×3 (portal agreements, portal dashboard, contractor profile). Fleet-wide list planes: falsification genus concentrated, now largely repaired with reproducer closure. Money controls: tripwire 15/15. The truth-failure topology is measurement-complete.
