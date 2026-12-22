# Insurance positive-election path — implementation, derivation wiring, masquerade-input removal

Date: 2026-12-21. Lane: product-engineer. Scope: discretionary hardening beyond the R-1..R-8
spec scope — closing the documented residual that positive insurance elections had no
canonical input source and were fail-closed-by-design with no reachable positive path.

## What was built

### 1. Canonical payload facts (lib/contracts/field-dictionary.ts)

`insuranceCoverageFacts` — per-line exact coverage facts for the three program lines
(physical damage, bobtail/non-trucking liability, occupational accident). Every disclosure
element TP-LP-011 §3 requires of an executed election is mandatory per elected line:
insurer, exact weekly cost, deductibles (physical damage), coverage limits, exclusions,
cancellation rights, and the administrative-margin portion (zero means none — never omitted;
bounded above by the weekly cost).

Validation is fail-closed: a positive election without complete facts is a preparation
validation error — the blocker surface is never reached because preparation refuses.

### 2. Positive-election rendering (lib/contracts/rendering.ts)

Elected lines render exact canonical facts: cost, deductible, insurer, coverage limits,
exclusions, cancellation rights, administrative-margin portion. The §3 baseline paragraph:
with positive exact-cost elections the $250/week modeling amount is affirmatively replaced
("actual canonical program costs apply from the effective date, and the $250 per week
modeling amount is not used, is not a premium, and may not be charged"); with no positive
election the paragraph is unchanged. Layered fail-closed invariant: validation refuses
upstream, and the render layer independently leaves brackets visible rather than
fabricating if facts are absent.

### 3. C-1-consent derivation wiring (lib/actions/contracts.ts) — the doctrinally correct path

Positive insurance elections derive **exclusively from signed affirmative contractor
election rows** (`contractor_service_elections`, `affirmative_election=true`) joined to
typed coverage details (`ancillary_insurance_coverage_details`) — never from management
preparation input. Cost facts are the contractor-signed canonical terms of the election:
weekly cost from the exact weekly price version (non-weekly frequencies are never converted
— skipped, failing closed), insurer from the catalog provider, deductible/coverage-limit
from typed coverage-detail columns, exclusions/cancellation summaries from the signed
election row's coverage_details terms, administrative margin from the typed administration
fee column. Missing or incomplete facts fail validation closed downstream.

### 4. Masquerade vector eliminated

`weeklyInsurancePackageCostCents` was a **management-captured** preparation input feeding
the "actual elected policy cost" representation in TP-LP-007 and the deduction-stack
arithmetic — exactly the preselection/masquerade pattern C-1 exists to eliminate. Removed
end-to-end: payload key, validation, parsing in buildTransactionPayload, and the prepare-page
capture field. The weekly insurance cost is now derived canonically as the exact sum of
signed-election line costs; the TP-LP-007 positive case renders that exact sum.

## Probes — tests/unit/insurance-positive-path.test.ts, 13/13 green

- INS-POS-VALIDATES — positive election with complete facts passes validation
- INS-POS-FAILCLOSED-1/2/3 — missing facts per line fail validation naming the missing keys;
  zero/negative cost is not a valid fact
- INS-POS-DISCLOSURE-REQUIRED — missing limits/exclusions/cancellation/margin disclosure each fail
- INS-POS-MARGIN-BOUND — margin portion exceeding weekly cost fails
- INS-POS-RENDERS — exact cost/deductible/insurer/limits/exclusions/cancellation/margin, zero blanks
- INS-POS-NEGATIVE-UNCHANGED — non-elected lines render the honest no-election machine state
- INS-POS-NEVER-FABRICATES — elected line without facts leaves brackets visible at render layer
- INS-POS-BASELINE-REPLACED / INS-POS-BASELINE-UNCHANGED-NEGATIVE — §3 modeling-amount treatment
- INS-POS-TP007-POSITIVE / INS-POS-TP007-NEGATIVE — deduction line exact derived sum ($265.00
  from 18500+4200+3800 fixture cents) vs exact zero

## Regression verification (isolated lane DB lease_purchase_os_pe_verify)

- contract-rendering 12/12, contract-generation 7/7 (zero-blocker pin intact), spec-probe-ids 10/10
- insurance-positive-path 13/13, c2a-unresolved, signing-gate-c2a, c1-applicability, h0-artifact,
  canonical-artifacts — see final tally in session output

## Doctrine notes

- The insurance positive path is contractor-consent-bound by construction: the only route to a
  positive election in a generated package is a signed affirmative election row. Management cannot
  type insurance elections or costs anywhere in preparation.
- Non-weekly billing frequencies are never rate-converted — conversion would be inference.
- Tractor+trailer physical damage render as one combined line per the template; the first signed
  line's facts populate it (both-elected agreement is a future refinement, honestly recorded).

## Standing

Work uncommitted per doctrine. No landing without migration-steward coordination, two PASS
reviews, CI/Linux typecheck at push.
