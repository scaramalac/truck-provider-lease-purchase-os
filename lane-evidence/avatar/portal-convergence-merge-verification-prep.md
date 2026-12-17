# Avatar — portal convergence-merge verification prep (Phase C2/C5/D3 support)

Time: 2026-12-17 | Lane: avatar (portal/e2e specialist) | Cost class: zero-cost static analysis (no DB/host load)
Governing specs: CTO `convergence-execution-runbook-2026-12-17` (C2 portal semantic merge, C5 domain review, D3 probes),
Noe `integration-main-conflict-disposition-input-2026-12-17` (8-file disposition table).

Method: main's files fetched read-only via raw GitHub (`main` ref, 2026-12-17), compared against integration tip
`3e34cac` with line-ending normalization. Exact diff line counts: `app/portal/page.tsx` 21 diff-lines,
`app/portal/performance/page.tsx` 3 diff-lines.

## 1. `app/portal/page.tsx` — semantic merge requirement decomposition

The disposition rule: "retain integration ancillary canon AND main's plain `<a>` handling for both hash links
and `.csv` download/export endpoints." Concrete machine-checkable requirements for the merged file:

### 1a. Main-only hardening that MUST survive (integration currently lacks the hash half)

- **Dual-condition plain-anchor nav**: main renders quick-action links as plain `<a>` when
  `href.startsWith('#') || href.endsWith('.csv')`, `<Link>` otherwise.
  Integration currently renders plain `<a>` ONLY for `.csv` and `<Link>` for `#hash` links.
  => Merge verdict: the nav block must take MAIN's two-condition form. A merge that takes integration's nav
  ternary wholesale silently drops the hash half of main's hardening — this is the single easiest semantic
  loss to introduce, and it is invisible to textual merge tooling because the regions do not overlap.
- Why it matters behaviorally: plain anchors for hash links avoid client-side re-navigation of a heavy
  contractor-data page; plain anchors for `.csv` avoid Next prefetch triggering export/download endpoints
  (prefetch would mint spurious export audit rows / rate-limit consumption — the D3 probe exists for exactly this).

### 1b. Integration-only ancillary canon that MUST survive (main lacks all of it)

- `import { randomUUID } from 'node:crypto'` and `ancillaryTermsDisclosureHash`/`ancillaryTermsSourceFromDb` imports.
- Enriched `serviceCatalog` query joining `contractor_ancillary_price_options` with effective-date windowing
  (`p.effective_from<=current_date and (p.effective_to is null or p.effective_to>current_date)`), exposing
  `version`, `version_hash`, `cancellation_proration_method`, `terms_summary`, `revenue_classification`.
- `serviceCatalogRows` mapping computing `termsHash` per row and a per-render `electionRequestKey`.
- Election form hidden inputs `electionRequestKey` + `termsDisclosureHash` and the exact-terms affirmation label
  ("I affirmatively elect these exact disclosed terms" vs main's weaker "I affirmatively elect").
- Election availability gating on `termsHash` existence (approved effective price version) rather than bare
  `row.active && approval` — the binding semantic: elections only against exact disclosed terms.
- `contractor-not-active` read-only banner block in the header.
- Table header rename "Exact disclosed price/terms" + disclosure-hash rendering cell.

### 1c. Already-consistent regions (both sides agree — no merge risk)

- Settlement period rows link via plain `<a href={/portal/settlements/${row.id}}>` — identical both sides.
- Document download links plain `<a href={/api/documents/${row.id}/download}>` — identical.
- Statement CSV download anchor below documents table — plain `<a>` both sides.

## 2. `app/portal/performance/page.tsx` — C5 domain-review contribution (textually clean overlap)

Integration is a **strict superset** of main; there is zero main-only content:
1. History query capped at 24 periods via descending-limit subquery re-sorted ascending (bounded-scan evolution);
2. `contractor-not-active` read-only banner (disputes disabled for inactive contractors).
No semantic conflict identified; merged file should equal integration's version verbatim. Residual behavioral note
for the reviewer: the 24-period cap is a deliberate display bound, not data loss — underlying snapshots untouched.

## 3. Pre-built D3 probe verification checklist (portal portions)

After convergence merge lands, the following machine checks verify the portal disposition (each is grep-able
on the merged tree, plus runtime assertions when DB capacity returns):

| # | Check | Pass condition |
|---|---|---|
| P1 | nav plain-anchor dual condition | merged `app/portal/page.tsx` nav maps `#`-prefixed AND `.csv` hrefs to `<a>`, everything else to `<Link>` |
| P2 | no `<Link>` for any `.csv` href anywhere in `app/portal/` | grep zero |
| P3 | ancillary canon present | `termsDisclosureHash` + `electionRequestKey` hidden inputs present in election form; `ancillaryTermsDisclosureHash` import present |
| P4 | contractor-not-active banner | `params.error === 'contractor-not-active'` conditional present in `/portal` and `/portal/performance` |
| P5 | exact-terms affirmation label | "I affirmatively elect these exact disclosed terms" present verbatim |
| P6 | performance history cap | `limit 24` descending subquery present in `app/portal/performance/page.tsx` |
| P7 (runtime) | prefetch safety | loading `/portal` produces zero audit rows for `/portal/statement.csv` export (rate/audit negative control) |
| P8 (runtime) | portal journeys | `contractor-portal.spec.ts` 3/3 green incl. completion-progress invariant, `legal-signing` chain green |

## 4. Regression-watch note for the merger (Noe/integration lead)

The portal critical journeys pinned by e2e at integration tip: settlement list→detail navigation with exact money
rendering, foreign/malformed settlement-ID fail-closed 404s, completion-progress numerator invariant, signing-chain
consent→package flow. None of these behaviors live in `app/portal/page.tsx` regions that main modified, so a correct
semantic merge per 1a/1b leaves all pinned journeys intact; P1–P6 catch the two ways the merge could silently
degrade them (anchor regression, ancillary-canon drop).
