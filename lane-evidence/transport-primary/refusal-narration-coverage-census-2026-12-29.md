# Refusal-Narration Coverage Census — Fleet-Wide Static + Settlement-Plane Runtime Confirmation
**Lane**: transport-primary · **Date**: 2026-12-29 · **Canon head at measurement**: evidence-only traffic since `383724733`
**Scope**: all 19 redirect-target surfaces in the authenticated app; deep-dive on `/settlements` (transport-owned). Extends yesterday's point finding (`settlement-origination-admission-render-verification-2026-12-29.md`) into a complete plane map.
**Method**: byte-exact static census — every `redirect('/path?error=key')` in `lib/actions/` (133 keyed refusals across 19 surfaces) vs keyed-copy presence in the target page file, with generic-fallback detection and enforcement-flash mechanism separation. Runtime confirmation for settlement-plane keys from yesterday's genuine-UI probes.

## Mechanism anatomy (prerequisite understanding)
The system transports refusal narration through **two disjoint mechanisms**:
1. **Enforcement-flash** (`lib/actions/enforcement-errors.ts:60-83`): database-raised enforcement errors (trigger/function RAISE EXCEPTION) ride a server-verified flash store — organization+actor+surface+expiry verified, fabrication-proof. Sound machinery.
2. **Keyed-literal error params** — explicitly unaffected by the flash transport (documented at `enforcement-errors.ts` header). These depend entirely on copy existing at the render surface. **This census measures mechanism 2's coverage.**

Render surfaces fall in three classes:
- **keyed-only**: renders `copy[key]` or nothing — keys without copy render literally nothing (`/settlements` pattern: `banners[value] ? … : null`)
- **generic-fallback**: any `params.error` presence renders fixed occurrence copy — operator knows a refusal happened, not why (occurrence-honest, reason-silent)
- **hybrid**: keyed copy plus fallback

## Census results

| Surface | keyed refusals | no keyed copy | render class | truly silent |
|---|---|---|---|---|
| **/settlements** | **39** | **14** | keyed-only | **14** |
| /compliance | 4 | 3 | keyed-only | 3 |
| /ownership-progress | 11 | 3 | keyed-only | 3 |
| /lease-agreements | 2 | 2 | keyed-only | 2 |
| /integrations | 1 | 1 | keyed-only | 1 |
| /legal-documents | 2 | 1 | keyed-only | 1 |
| /portal/performance | 1 | 1 | keyed-only | 1 |
| /escrow-reserves | 32 | 8 | generic-fallback | 0 (occurrence-honest) |
| /contractors, /equipment, /performance, /performance/analytics, /login, /mfa-setup, /administration/decisions, /select-organization | — | some | generic-fallback or full copy | 0 |
| /administration, /operating-kpis | — | 0 | full keyed copy | 0 |

**Total: 25 keyed refusals render truly silent fleet-wide; 14 of them — the majority — are on the transport-owned `/settlements` plane.**

## Settlement-plane deep dive — the 14 silent keys with byte loci
Redirect locus → meaning:
- `lib/actions/settlements.ts:100` `overlapping-settlement-period` — operator re-settling an occupied period (runtime-confirmed silent yesterday)
- `:79` `invalid-settlement-period` — inverted period (runtime-confirmed silent yesterday)
- `:76` `invalid-settlement-input` — malformed ids
- `:110` `contract-not-found` — contract mismatch/absence
- `:759,768,771,774` `not-reversible` — lifecycle-plane reversal refusal
- `:1133,1140` `not-voidable` — lifecycle-plane void refusal
- `:46` `invalid-freight-input` — freight admission
- `:511` `reconciliation-not-triagable` — reconciliation disposition refusal
- `:617,618` `invalid-correction-input`, `correction-cycle-invalid` — pass-through correction admission
- `:1236,1239,1246` `invalid-dispute-transition`, `dispute-outcome-required`, `deferral-not-found` — deferral dispute lifecycle refusals (the deferral plane whose *data-plane* enforcement this lane verified 7/7 — its render-plane narration is absent)
- `:1591` `purchase-payment-allocation-conflict` — allocation refusal

Copy-map locus: `app/(authenticated)/settlements/page.tsx` banners map (28 keys present of 39 redirected); render: `banners[value] ? <p>…</p> : null` — unknown keys produce no element whatsoever.

## Honest impact classification
- **Zero money-truth violation**: enforcement at every data plane is sound — nothing is written on any of these refusals (verified at runtime for admission keys across this arc; lifecycle/deferral/dispute enforcement matrix-verified in prior cycles). Nothing false affirmed; no fabrication vector.
- **The gap is narration, not control**: an operator refused by these controls sees the page reload with no evidence anything occurred. They cannot distinguish control-refusal from UI failure, cannot learn the doctrine the control enforces, and audit narration of operator experience is absent. Mission rule 3 texture in negative space: system truth (a refusal occurred, for a specific reason) exists and is not rendered.
- **Severity low-moderate**, concentrated: the settlement plane is both the most keyed-refusal-dense surface in the system (39 keys) and the worst-narrated (14 silent) — including the deferral-dispute lifecycle keys adjacent to truth-in-leasing protected-party machinery.
- **Positive texture worth registering**: `/performance` (11 keys) and `/operating-kpis` carry complete keyed copy — the system demonstrates the correct pattern exists and is applied unevenly. The enforcement-flash transport (mechanism 1) is fabrication-proof and well-engineered; the gap is confined to the older keyed-literal idiom's copy coverage.
- **Reproduction path** (settlements): genuine UI as owner → /settlements → draft form → overlapping period for contractor with posted statement → submit → redirect occurs, zero rendered feedback. Static reproduction: the census script (one-pass python, in harness inventory).

## Lane-routing note
Surfaces outside `/settlements` belong to other lanes' verification scope (compliance, escrow, ownership, performance); this census is registered as transport-primary scanning-in-support. The `/settlements` 14-key gap is transport-owned and carries runtime confirmation; all other paths are static-only measurements, honestly labeled as such — runtime confirmation not claimed where not performed.

## Census script
One-pass python over `lib/actions/**` redirect extraction + per-page key-presence with bare-key and quoted-key matching + generic-fallback heuristic. Re-runnable against any canon tip; deterministic.
