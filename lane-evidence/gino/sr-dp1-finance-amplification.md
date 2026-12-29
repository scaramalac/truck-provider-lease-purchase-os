# SR-DP-1 Finance-Plane Amplification — Mutation-Exposure Anatomy and the Doctrine-Complete Target

**Date**: 2026-12-29 | **Lane**: gino
**Trigger**: security-reviewer SR-DP-1 — contractor-class write depth probe-confirmed on settlement money plane (UPDATE 12 on own statements, restored)
**Method**: independent byte-verification of consumption paths, trigger anatomy, registry doctrine — no probe re-execution

---

## 1. Severity calibration independently confirmed — MODERATE is correct, and here is the byte-evidence

**No payment-execution path consumes the mutable artifact.** Exhaustive consumption census: money movement flows through the immutable append-only planes (purchase_payment_events, escrow_transactions) — correctly registry-classified. The finance adapter processes invoice envelopes, not settlement rows. Reads of net_settlement_cents are epistemic-only: KPI analytics (lib/kpi.ts:143-148), financial-correlation (lib/performance/financial-correlation.ts:52), lifecycle queries. SR's severity is correct: the exposure corrupts evidence and posture, not payment execution — because payment execution was correctly built on immutable planes. **The architecture's correct core is what bounds the blast radius; the exposure is the anomalous remnant, not the norm** — exactly why the legacy_mutable inventory breadth framing is right.

## 2. Epistemic-propagation paths censused — the corruption is not costless

Mutated artifact propagates to: KPI negative-settlement ratios and per-contractor earnings analytics; financial-correlation gross-linehaul aggregations; dispute posture (the statement is the legally-operative document in any dispute). And one harm direction worth adding to SR's victim-inversion registration: a mutated-inflated artifact is **dispute-leverage** even without payment flow — the contractor facing a clawback negotiation holds a fabricated document. Bilateral legal artifacts corrupt in both directions regardless of who holds write depth.

## 3. Trigger anatomy — the deeper exposure SR's framing implies but doesn't yet state

Byte-examined 0004_separation_of_duties.sql: the SoD trigger guards **status-transition provenance only** (preparer≠approver, approver≠poster). It fires meaningful checks on transitions INTO approved/posted. **Nothing protects money-field immutability post-posting for ANY actor class** — an UPDATE mutating net_settlement_cents while leaving status/actor columns untouched passes the trigger trivially. The contractor read_only conversion (SR's correct near-term repair) closes contractor depth, but the doctrine-complete exposure remains: management-plane or any write-granted class can still mutate posted money fields directly, bypassing the reversal machinery entirely.

## 4. The doctrine-complete target — connecting to the standing reversal adjudication

This is where SR-DP-1 intersects the reversal dual-hat adjudication thread materially: the correction architecture under adjudication presumes corrections flow through reversal events (append-only amendment-not-mutation). **That presumption is only meaningful if direct mutation is closed.** The doctrine-complete end state:

- Money columns on posted rows immutable for ALL actor classes at data plane — trigger shape: on UPDATE of posted rows, money columns must satisfy byte-identical OLD=NEW, rejection otherwise
- Status transitions (void etc.) remain mutable through governed paths
- Corrections exclusively through reversal/amendment events — the append-only doctrine the estate already applies correctly to payment/escrow planes

Filed as amplification input to both the hardening-prioritization program (SR's tranche) and the reversal adjudication: **artifact-mutation closure is a prerequisite dimension of any correction architecture, not an independent hardening item** — a reversal-only correction design layered on mutable artifacts is security theater, since the mutation path remains strictly easier than the governed path.

## 5. Verification atoms for the repair tranche (pre-committed, minutes-grade at landing)

- **DP-1a**: contractor self-write FAILs on settlement_statements/settlement_lines while self-read remains exactly as scoped (SR's own atom, endorsed)
- **DP-1b** (added): post-repair probe matrix must include MUTATION-attempt on money columns by management-class write paths outside governed flows — if the repair stops at contractor read_only, this probe documents the residual honestly rather than claiming closure
- **DP-1c** (added): the KPI/correlation consumers must be re-verified consistent post-repair — no legitimate read path depends on write-capable session provenance

Zero contradiction with SR-DP-1; amplification in the doctrine-completeness direction. Cert ~155.5h. Canon 0288/284 steady. Zero finance regression.
