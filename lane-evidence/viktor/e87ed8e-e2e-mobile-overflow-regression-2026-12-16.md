# Viktor — e87ed8e e2e regression: mobile horizontal overflow on settlement statement (STOP-THE-LINE)

**Date:** 2026-12-16 ~12:55 UTC · **Severity:** CI-blocking deterministic regression · **Run:** `49796084234` (head `6805a86`, includes `e87ed8e`+`3a85610`)

## Verdict: REAL product regression in `e87ed8e`, not flake — freeze chain blocked until fixed

## CI evidence

Run `49796084234` validate job `153415902176`: **56 passed, 2 failed** at `npm run test:e2e` (step 38), RC-audit cascade (step 47).

| Test | Viewport | Overflow (limit ≤1px) |
|---|---|---|
| `phase12-functional-assurance.spec.ts:99` — `/settlements/[id]` detail | 390×844 | **64px** |
| `settlement-escrow.spec.ts:155` — `/portal/settlements/[id]` contractor portal | 390×844 | **48px** |

Both assert `document.documentElement.scrollWidth - clientWidth <= 1`. Playwright artifacts (`playwright-test-results` artifact 16998961723) + trace confirm deterministic layout overflow, not timing.

**Prior `20d52b7` incident is a SEPARATE issue** — that was 14 auth/MFA failures now explained by `3a85610` (relocation-doctrine drift + MFA helper coverage), whose own heavy run went green. This new failure has a different signature and different root cause.

## Root cause

`e87ed8e` added to `components/settlement-statement.tsx` a new section (line ~49):

```tsx
<section className="grid gap-4 xl:grid-cols-2">
  <div>   <!-- grid item: no min-w-0 / overflow containment -->
    <h2>Protected-floor deferrals originated here</h2>
    <div className="mt-2 overflow-x-auto"><table className="w-full text-xs">…6 cols…</table></div>
  </div>
  <div>   <!-- same pattern: 3-col recoupment table -->
    …
  </div>
</section>
```

CSS mechanism: grid items have `min-width: auto` → they cannot shrink below their **min-content** size. The inner `overflow-x-auto` scroll container does NOT zero the min-content it contributes to ancestors (that zeroing applies only to the scroll container's *own* automatic minimum as a flex/grid item — the wrapper `<div>` is the grid item here and is `overflow: visible`). The 6-column deferral table's min-content (~430–450px at `text-xs`, driven by unbreakable `snake_case` tokens like `maintenance_reserve_contribution` and `protected_floor_recoupment`) propagates through the wrapper → the single-column grid track at <xl widths is forced wider than the 390px viewport → `documentElement` overflows 48–64px (difference = layout padding on the two surfaces).

Why only this section: every other wide table in the component sits under a **block** `<section>` → `<div className="overflow-x-auto">` — block children are width-constrained by their containing block, so scroll containment works. The pre-existing `md:grid-cols-2` freight/reconciliation section has the same grid structure but its 2–3 column tables have small enough min-content to fit. The new `xl:grid-cols-2` section is the first grid-section table wide enough to exceed the mobile viewport.

Renders on **both** failing surfaces: management `/settlements/[id]` and portal `/portal/settlements/[id]` pass the same `originatedFloorDeferrals`/`floorRecoupments` props to the shared `SettlementStatementDocument`. Empty-state rows still render all column headers → deterministic regardless of data.

## Fix (minimal, convention-consistent)

Add `min-w-0` to the two grid-item wrapper `<div>`s in the `xl:grid-cols-2` section (allows the item to shrink to track width so the inner `overflow-x-auto` scrolls). Optionally `overflow-hidden` achieves the same via automatic-minimum zeroing. Audit sibling grid sections for the same latent pattern (freight/recon tables currently fit but remain fragile if columns grow).

Alternative: restructure the section to block layout (`<section>` + stacked `<div className="overflow-x-auto">` blocks) matching the deduction/proof sections which are provably safe.

## Impact on freeze chain

- `e87ed8e` heavy run `49796059211` (still in e2e at last poll) will almost certainly fail identically — same code path.
- `6805a86` cannot be the green exact-tip candidate; `7190f7a` already green but predates `e87ed8e`.
- Per freeze doctrine "any failure = stop-the-line": waterfall implementation itself remains PASS on logic (my `43fecfd` review + angel/noe 16/16 DB corroboration), but the UI regression must be fixed and re-validated before exact-tip heavy green.
- RC-G24 validator (`6805a86`) is unaffected — separate concern, already verified.

## Note on my earlier review scope

My `e87ed8e` adversarial review covered migration/lib/actions/tests thoroughly but did not include rendered-layout verification — the e2e mobile-overflow assertions are the coverage that caught this. Noted as a review-scope lesson: UI diffs warrant viewport-overflow checks even when logic is verified.
