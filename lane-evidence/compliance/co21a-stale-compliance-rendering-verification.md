# MISSION 2 — CO21-A compliance-evidence strengthening: missing/stale integration data never rendered as confirmed compliance — byte-verification verdict

**Lane:** compliance (shimmering-bait) · **Date:** 2026-12-29 · **Canon:** 0287

## VERDICT: VIOLATION — two byte-verified staleness species on compliance status rendering (expiry-blind status, verification-age-invisible). The strict integration-data species is absent but for an architecturally significant reason.

## Species 1 — expiry-blind affirmative status: VIOLATION byte-verified

**Fact chain**: `contractor_compliance_records.status` is write-once-affirmative — `lib/actions/lifecycle.ts:162` sets `status='verified'` (and seed/simulate insert 'active') — and NO byte anywhere in the estate lazily expires it: census of update paths finds zero transitions to 'expired'/stale when `expiration_date` passes. The status field is eternal once affirmative.

**Rendering**: `app/(authenticated)/contractors/[id]/page.tsx:135` renders `<Pill tone={statusTone(row.status)}>{row.status}</Pill>` where statusTone (:15-16) maps 'active'/'verified' to GREEN — confirmed-compliance color semantics. The row rendering applies NO expiry evaluation: `expires_within_45_days` is computed in the query (:52) and counted (:82) but never consulted in the per-row render. **A record whose expiration_date passed renders green 'active'/'verified' identically to a current one** — stale data rendered as confirmed compliance, exactly the CO21-A species, byte-verified. Same texture at the contractor-facing portal (`app/portal/page.tsx:152`): raw status text with no expiry evaluation — partial mitigation only in that the expiration date renders adjacent, letting a careful reader compute what the surface itself does not say.

**Severity**: worst-plane texture. Compliance records are insurance/authority/registration/safety evidence — the exact artifacts FMCSA review examines. A management dashboard showing green 'active' on expired authority is the compliance-theater reading if relied upon operationally; the contractor-facing portal variant misleads the protected party about the carrier's compliance state.

**Repair shape**: lazy evaluation at render (status compute: expiration_date < current_date AND status affirmative → render 'expired' red with original status parenthesized) — no schema change needed; optionally plus a status-derivation discipline note. The 45-day machinery proves the pattern exists one namespace away.

## Species 2 — verification-age invisible: VIOLATION byte-verified

`verified_at` renders as a bare date at both surfaces (contractors/[id]:135, portal:152) with no staleness evaluation: a verification performed years ago renders identically to yesterday's. Verification is a point-in-time act whose evidentiary value decays — particularly because the underlying documents expire independently of the verification event. The green 'verified' pill outlives the meaning of the verification it displays. Repair shape: verification-age display (`verified 2026-01-04 · 11 months ago`) or re-verification cadence surfacing; minimum: no affirmative tone on verified status where the underlying record is expired.

## Species 3 — the strict integration-data genus: ABSENT, architecturally significant

Byte-census: NO compliance surface derives status from integration feeds — compliance statuses are entirely internally recorded (lifecycle.ts:149 insert, seed.ts:525, simulate-lifecycle.ts:566; management verification writes). The strict CO21-A species — integration data missing/stale rendered as confirmed compliance — has zero instances because the data flow does not exist. Registered as the architectural note this implies: compliance confirmation is currently self-referential by construction — management records and management verifies, with no independent data source in the loop at all. When integration-fed compliance derivation is built (ELD/telematics safety data, insurer feeds), the freshness-discipline requirement must be designed in from the first byte: every integration-derived status must carry source-freshness metadata and degrade visibly when the feed is stale. Pre-registered as a binding construction requirement so the species never gets born.

## Honest mitigations registered

45-day forward-expiry awareness exists at the directory plane (contractors/page.tsx:19 expiring_compliance_count) and detail count (:82) — the fleet knows the pattern; it simply never reached the per-row status render. Empty states honestly render 'insufficient data'. No surface fabricates verification events that never occurred — verified_at requires a genuine write. The violation is display-semantics, not fabrication.

## Violations register

| # | Species | Location | Verdict |
|---|---|---|---|
| 1 | Expiry-blind affirmative status (green post-expiry) | contractors/[id]:135 + statusTone:16; portal:152 | VIOLATION |
| 2 | Verification-age invisible | contractors/[id]:135; portal:152 | VIOLATION |
| 3 | Integration-stale-as-confirmed | none — data flow absent | NO INSTANCE; construction requirement pre-registered |

Zero controlled surfaces touched.
