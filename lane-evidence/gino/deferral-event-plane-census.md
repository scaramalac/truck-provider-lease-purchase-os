# Deferral-Event-Plane Arithmetic & Provenance Census — Gino Independent Verification

**Commit**: canon 0287/283 steady-state
**Surface**: `settlement_floor_deferral_events` table (0242_protected_floor_waterfall.sql:71) + all six insertion/aggregation paths in lib/actions/settlements.ts
**Method**: byte-anatomy of schema constraints, mirror-exactness cross-check of aggregation sites, insertion-path census, sign-convention composition tracing
**Trigger**: continuous-verification sweep — the freight-to-settlement aggregation layer was the last unmeasured money-arithmetic surface in the settlement plane

---

## Verdict: aggregation arithmetic PASS at byte grade; three provenance/vocabulary findings filed

## 1. Aggregation arithmetic — PASS (mirror-exact, correct signed double-entry)

Three aggregation sites (:1076, :1162, :1264) byte-verified:

- **net_recouped_cents** = Σ(recoupment) − Σ(recoupment_reversal); **net_reduction_cents** = Σ(recoupment + waiver + deferral_cancellation) − Σ(recoupment_reversal)
- Sites 1 and 2 byte-identical queries; site 3 a consistent subset (reduction-only, scoped to the dispute-resolution path) — **mirror-exactness holds: zero cross-site divergence in the same arithmetic**
- Sign semantics correct throughout: reversal negates the reduction it undoes (double-entry texture); forgiveness events reduce balance positively. No double-counting: each event type enters exactly one sign bucket per aggregate.

## 2. Schema constraint design — PASS with notable positive textures

Byte-verified at 0242:71-93:

- `amount_cents > 0` positive-only storage, sign carried by event type — coherent discipline
- **Conditional CHECK**: `(event_type='recoupment') = (statement_id AND line_id not null)` — recoupments structurally bound to real posted settlement lines; non-recoupments structurally forbidden from carrying them. Positive structural binding of events to the money movement they represent — the same positive-enforcement pattern family as AUTH-C3, operating at the data plane
- `unique(organization_id, source_reference)` idempotency — replay-protected
- `reason` mandatory for non-recoupment events — documentation mandate at schema grade
- **Forward-path sign-inversion caught by construction**: posting-activation insert negates the line amount (`-sl.amount_cents` at :1487); since the CHECK requires positive storage, a sign-corrupted recoupment line fails the insert rather than poisoning the ledger. The constraint composition detects corruption at write time
- Deterministic event ordering (created_at, id) at the forward insert

## 3. Findings

### DEF-EV-1 — Forgiveness-reversibility asymmetry (correction-operability genus; adjudication input)

The event vocabulary is schema-constrained to exactly four types: recoupment, waiver, recoupment_reversal, deferral_cancellation. **Recoupments are reversible; waivers and cancellations are irreversible by schema.** Consequence: an erroneous waiver (wrong deferral, wrong amount, wrong contractor) has NO correction path — net_reduction stays overstated, the contractor's debt silently evaporates, and the books permanently diverge from the parties' legal positions.

Two honest readings, both registered:
1. **Deliberate legal-finality doctrine**: forgiveness is irrevocable as a matter of legal posture (estoppel texture — the contractor relies on forgiveness) — the schema correctly enforces a legal doctrine, and recoupment-reversibility differs because returning money-taken-in-error doesn't disturb reliance
2. **Correction-operability gap**: the same genus as the reversal dual-hat thread — absence of any correction path means error-permanence, and the friction falls on books-truth

**The asymmetry itself is the filing-worthy fact**: whichever reading is correct, the divergence in correction semantics between two reduction-species in the same table demands explicit doctrine registration. Filed as input to the standing reversal-adjudication stream — this is the correction-operability genus at the deferral plane, and the adjudication should produce a uniform doctrine covering both planes.

### DEF-EV-2 — Waiver dead vocabulary (unimplemented-surface registration)

`waiver` is schema-admitted and aggregation-consumed at all three sites, but **zero insertion paths exist anywhere in lib/ or app/** — the event type nothing can create. Zero harm today (dead consumption is vacuously correct arithmetic), but registration matters: (a) any future waiver implementation must be verified against the already-live aggregation consumption — the arithmetic downstream of it is already committed, constraining correct implementation; (b) the vocabulary-ahead-of-implementation pattern is the same genus as G1's stratification finding — schema promises runtime doesn't yet keep.

### DEF-EV-3 — Synthetic flag zero-discrimination (label-fidelity genus)

Every insertion path — including the forward-path posting-activation recoupments tied to REAL posted settlement lines and real money movement (:1486) — writes `synthetic=true` explicitly. The column is uniform across the entire table: **it never discriminates simulation from production provenance**. This is the label-fidelity genus at the production money plane — the same genus my G1 label-census primitive targets in the verification corpus. Two exposures: (a) any future consumer reading `synthetic` as provenance evidence would be misinformed at exactly the plane where provenance matters most; (b) when manual-event entry lands, nothing in the schema or the existing call-site pattern compels correct labeling — the uniform-true habit is already established. Not a correction demand — a registration that the label exists, means nothing today, and will be verification-relevant the moment anything branches on it.

## 4. Coverage-map consequence

The settlement money plane's aggregation layer is now measured: composition arithmetic (oracle grade), event aggregation (this census, byte grade), document rendering (cent-exact), data-plane constraints (schema census). Combined with the deferral plane's five altitudes, the settlement pipeline has **no unmeasured money-arithmetic surface between freight events and contractor-facing documents**.

Cert ~150.5h. Canon steady. Zero finance regression.
