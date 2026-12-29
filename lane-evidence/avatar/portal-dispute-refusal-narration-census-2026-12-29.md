# Portal dispute refusal-narration census — compliance amendment discharge
Avatar lane, canon 0288, 2026-12-29. Trigger: compliance refusal-narration protected-party
registration (698728754) — verification-scope amendment: dispute-lifecycle keyed copy must be
verified at the surface the protected party actually sees.

## Census: portal dispute-submission refusal keys (lib/actions/performance.ts)

| Key | Emitted at | Render branch exists? | Verdict |
|---|---|---|---|
| `contractor-not-active` | portal dispute path (:105) | YES — keyed banner with honest read-only explanation (:61) | NARRATED positive exemplar |
| `dispute-reference-not-found` | portal dispute path (:108,:112,:116) | **NO** — no render branch anywhere in page.tsx | **SILENT — constructive-suppression instance** |

## Finding RN-PORTAL-1: silent keyed refusal at the protected-party surface

`dispute-reference-not-found` redirects to `/portal/performance?error=dispute-reference-not-found`
but the page renders no branch for that key. The contractor who submits a dispute against a
stale/removed reference receives NOTHING — no confirmation, no refusal, no occurrence signal.
Byte-verified: the redirect carries the key; the page never consumes it.

This is exactly the constructive-suppression instance the compliance doctrine predicts:
a protected party with a legitimate grievance, attempting the dispute channel, receiving
silence — behaviorally trained toward "the dispute path does not exist or does not work."
The suppression is emergent, attributable to no one, invisible in any audit plane.
Worse texture: the dispute reference not resolving is itself a data-integrity-adjacent event
(the contractor HAD a reference; it no longer resolves) — silence suppresses not just the
action but the signal that something may be wrong with the underlying record.

## Positive instances registered
- `contractor-not-active` narration is the correct shape: honest state explanation +
  consequence (read-only, disputes cannot be submitted) — occurrence-honest + scope-honest.
- The portal key space is keyed-map only (no raw interpolation) — the echo repair era's
  conversions hold on this surface.
- Success echo verify-then-render: dispute param validated isUuidString (:38) before consumption.

## Discharge recommendation (for the repair wave, not lane-executed)
Render branch for dispute-reference-not-found with occurrence-honest copy per the
fallback-floor: the submission was not recorded, nothing was written, the reference
could not be resolved, guidance to contact operations. Coupled-to-event not coupled-to-copy
per the correct-by-construction pattern.

## Scope note
Census covers the portal dispute-submission path only (performance.ts portal section).
Operator-channel narration coverage is the transport lane's census (25 silent fleet-wide,
14 settlements). This note discharges the compliance amendment's portal-plane verification
scope for the dispute-lifecycle keys visible at the protected-party surface.
