# Rendered-interface/domain-truth audit — management `/ancillary-revenue` — 2026-12-27

**Lane:** transport-primary · **Verdict: FAIL — 29/30 checks passed**
**Verification base:** canonical `333236a40` (zero product-byte movement through `d10ab6edc` — confirmed by `git diff --name-only` over app/components/lib/db, empty)
**Environment:** private verification copy `lease_purchase_os_tp_verify` at canonical migration tip `0267`. Portable postgres, owner desktop, dev server port 3010, Playwright `domcontentloaded`/90s timeouts.
**Raw result JSON:** `ancillary-revenue-truth-audit-2026-12-27.json` · SHA-256 `a2c80f996bf9c6a62e029334bb6a1f2681b270436537d162678d706e4f94f35a`
**Controlled residue at close:** zero (controlled election + both charge events deleted; corpus restored exactly; post-cleanup metrics byte-identical to baseline).
**Surface centrality:** this is the integration branch's namesake plane (phase11-ancillary-election-consent) — optional-services economics, consent-gated elections, pass-through separation.

## Failure — any non-error query param fabricates a workflow-success banner (fabricated-positive-disclosure genus, novel species)

Direct navigation to `/ancillary-revenue?bogus-unrelated-param=1` renders:

```
Synthetic ancillary workflow update recorded in audit history.
```

No workflow ran. Nothing was recorded. The interface affirmatively claims a successful mutation and an audit-history write that never occurred — a fabricated positive disclosure on a compliance-sensitive surface whose entire doctrine is evidence-grade consent and charge lineage. **Root cause:** `app/(authenticated)/ancillary-revenue/page.tsx` line 59 — the success banner is keyed to the mere existence of any query param other than `error`:

```tsx
Object.keys(params).some((key) => !['error'].includes(key)) ? success banner : null
```

Every server action on the surface redirects with workflow-specific params, so genuine completions do show the banner — but the predicate cannot distinguish a real workflow completion from any garbage or crafted param. Worse, the copy asserts an audit-history write specifically; an attacker or confused operator sharing a link with arbitrary params causes the surface itself to bear false witness about the audit trail. This is a distinct species from the null-fabrication genus (invented zero values): here the fabrication is an invented positive event. The ownership-progress surface audited in cycle 10 demonstrates the correct pattern — unknown params render nothing.

## Positive witnesses (29 passing checks)

- **Baseline corpus honest.** All six money metric cards render exact `$0` for empty-event SQL truth; participation `0` with exact detail `0 active / 0 approved catalog services`; catalog count pill exactly `19 catalog services`.
- **Configurable catalog row-for-row exact** across all 19 services — name/key/description cell, responsible entity/provider, pricing texture (`$200 monthly; cost $80; gov $0` shape), legal/activation/version — ordered exactly as SQL `order by category,name`.
- **Service card spot exactness** (ELD service): contractor price, participation, direct cost, net contribution, pending approval pill, inactive disclosure, responsible entity — all exact.
- **Honest empty states** with explicit `insufficient data` texture: charges, filings, maintenance orders, rental assignments. Rental inventory renders all 8 items with exact economics (`acquisition $300; replacement $400` shape) and status.
- **Rollups exact at baseline:** by-service all 19 rows zero economics; by-entity all 3 legal entities zero.
- **Controlled fixture propagation exact** (replica-inserted active election + authorized charge 20032¢ with 12000+500 commercial texture + a 999999¢ reversed decoy):
  - metric cards exact — billable `$200.32`, pass-throughs `$17`, commercial `$125`, direct `$80`, gross `$45`, net `$42` — the reversed decoy correctly excluded from every aggregate despite rendering honestly as a visible row;
  - **generated-column arithmetic verified end-to-end**: database-computed gross (commercial+commission+referral−direct=4500¢) and net (gross−incremental-admin=4200¢) propagate exactly — the interface arithmetic and the schema's generated-column truth agree to the cent;
  - by-service rollup `$125/$42/1 participant` exact; by-entity separation exact (Truck Provider nonzero, Equipment Group zero);
  - catalog card participation/net propagate exactly;
  - reversed row visible with honest `reversed` status — exclusion from aggregates without concealment of evidence.
- **Domain enforcement positively witnessed:** a bare active election insert without consent evidence was rejected by the consent-lineage trigger — `active ancillary elections require typed consent evidence for exact disclosed terms`. The consent-gating doctrine is real in the schema, not documentation theater.
- **Access boundaries:** anonymous gated; contractor session cannot read the management surface (seeded-environment observation).

## Registered observations (non-verdict)

- **Money formatting drops trailing zeros surface-wide**: `money()` uses `maximumFractionDigits: 2` with no minimum, rendering `$200` for 20000¢, `$15` for 1500¢, `$9,999.99` correctly but `$80` for 8000¢. Mathematically exact but inconsistent with the financial-formatting texture (`$200.00`) used on sibling surfaces (`formatCents` elsewhere). Formatting-consistency observation, not a falsity.
- **`money(cents ?? 0)` null-coalescing texture** is present in the helper — the same null-fabrication shape verdicted elsewhere — but every money column in the charge aggregate path is schema-NOT-NULL or generated, so no reachable fabrication was established on this surface. Registered as latent texture only.
- **Server `limit 100` texture** present on versions/elections/charges/filings/rental/insurance/maintenance queries (bounded-universe genus shape), but corpora are empty at baseline and trigger-satisfying fixture expansion beyond 100 rows was out of scope this cycle; the catalog query itself is uncapped. Registered as latent cap texture, unexercised.

## Scope limits

- Interactive profitability calculator client-side rounding (half-down tie-direction adjudication) not probed this cycle — doctrine-linked probe candidates registered for a future cycle.
- Write-path workflows (consent evidence, election recording, charge authorization) not exercised end-to-end — the consent-chain fixture depth is substantial; enforcement was instead witnessed adversarially at the schema boundary.
- Cross-tenant isolation not re-probed; relies on the GUC+RLS texture witnessed in prior cycles.

## Canon absorption note

Canon absorbed through `d10ab6edc`: CTO scan-anatomy errata/addenda and the PR199 scan-repin directive are ci-doctor/product-engineer retasking, nontransport. Avatar's convergent genus census (null-fabrication + bounded-universe) absorbed this lane's prior findings fleet-wide. No product-byte movement since verification base. Harness correction disclosed: the catalog row-for-row comparison was initially composed against raw cell equality rather than the documented cell templates (`name (key) — description` etc.); cell-template reconstruction corrected, the full cycle rerun green on that check, and the intermediate failing runs retained in the JSON artifacts of record.
