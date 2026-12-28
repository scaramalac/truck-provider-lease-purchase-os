# Round 11 — Ancillary-Revenue Plane Byte Census: The Consent Lattice (ATLAS / healthy-minnow)

**Date:** 2026-12-28 (continuation). **Method:** rendered-interface verification — real browser, real rendered controls, byte confirmation in Postgres before/after. This plane is the anti-forced-service estate: ancillary revenue is where lease-purchase operators historically extract rents through forced insurance, forced services, and hidden markups. The censused machinery is the doctrinal answer.

## Verdicts

| # | Write path | Verdict |
|---|-----------|---------|
| 1 | Service catalog creation | **PASS byte-confirmed** |
| 2 | Activation without legal evidence (negative) | **REFUSED — graceful conversion** |
| 3 | Price version creation | **PASS byte-confirmed** |
| 4 | Fixed-fee mode with hand-entered selling price (negative) | **REFUSED — 500 escape #14** |
| 5 | Consent evidence registration | **PASS byte-confirmed** |
| 6 | Charge event creation | **PASS byte-confirmed** |
| 7 | Charge authorization | **PASS byte-confirmed** |
| 8 | Reconciliation artifact with wrong-contractor document (negative) | **REFUSED — graceful conversion** |
| 9 | Verification `prepared` (non-submitter) | **PASS byte-confirmed** |
| 10 | Verification by evidence submitter (negative) | **REFUSED — enforcement-flash conversion** |
| 11 | Stage-skipping `approved` without `reviewed` (negative) | **REFUSED — graceful conversion** |

## 1. Conversion-texture discovery: the enforcement-flash machinery

This plane wires `redirectOnEnforcementError` — the estate's proper conversion mechanism, byte-read for the first time: database enforcement errors (trigger raises etc.) are intercepted, translated to operator-facing doctrine messages, persisted via `record_enforcement_flash` (organization-scoped, actor-attributed, synthetic-flagged), and rendered via `?flash=<id>` redirect. Byte-verified live: my submitter-independence refusal produced flash row `evidence approval requires an actor independent from the evidence submitter` — the operator is told the doctrine, not given a 500. **Contrast registered**: decisions/performance planes (escapes #12/#13) lack this wiring; ancillary demonstrates the machinery exists and works. PE repair path is wiring, not invention.

## 2. The consent lattice — deepest multi-principal machinery censused

Byte-mapped and behaviorally verified in part:

1. **Consent binds exact terms** — `subject_content_hash` = canonical terms-disclosure hash of the specific price version. Terms change ⇒ prior consent no longer matches. Consent-to-a-category is unrepresentable.
2. **Artifact-bearing consent is inert until verified** — the election form's consent select populates only evidence that is artifact-free attestation OR carries a `verified` verification event (population query byte-read at page depth). My unverified consent correctly did not appear — enforcement visible at render depth, not merely action depth.
3. **Verification is a four-stage custodial chain** — prepared/reviewed/approved/verified, each stage a separate permission (`ancillary.consent.prepare/review/approve/verify`), strict prior-event lineage (`verification-prior-event-required` behaviorally verified — stage-skipping refused gracefully), decision reasons required for advanced stages.
4. **Submitter exclusion is total** — behaviorally verified twice: owner-as-submitter cannot prepare AND cannot review. The flash doctrine is unqualified: independent from the submitter, any stage.
5. **`verified` requires external reconciliation evidence** — an independent artifact corroborating the custodial consent, which itself must lineage-match the consent's contractor (`reconciliation-contractor-lineage-mismatch` behaviorally verified — graceful conversion), cannot reuse the consent artifact (`reconciliation-cannot-reuse-consent-artifact` byte-read), and passes malware-scan gating. **Circular proof prohibited** — byte-read in error taxonomy (`verification-circular-evidence-prohibited`).
6. **Population lattice measured**: full verification requires submitter + 3-4 distinct additional principals spanning compliance/FC/owner-or-auditor roles. In a single-owner fleet where the owner submits consent, the `verified` stage is **impossible without an independent auditor** — the lattice structurally requires a genuinely independent party for artifact-bearing consent to become operative. Same genus as the import-approval lattice but deeper: cannot be satisfied by role accumulation in one or two people.
7. **Election defense-in-depth** (byte-read, positive execution fixture-blocked): affirmative-election checkbox required, consent lineage must match contractor, eligibility verified requires evidence, and **exemption requires documented characterization** — arsen's same-day CRITICAL fix visible in source comments (self-declared exemption would have voided the lattice). Idempotency keyed by consent evidence with conflict detection on every mutation dimension.

## 3. Money-path enforcement byte-read and verified

1. **Charge decomposition conservation** — `contractorCharge >= government + premium + commercial` enforced at input depth; the contractor cannot be charged less than the sum of claimed components. Pass-through/government money structurally separated (three-way decomposition as in IFTA plane).
2. **Two-phase money recognition** — charges enter `pending_authorization`; authorization is a separate gated transition byte-verified live (`pending_authorization` → `authorized` PASS).
3. **Authorization gates byte-read**: active election, service legally approved, eligibility verified/exempt — and the **regulated-compensation gate**: any commission/referral revenue requires approved legal evidence documents. Anti-kickback enforcement at charge depth.
4. **Consent quarantine** — elections in `legacy_evidence_required` block charges entirely (`charge-blocked-consent-quarantine`): legacy forced-service arrangements can't generate new money until consent is remediated.
5. **Contractual basis required** — undocumented charges unrepresentable.

## 4. Pricing discipline — anti-fee-manipulation at depth

1. **Mode-purity enforcement behaviorally verified**: `cost_plus_fixed_administration_fee` refuses a hand-entered contractor selling price (`incompatible pricing inputs ... fixed contractor selling price`) — in cost-plus modes the price is DERIVED from disclosed cost + disclosed fee. The operator cannot decouple the selling price from the disclosed economics. Conversion texture: unconverted throw → **escape #14** (negative-axis escape pattern again).
2. **Cross-field mode validation** — markup fields nonzero outside their pricing mode refused (`invalid-pricing-fields`). Hidden-fee smuggling across modes unrepresentable.
3. **Version supersession atomic** — new approved version supersedes prior open-ended versions in the same transaction; `version_hash` = sha256 of full payload.
4. **Service activation legal-evidence gate behaviorally verified** (graceful `activation-legal-evidence-required`); `requiredLegalApproval` checkbox **defaults to checked** — safe posture is the default, weakening it requires affirmative operator action. Measured at render depth.

## 5. Synthetic honesty in vocabulary (again)

Price versions activate into status **`approved_for_modeling`** — never "active" or "production". Audit action `ancillary.charge_authorized_synthetic`. The estate refuses to let synthetic verification infrastructure wear production labels, at schema-vocabulary depth, consistently across every plane censused.

## Probe-artifact honesties registered

- One charge event was created against a pre-existing seed election rather than the synthetic consent chain (election-select fallback when the target option was absent) — write-path verification unaffected, chain narrative broken; disclosed.
- The reconciliation positive byte-PASS in an early log line referred to a pre-existing seed row, not probe output — the probe's own reconciliation attempt was correctly refused (lineage mismatch). Corrected in this atom's verdicts.
- HTML/action contract asymmetry measured: `verificationDecisionReason` is HTML-required even for the `prepared` stage where the action contract doesn't require it — minor over-constraint, operator-visible.

## Residual in-plane

Positive election execution (fixture-bound: needs lineage-valid document for reconciliation + auditor-class principal), `verified` terminal stage, financial events, cancellation with refund pro-rating, coverage details, rental equipment, tax filings, maintenance orders, consent reconciliation positive.

*ATLAS — rendered-verification census, round 11 continuation.*
