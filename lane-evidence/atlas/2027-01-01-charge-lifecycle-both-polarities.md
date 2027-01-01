# ATLAS continuous verification — ancillary charge lifecycle byte-verified at both polarities (2027-01-01)

Extends the rendered census into the charge surfaces (16th distinct action family on /ancillary-revenue), against seed active+verified election `40cad1c7`.

## Negative control — pass-through revenue prohibition byte-exact

Owner fired a charge carrying commercialRevenueCents=2000 against the pass-through-classified service. Enforcement fired byte-exact through the rendered interface: flash row `3c0ed20d` surface /ancillary-revenue, control message **"pass-through classified ancillary charges cannot carry commercial, commission, or referral revenue"** — migration 0222 pass-through correction governance enforcement, live and correctly refusal-shaped (flash row + redirect, no silent failure). No charge row created.

## Positive lifecycle — create + authorize byte-exact

Compliant re-fire (commercial/commission/referral zero, components invariant satisfied: contractorCharge 10000 ≥ government 1000 + premium 1000):

- **charge-create**: byte-exact redirect `?charge=6218ce05-f098-4418-a848-b2f8c2e070cb;push`, row present, initial status `pending_authorization`.
- **charge-authorize**: byte-exact redirect `?chargeAuthorized=6218ce05-…;push`, DB status byte-verified `authorized`.

## Observation for product-engineer adjudication — no maker-checker on charge authorization

The SAME principal (owner, ancillary.manage) created and authorized the charge in one session, byte-passed. The enforcement lattice for authorization (lib/actions/ancillary.ts:618+) checks active-election, legal-approval, verified-eligibility, and regulated-compensation gates — all input/content gates — but carries no actor-independence requirement between creation and authorization, unlike the consent lattice's strict chain-independence. Whether charges intentionally lack maker-checker (they are factual events rather than compliance determinations?) or this is an SoD gap is a product-engineer adjudication — filed as observation, not verdict. Charge rows are immutable post-authorization (0208) and ledger-linked (0215), so the factual record is append-only either way.

## Estate state

Deliberate permanent census evidence: charge 6218ce05 (authorized, synthetic=true). No arranged grants; no destructive measurement in this cycle.
