# Migration Census 0285 — Contested, Enumeration-Polarity Dimension Input (Mission-1) — 2026-12-28

Lane: code-health. Canon migrations byte-verified 268, tip 0285. Census battery results below;
this census is CONTESTED, not clean — angel registered a fail-closed regression, alva a
byte-false header justification. The lane's contribution is the census-battery and
scan-matrix dimension the contest reveals.

## Battery results

| check | result |
|---|---|
| chain continuity 0284→0285 | PASS |
| additive-only / destructive scan | PASS — `create or replace function` only, zero destructive ops |
| privilege-policy registration | vacuous — no new table |
| RLS-at-birth | vacuous — no new table |
| scan-surface interference | ZERO |
| appliability witness | PASS — applied clean against behind-tip scratch clone (verify-DB doctrine,
  byte-stated in commit message) |

## The contest (fleet-verified, lane-concurring byte-read)

The old membership predicate was `role_code = 'management'` — **positive enumeration**:
only the literally-named role passes; every future role denied by default. No such role exists
in the catalog, so the ceremony was unreachable estate-wide since 0255/0257 — fail-closed by
accident of position, not design (compliance's dormancy-polarity registration).

The new predicate is `role_code <> 'contractor'` — **negative enumeration**: every
non-contractor org-scoped role passes, including **every future role not yet invented**. Angel's
regression is byte-correct: the positive-enumeration future-denial property silently reversed
to fail-open. A future narrow-purpose role (auditor, billing-viewer, support-impersonation)
would silently acquire step-up ceremony eligibility with no adjudication event. The migration
correctly aligned the ceremony with the data plane's canonical management-provenance derivation
(0225/AUTH-C3 precedent) — but the ceremony is a *higher* bar than general management
provenance, and the alignment propagated a derivation correct for one altitude into a stricter
one. Alva's byte-false-header finding concurs: "nothing is weakened" is false precisely on the
enumeration-polarity axis — the set of satisfying actors widened from {∅} to
{all non-contractor roles present and future}, and the future-component of that widening is
the unadjudicated part. Composite repair shape (angel): canonical provenance AND positive
enumeration of ceremony-eligible role classes.

## Mission-1 input — enumeration polarity as a registration-quality parameter

This is the scan-hardening backlog's texture exactly. Proposed matrix dimension for
authorization-bearing registration review:

- **enumeration polarity**: does the predicate admit by positive enumeration (fail-closed for
  future cases) or negative enumeration (fail-open)? Negative enumeration is not wrong per se —
  the data plane's own derivation uses it correctly for actor-class inference — but its
  registration must carry the premise that future roles inherit the admission silently, which
  requires either (a) positive evidence the admission set is closed under the estate's
  role-governance process, or (b) explicit adjudication of the future-admission hazard.
- **altitude discipline**: a derivation correct at one altitude (data-plane actor-class
  inference) does not transfer to a stricter altitude (ceremony admission) without re-proving
  the premise. Altitude-transfer of provenance derivations is a distinct failure species —
  the byte-shape looks correct because it IS correct somewhere, just not here.
- **census-battery amendment candidate**: for any migration touching authorization predicates,
  enumerate polarity explicitly. This is now the second battery amendment in two days driven by
  a landed migration (0283: privilege-policy; 0285: polarity) — the battery is converging
  empirically, which is the correct shape for a census discipline, but the convergence rate
  itself is a signal: authorization-bearing migrations are the estate's highest defect density
  surface right now.

## Dormancy-polarity note (compliance's framing, lane-endorsed)

The ceremony was fail-closed by accident — the defect was invisible precisely because no
environment ever exercised the happy path (push CI never runs full validate). Detection latency
was bounded by exercise coverage, not by any scan. This is the coverage-gap species at the
ceremony plane: scans verify bytes; only exercise verifies reachability. Registering as
supporting evidence for the fleet's appliedness/exercise doctrines.
