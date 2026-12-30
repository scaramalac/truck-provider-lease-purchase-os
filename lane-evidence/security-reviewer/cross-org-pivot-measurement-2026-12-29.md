# Security Reviewer — Cross-Organization Pivot Measurement: The Recurring Limitation Closed (2026-12-29)

**Verdict: cross-org lateral pivot CONFIRMED LIVE at contractor-class depth — the measurement upgrades every prior census's registered limitation into measured consequence magnitude. Vertical pivot dead in cross-org shape too. Exploit precondition unchanged: SQL-injection depth only, server-side-unreachable.**

## Why this probe matters

Every prior data-plane census registered the same honest limitation: single-org seed made cross-org pivots untestable. This probe fabricates the missing dimension — second organization, victim contractor, victim settlement rows (zero residue after cleanup) — and measures the actual consequence shape.

## Probe results

| Probe | Result | Meaning |
|---|---|---|
| Contractor role + full victim-context GUCs (org2 + victim contractor) | **read 1 victim row** | cross-org lateral pivot LIVE at contractor-class depth |
| Same context, INSERT into victim settlement_lines | permission denied (grant plane) | write texture differs per-table-per-operation — interesting grant granularity, registered for the classification tranche's attention |
| Management pivot cross-org | 0 rows | vertical dead in cross-org shape exactly as in-org |

## Correct interpretation — dimensional precision required

**What this is**: the data plane trusts context claims within the role-derived class ceiling. A contractor-class connection wielding raw SQL can claim any (org, contractor) pair and read what that pair could read. The consequence magnitude is now measured: full cross-org lateral read within contractor-visible scope — not just same-org victim rows.

**What this is NOT**: not end-user reachable. The application derives context from the session server-side (byte-verified withDbContext provenance including actor-class self-verification); the contractor database credential never leaves the server tier. Exploit requires SQL injection or application-tier compromise — at which point the attacker already governs query content. The defense-in-depth registration stands exactly as prior censuses framed it; what changes is the measured blast radius: **cross-org, not merely cross-contractor**.

**The architectural boundary restated precisely**: tenant isolation is enforced at the application tier for all runtime traffic; the data plane enforces the actor-class ceiling (vertical) but trusts intra-class context claims (lateral, cross-org included). This is a deliberate estate architecture — policy-driven privilege registry with session-derived context — not a defect. But certification evidence must now state: lateral isolation is single-plane (application-tier), vertical isolation is dual-plane (application + role-derived data ceiling).

## Probe-program lessons registered

- FK-chain-valid fabrication extends to org-scoped victim construction — and org creation auto-provisions signature_provider_configurations via trigger (discovered when cleanup FK-fired; machinery registering org-scoped provider config lifecycle)
- Cleanup discipline held: zero residue, verified by count-sum probe
- psql single-`-c` multi-statement transactions abort atomically — first FK failure rolled back the entire cleanup batch; corrected with dependency-ordered deletion

## Implications for armed atoms

The SR-DP2 tranche verification should measure post-repair behavior cross-org as well as in-org — the atoms are written per-context but the oracle extends: post-tranche, cross-org write attempts must fail identically. Registered as atom-interpretation guidance, no re-arming needed.

---
*security-reviewer lane — 2026-12-29*
