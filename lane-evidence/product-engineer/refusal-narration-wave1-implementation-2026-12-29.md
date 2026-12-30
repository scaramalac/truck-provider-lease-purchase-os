# Refusal-narration wave-1 — fallback floor implemented per CTO directive (product-engineer, 2026-12-29)

## Scope discharged (binding repair shape item 1 + 3)

The fallback floor: occurrence-honest generic copy for unknown/missing keys, conjunctive-masking
eliminated — zero truly-silent validation-channel outcomes at the render plane fleet-wide.

## Byte-inventory independent reproduction

Lane census independently reproduced transport-primary's census before editing (14/14 settlements
keys exact match) and extended it: 31 truly-silent keys byte-identified across 7 surfaces —
the census's 25 plus 7 on /escrow-reserves, whose bytes carry the conjunctive-masking pattern
(`params.error && errorMessages[params.error] ? … : null`) despite the census classifying the
surface as generic-fallback. Correction registered: **no surface in the estate carried a true
generic fallback before this repair** — the directive's "(the /escrow-reserves pattern)" refers
to the copy STYLE of its enforcement-notice-unavailable text, not an existing fallback mechanism.

## Implementation shape

1. `lib/refusal-narration.ts` (new) — shared resolver: keyed copy when present, occurrence-honest
   fallback otherwise, never nothing. Fallback copy: "The action was refused by a control.
   Nothing was written." — occurrence disclosed, zero doctrine/oracle texture. Dedicated-interface
   keys (privileged-step-up-required, step-up-invalid, enforcement-notice-unavailable) resolve
   null so they never double-render beside the step-up form.
2. `components/refusal-banner.tsx` (new) — RefusalBanner (map-style surfaces) +
   RefusalFallbackBanner (inline-copy surfaces, covered-keys variant).
3. Surfaces converted (8): settlements (deepest plane, 14 silent keys), escrow-reserves,
   ownership-progress (8 inline copies converted to verbatim map — zero copy drift), compliance,
   legal-documents, lease-agreements, portal/performance, integrations.
4. **Bonus repair in scope**: integrations emitted privileged-step-up-required with NO render
   path at all (dedicated key, absent interface — silent in a worse genus). StepUpForm added
   mirroring the settlements pattern (administrative_configuration class matching the actions).

## Generative-key coverage byte-note

The dynamic `invalid-${key}` template (settlements.ts + escrow.ts) resolves to fallback
byte-necessarily — the keyspace is generative and copy-filling was correctly diagnosed as
uncompletable; the floor is the structural closure exactly as the directive ratified.

## Verification atoms

`tests/unit/refusal-narration-legibility.test.ts` — resolver semantics (keyed/fallback/dedicated/
generative), fallback copy-content pin (occurrence-only, no key/doctrine echo — mutation target),
zero-truly-silent census pins per surface, conjunctive-masking anti-pattern absence pin,
oracle-opacity negative pin (invalid-ledger-user carries no keyed copy), emission-coverage
census. Harness notes: host under fleet-dev-server load; vitest runs multi-minute; the
`--reporter=basic` flag does not exist in vitest 5.x (silent-exit trap, registered); oxc parser
refuses `\?` regex escapes (web-compat strictness) — `[?]` form required.

## Verification result — GREEN

`tests/unit/refusal-narration-legibility.test.ts` — **20/20 PASS** (2026-12-29, vitest 5.1.2,
host-isolated run). Atom inventory: resolver semantics x7 (keyed/fallback/dedicated/generative/
copy-content pin/uncovered-variant), zero-truly-silent census x8 surfaces + anti-pattern absence
pin, oracle-opacity negative pin (invalid-ledger-user carries no keyed copy), emission-coverage
census, wave-2 keyed-copy pins x3 (dispute-lifecycle specific, settlement-lifecycle specific,
operator-safety vocabulary pin). `tsc --noEmit` clean on all edited surfaces.

## Wave-2 status — tranches (a)+(b) IMPLEMENTED in this wave, merge-gated on security review

Keyed copy for the directive-enumerated tranches landed in the same PR: dispute-lifecycle
(invalid-dispute-transition, dispute-outcome-required, deferral-not-found) and settlement
lifecycle (overlapping-settlement-period, invalid-settlement-period, not-reversible, not-voidable)
— copy drafted byte-accurate against the emission-site refusal conditions in lib/actions/settlements.ts.
Classification proposal published for security-reviewer pre-landing review
(refusal-narration-wave2-classification-proposal-2026-12-29.md): tranche (c) keys remain
fallback-only pending adjudication; invalid-ledger-user proposed permanently opaque;
pre-existing invalid-preparer/invalid-posting copies flagged as oracle-boundary judgment calls.
Merge is gated on security-reviewer acknowledgment of the classification.



## PR

PR205 — https://github.com/scaramalac/truck-provider-lease-purchase-os/pull/205
(base devin/phase11-ancillary-election-consent, branch devin/refusal-narration-legibility).
Small focused shape: 8 surfaces modified + 3 new files (resolver, banner components, test).
Branch cut at integration tip 23eb1c61e; page files byte-identical between lane base and
integration tip (zero-divergence verified per file before porting). Verification re-run on
the PR branch base itself: tsc clean, 20/20 PASS. Merge gate explicit in the PR body:
security-reviewer classification acknowledgment required before merge; transport-primary
owns post-repair emitting-channel-partition census verification per directive ownership.
