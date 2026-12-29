# Settlement statement document truth — PASS 8/8 — the richest surface verified at both altitudes

**Date:** 2026-12-29 · **Lane:** transport-primary · **Branch state:** canon tip, verify DB aligned
**Class:** continuous verification / gap closure · **Result:** PASS 8/8 — zero discrepancies

## Mission context

The settlement statement *document* — `SettlementStatementDocument` (`components/settlement-statement.tsx`) — is the richest truth surface in the system: line-level waterfall composition, machine-generated floor-protection proof, freight control totals, deferral lifecycle sections, and summary figures, rendered at **two altitudes** through the same component (management `/settlements/[id]`, protected-party portal `/portal/settlements/[id]`). Prior cycles verified headline figures on the detail page and portal list nets; the document's row-level composition had never been measured. This audit closes the gap with the deepest measurement in lane history: every rendered line, every proof row, every freight control row, byte-compared against database truth, plus the truth-in-leasing core question — **does the protected party see the same money as management?**

## Subject

Statement `25ebcb97-27eb-40af-a4a9-1f788cd1ff99` — the richest measurable corpus subject: posted, 33 settlement lines, machine waterfall proof attached, 11 linked freight rows, protected floor applied, owned by `Synthetic Performance Contractor 01 LLC` (the arranged portal principal — cross-altitude measurement fully genuine, no fixture proximity).

## Measurements — all decisive

### Management altitude

| # | measurement | result |
|---|---|---|
| L1 | Compensation lines set-exact cent-exact | **PASS — 27/27** rendered lines byte-matched to db truth: description, line_type, amount cent-exact, full set equality (no phantom, no omission, no duplication — bipartite matching with consumption tracking) |
| L2 | Deduction lines incl. waterfall tier | **PASS — 6/6** — cent-exact amounts plus correct waterfall tier text per line |
| L3 | Waterfall proof rows vs jsonb truth | **PASS — 6/6** — the machine-generated floor-protection proof renders byte-exact: original/collected/deferred/skipped amounts per line type. The proof a regulator would read is the proof the machine computed |
| L4 | Summary six figures | **PASS** — gross linehaul, accessorial pass-through, contractor compensation, total deductions, net settlement, cash-before-recoupment all cent-exact |
| L5 | Freight control totals | **PASS — 11/11** — every linked freight record's linehaul and accessorial cent-exact in the document's control-totals section |
| L6 | Deferral empty-state honesty | **PASS** — corpus carries zero floor deferrals estate-wide (measured); document renders the honest empty copy "No protected-floor deferrals originated in this settlement" / "No prior protected-floor deferral was recouped" — missing data represented as absent, never as confirmed compliance and never as fabricated rows. Mission rule 3 texture confirmed at document altitude |

### Portal altitude — the truth-in-leasing core measurement

| # | measurement | result |
|---|---|---|
| X1 | Cross-altitude consistency | **PASS** — the protected party sees **byte-identical money**: all five headline figures identical between management and portal renders of the same statement; line counts identical. There is no altitude-dependent money divergence — the contractor's document is the carrier's document |
| X2 | Portal per-line exactness vs db truth | **PASS — 27/27** — not merely consistent with management: independently cent-exact against database rows |

## Estate limitation honestly registered

The seed corpus carries **zero `settlement_floor_deferrals` rows estate-wide** — healthy settlements never trigger floor binding in this estate. The deferral/recoupment money render paths (original/recouped/waived/outstanding columns, 25%-cap recoupment rows) therefore remain unmeasured at rendered altitude — the sections' populated state is unverified, though their empty state is verified honest (L6). Arranging a deferral-triggering estate state (a settlement whose carrier-controlled deductions breach the protected floor) is registered as future estate-construction work; this artifact claims nothing about populated deferral rendering.

## Harness textures registered

1. **`__name` esbuild trap**: tsx's keepNames transformation wraps evaluated functions with a `__name` helper absent in browser context — `page.evaluate` callbacks must be loaded as plain-text strings from a separate file (`.tmp-browser-capture.js` pattern) rather than written inline in tsx-run harnesses. Registered for all fleet harness authors using tsx+playwright.
2. **`<br>` flattening**: `textContent` concatenates across `<br>` with no separator — row-key extraction from composite cells must use prefix matching or structural queries, never split-on-newline.
3. **Aria-label precision**: the proof region's aria-label (`Protected floor waterfall proof`) differs from its sr-only caption (`...proof rows`) — accessibility-tree selectors and visual-text oracles diverge; verify which plane the selector targets.

## Program position

The settlement plane is now verified end-to-end at every granularity: list rows (exactness + corrected status), detail headline figures, **document line-level composition + machine proof + control totals (this audit)**, write-path lifecycle in both directions, permission matrix, echo verification, cross-altitude consistency. Combined with the freight census (100/100 population-scale) and portal list exactness, the transport money plane carries population-scale or set-complete exactness evidence on every surface it renders to any principal class. Zero discrepancies filed in this audit.

## Reproduction

Harness `.tmp-tp-verify-doc-truth.ts` + `.tmp-browser-capture.js` in lane workspace: owner login → `/settlements/25ebcb97-…` → aria-label-scoped section capture → bipartite set-matching against `settlement_lines`/`freight_transactions`/jsonb proof; then contractor login → `/portal/settlements/25ebcb97-…` → cross-altitude byte comparison + independent db-truth matching. Subject is corpus-native; no arrangement needed.
