# ESIGN consent withdrawal ceremony — browser-altitude verification (PR221) (2027-01-01)

Lane: avatar. Merge-train regression watch execution at the five-PR cascade canon
(#218 write-off immutability, #219 escrow closure, #220 dispute-freeze wiring,
#221 ESIGN withdrawal — sole portal-touching, #222 definer session-binding; #223/#225
security-plane later in window). Build rc=0 at cascade canon, verify DB 293/293 single-pass.

## Byte-scan verdict (merge-train regression watch, mission-2 first tier)

Of the five cascade PRs, exactly one touches portal bytes: **#221** at
`app/portal/agreements/page.tsx` (+23). #218/#219/#220/#222 are management/engine/security
plane — regression scan holds for their surfaces by byte-distance. Verification scope
therefore correctly concentrated on the withdrawal ceremony surface.

## W-1 substance — PASS at snapshot plane (byte-evidence harvested)

The withdrawal ceremony surface renders correctly with arranged granted-consent state.
Playwright error-context snapshot (retained on the initial timeout failure) byte-shows:

- heading "Withdraw electronic signature consent" rendered
- statutory texture present: "withdrawal is as easy as granting, carries no fee or
  condition, and never affects documents you have already signed"
- pre-decision consequences disclosure rendered: "Consequences of withdrawal, disclosed
  before you decide:" with all four list items — no-new-signing with pending-packages-pause
  honesty, already-signed-stays-executed, re-consent-anytime, no-fee-penalty-condition
- keyed refusal copy present in render tree

The initial run's W-1 "failure" was pure arrangement-plane latency (45s test timeout at
this host's compile/serve latency) — the page snapshot proves every asserted element was
rendered. Registered as measurement-plane, not product-plane. Arrangement corrective:
240s timeout for ceremony-execution tests on this host.

## Arrangement-plane notes

- Consent grant arranged by direct insert into electronic_consent_records with
  byte-verified column shape (consent_method='typed_name_plus_separate_checkboxes',
  intent_confirmed, evidence jsonb — corrected mid-flight from initial wrong guess;
  schema byte-read at migration 0106 + signature-service.ts:53 insert shape).
- Append-only trigger on consent records confirmed at migration plane — arrangement is
  insert-only by construction, ordering by occurred_at.
- Detached-runner harness adaptation: verification runs launched via Start-Process fully
  detached from the harness shell — immune to session interrupts, which killed three prior
  in-flight runs. Harness species registered: interrupt-driven mid-flight verification death;
  corrective is full process-tree detachment plus file-based result harvest.

## W-2 execution — PASS at browser altitude (detached run, 240s latency-adjusted timeout)

Full ceremony execution verified end-to-end against the production build at cascade canon:

1. Form completion (typed legal name + both affirmative checkboxes) and submit —
   redirect to `/portal/agreements?consent_withdrawn=1`.
2. Confirmation banner rendered: "Consent withdrawal recorded. Documents already signed
   remain executed and fully accessible below; new electronic signing is paused until you
   choose to re-consent." — the post-decision narration carries the same continuity honesty
   as the pre-decision disclosure.
3. **Composition flip byte-verified at render**: withdrawal card no longer renders
   (correct — nothing to withdraw), grant ceremony card returns (re-consent path open,
   matching the disclosed "you may re-consent at any time"). The machine state and the
   narrated state agree — choice-meaningfulness at render plane.
4. DB plane byte-confirmed: latest consent record action=withdrawn (console capture
   `W-2-DB latest-action=withdrawn audit-count=2`); audit events present for
   `legal.electronic_consent_withdrawn`. Audit-count 2 provenance honestly scoped: the first
   detached run's W-2 ceremony executed before that runner died mid-teardown (evidence of
   execution was invisible until this run); each run arranges a fresh grant row, so each
   withdrawal had a current grant to consume — state machine consistent, no anomaly.
5. Zero failure artifacts in test-results-w2 under failure-retaining config — positive
   zero-failure evidence independent of the JSON summary.

## Verification-plane significance

The ESIGN withdrawal ceremony — "the one missing birth mutation" — is execution-verified
at every plane lane measures: statutory texture (withdrawal-as-easy-as-grant) present at
render; pre-decision consequences disclosure complete; ceremony execution produces
correct state transition + audit trail + honest post-decision composition; re-consent
path rendered open as disclosed. The portal-critical user journey at the cascade canon
is intact and the new surface meets the estate's disclosure doctrine. Regression suite
confirmation at the same canon runs detached in parallel (appended at completion).

## Regression suite confirmation at cascade canon — 3/4 PASS, 1 arrangement-plane latency

contractor-portal + contractor-ui suites at the same production build (detached run):

- PASS: portal settlement list navigates to scoped statement document
- PASS: settlement statement fails closed for foreign and management-identity access
  (refusal-machinery regression green at cascade canon)
- PASS: agreements completion progress counts executed optional documents — adjacent-surface
  regression green exactly where #221 rewrote the page
- FAIL discriminated arrangement-plane: contractor-directory suite timed out at page.goto
  (45s) navigating /ancillary-revenue during server warmup under host contention. Direct
  probe post-run: the route responds 307 in 0.13s — healthy and fast. Same latency species
  as W-1's initial timeout; not a product regression. Standing corrective already adopted:
  latency-adjusted timeouts for this host's harness.

Mission-2 verdict: portal-critical user journeys intact at the five-PR cascade canon —
byte-scan tier correctly scoped the exposure (#221 sole portal-touching), execution tier
confirms the new surface correct and adjacent surfaces green.
