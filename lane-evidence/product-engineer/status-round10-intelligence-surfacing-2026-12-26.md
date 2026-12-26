# product-engineer — round-10 assignment 2: intelligence surfacing read-only management views

**Status: implemented, mutation-verified, rendered-interface-verified, PR #188 in gate.**

## Deliverable

Eight surfaces under `app/(authenticated)/intelligence/` — index plus per-plane views for
safety, profitability, maintenance, cross-plane reconciliation, fuel, compliance, dispatch —
plus `lib/intelligence/surfacing/classification-tone.ts` (the single logic-bearing
presentation boundary), `lib/intelligence/synthetic/fixtures.ts` (deterministic synthetic
inputs), `components/intelligence/surface.tsx` (pure formatting), and
`tests/unit/intelligence-surfacing.test.ts` (19 pins). Branch `feat/intelligence-surfacing`.

## Assignment conformance

- Pure projection of read-model output — zero recomputation in the UI plane. Pages invoke
  the canon read-model functions directly and render output verbatim.
- Zero mutation paths — verified in the rendered DOM (no forms or write endpoints on any
  surface), not just by construction.
- UNKNOWN/unattributable positions render as explicit loud unknowns, never favorable:
  unknown-family kinds map red and unfavorable; green reachable only through the narrow
  attested-clean terminal shapes; unrecognized future kinds default to loudest explicit
  unknown (forward-safe).
- Synthetic data exclusively — fixed reference instant, deterministic fixtures. The
  collective scenario deliberately exercises diverse terminal shapes (attention, nominal,
  unknown-position, capped composite) so the unknown-rendering security property is
  demonstrably rendered rather than assumed.
- Rendered-interface verification per owner directive: real browser, owner login with TOTP
  MFA against the lane-isolated verify database, 29/29 rendered pins green — including
  byte-exact explicit-unknown rendering on the fuel surface and zero mutation forms in
  every rendered DOM. Screenshots retained in-lane.

## Verification record

- 19/19 unit pins green; scoped strict-tsc (extends repo tsconfig) clean pre-push.
- Mutation battery 5/5 killed: unknown-to-green laundering, forward-safe default inversion,
  favorable-flag flip, unattributable-cost laundering, expiry-unattested severity
  laundering. Pristine byte-verified post-battery.
- 29/29 rendered-interface pins green in a real browser over authenticated surfaces.

## Self-check events registered honestly

1. The synthetic profitability fixture initially omitted the documented contractual basis
   for a reserve contribution; the settlement engine correctly REFUSED it (application
   error surface). Canon integrity control working as designed — fixture repaired, never
   the control.
2. Verification-environment decode: the lane verify DB seed had errored mid-run in a prior
   era, leaving residue credentials; repaired verification-scope state directly on the
   lane-isolated database (never the fleet-shared one). TOTP login exercised the real MFA
   path — no bypass used, though one exists for preview-demo contexts.

## Host note

The lane working tree at product-engineer was found in a stale transplant-era state (6831
commits behind, conflicted index) whose entire payload has long since landed through proper
rounds. Round-10 work proceeded in a clean worktree at integration tip; the stale tree was
left untouched (non-destructive posture) and can be reset when convenient.
