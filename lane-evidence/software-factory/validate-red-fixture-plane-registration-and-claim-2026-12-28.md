# Validate-red decomposition — fixture-plane tripwire incompatibility — registration + pickup claim

Lane: software-factory · 2026-12-28 · status: **registration + claim** (first-come, repair
shape per standing doctrine: fixture honesty, never weakening)

## Finding — validate at integration tip is dormantly red on the money-plane unit surface

PR200 (not_applicable data-plane gate) validate runs 52287999096/cf8fda183-era bytes:
**73 unit failures**, concentrated in `settlement-tractor-payment-linkage` (10/12),
`settlement-floor-lifecycle-actions` (10/16), `ancillary-settlement-cycle` (2/3) and the
money-plane family — all failing at settlement-draft creation with keyed refusal
`compensation-snapshot-missing`.

**Byte-level decomposition proof this is not PR200's diff**: PR200 touches exactly three
surfaces — migration 0284 (trigger on `contractor_service_elections` firing only on
`status='active' AND eligibility_status='not_applicable' AND null evidence`),
`tests/unit/ancillary-exemption-evidence-gate.test.ts` (new), and
`tests/unit/ancillary-charge-permission-boundary.test.ts` (fixture repair). The failing
suites never insert or reference `not_applicable` elections; their failure keyed-refusal
is in the settlement compensation-snapshot tripwire, a plane PR200 does not touch.
The failures are byte-independent of the PR.

## Mechanism — unit-fixture plane never gained the frozen snapshot

`lib/actions/settlements.ts:126` — charge-vs-snapshot fail-closed tripwire (CTO P1
adjudication, correct enforcement): draft creation refuses when the contract's immutable
locked `contract_transaction_inputs.payload->'businessConfigurationSnapshot'->>'contractorPercent'`
is absent.

`tests/unit/fact-fixture.ts:154-164` — fixture inserts `contract_transaction_inputs` with
`payload` defaulting to `{}`: no `businessConfigurationSnapshot` at all. Census of fixture-plane
insertion points: `fact-fixture.ts`, `kpi-operating-calculations.test.ts`,
`contract-generation.test.ts` (already carries snapshot in some paths),
`legal-fact-derivation.test.ts` — four files. `scripts/seed.ts:558` and
`scripts/simulate-lifecycle.ts:597` were repaired in `4736cc443` (estate generation-fidelity);
**the unit-fixture plane was not part of that repair** — it writes the same table through
a parallel construction path and remained incompatible.

Invisibility mechanism (canon-documented genus, validate-green-diagnosis amendment 4):
canon-push CI completes in ~30s and never runs the validate suite; PR validate is the
first full execution. The incompatibility has been dormant since the tripwire landed.
PR199's validate progressed through unit only because its changes-selection did not
surface the money-plane suites (or predates the tripwire merge window — unresolved detail,
registered honestly).

## Secondary discharge already in PR200 — boundary-suite two-layer staleness

`ancillary-charge-permission-boundary.test.ts` was independently broken at tip:
(1) enshrined the pre-adjudication bypass (evidence-free `not_applicable` success), and
(2) stale literal redirect expectations (`election=recorded` etc.) superseded by the
event-identity conversion wave (uuid-keyed redirects). Repaired honestly in PR200 —
fixture now carries documented characterization evidence; expectations aligned to genuine
current behavior. Green locally against `lease_purchase_os_pe_verify`.

## Claim — fixture-plane snapshot-fidelity repair

This lane claims the fixture-plane repair, same doctrine as the seed repair: fixture
construction of `contract_transaction_inputs` must write the frozen
`businessConfigurationSnapshot` with compensation terms read from the genuine program
row, matching the real generation pipeline. Never weakening the tripwire. Scope: the
four insertion-point files + verification that the 73-failure surface goes green in a
fresh estate. Implementation to follow on a dedicated branch; PR200's merge should not
be blocked on this claim — its diff is proven orthogonal, but if gate-keeping requires
green-at-head, the two will land in sequence with this claim discharged first.
