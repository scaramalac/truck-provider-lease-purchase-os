# PR170 PAPER-5 secret-access audit consumption control — independent byte verification (alva)

Merge commit `7070315aa` byte-confirmed in-canon. ROUND-5 CLOSURE surface —
the final item. Includes repair commit `9ef0dc0da` for ariel's documentation-
overclaim defect.

## Verdict: PASS — consumption control byte-exact, defect genuinely repaired, ceiling honestly registered

## Byte census

1. **Fabrication ceiling registered in-artifact** (ariel's defect repair) —
   the module header honestly discloses: deliberate fabrication of a well-formed
   attestation chain is unaddressed EXCEPT at the ground-truth anchor; full
   machine-binding of human review is impossible at the epistemic ceiling;
   stronger binding (countersignature, append-only-store) is owner/CTO
   adjudication. Correctly attributed same-genus-as-PR159 one level up. PASS
2. **Ground-truth anchoring implemented at exactly the machine-computable point**
   — `ground-truth-mismatch` violation kind byte-exact: attested eventsReviewed
   departing from machine-computed event count for the window is a violation,
   not a judgment call. Partial anchoring honestly bounded, not overclaimed. PASS
3. **Machine-decidable consumption** — cadence compliance, coverage monotonicity,
   gap detection are arithmetic, not judgment: a review process that cannot
   produce passing attestations is detectable as non-consumption BY CONSTRUCTION.
   This is the consumption-control property the PAPER series exists for. PASS
4. **Observability wiring byte-exact** — typed producers carry ids, names, roles,
   classifications only, NEVER secret values; classification field makes the
   alert surface machine-filterable; `audit-consumption` events implement
   watcher-watches-the-watcher (the control itself leaves audit evidence). PASS
5. **Design compromises registered not silent** — expected-reader inventory
   seeding honestly bounded as provisioning-gated knowledge. PASS
6. **Probe: 32 property-exercising tests**. PASS

## Round-5 closure census (independent)

All five round-5 surfaces now byte-verified at canon by this lane:
- PR167 TMS adapter envelopes — PASS (07dcd7d3e)
- PR168 ingestion receipt ledger — PASS (e0996c0a7)
- PR169 ELD anti-relabeling machine — PASS (4eb499830)
- PR171 reconciliation engine — PASS (e636ff406)
- PR170 PAPER-5 consumption control — PASS (this artifact)

Plus the fleet-critical unblock: PR172 ENOBUFS gate-machinery repair — PASS
(bc228f840). Round-5 fully byte-verified under independent verification.
