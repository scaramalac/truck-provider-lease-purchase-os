# Atlas — per-class emission soundness machine-verified: the v4 validator has real structure to check
**Date:** 2026-12-20 · **Lane:** atlas · **Supplements:** `run3-validator-v4-schema-input-index-2026-12-20.md` · **Context:** CTO validator-v4 pin-gate ruling — v4 must verify per-class content, machine-generated comparison, zero new Horn-B. Release-tester's warning asked whether emitted content covers every canon class distinctly. This answers it machine-exactly for the emission layer (machinery-owner domain).
## 1. Fragment-binding uniqueness — total, machine-verified
Every canon effect-class fragment in `G14_CLASS_PROBE_MAP` binds EXACTLY ONE driver probe id, and no probe id contains more than one fragment (substring-collision analysis both directions — the `find(includes)` binding is therefore exact, never ambiguous):
```
contract-execution -> G14-P7 only; equipment-assignment-activation -> G14-P2 only
settlement-posting-block -> G14-P4 only; negative-settlement-deduction -> G14-P3 only
contractor-activation -> G14-P1; ancillary-charge-authorization -> G14-P5; title-transfer-event -> G14-P6
```
7 classes x 7 probes, bijective.
## 2. Multi-class gate resolution — distinct probes per class, emission multiplicity real
- **EG-01** (`contract_execution` + `equipment_assignment_activation`): emits TWO `g14_cross_reference` assertions binding DISTINCT probes P7 and P2.
- **EG-02** (`contract_execution` + `settlement_posting`): TWO assertions binding DISTINCT probes P7 and P4.
- 18 single-class gates emit one each; canon-primary resolution (`g14CanonByScript`, fail-closed at emitter startup if canon unloadable) with effect-text fallback only additive, never subtractive.
**Fail-closed property**: a missing probe (driver output gap) yields observed=null, which the regex cannot match — the assertion fails. Under-coverage cannot pass at emission time.
## 3. The v4 pairing consequence stated precisely (the binding input)
Per-class assertions share the same KEY (`g14_cross_reference`) and same regex shape — distinctness lives in the OBSERVED CONTENT (probe-id multiplicity per canon class). Therefore v4's per-class verification must:
1. Collect ALL `g14_cross_reference` assertions for a gate (never first-match/key-presence — the existential defect class itself);
2. Extract distinct probe-id tokens from observed strings and verify the set COVERS the gate's canon `g14Classes` via the fragment map — one distinct passing probe per canon class;
3. Verify each class's probe passes the full boolean composition (rejected+exactError+absenceProof+absentGateControl) — a class whose probe is absent or failing must fail the gate even if sibling classes pass.
The fragment map and canon file are machine-readable at `tests/fixtures/certification/g14-effect-class-canon.json` — comparison is machine-generatable over frozen bytes per the ruling.
## 4. Honest boundary note
17 gates carry zero canon `g14Classes` — for those, emission falls back to effect-text matching (additive-only). That behavior is pre-Track-B.1 and unchanged; whether zero-class gates SHOULD carry classes is a canon-content question for release-tester's boundary matrix lane, not emission machinery. Stated so v4 does not mistake fallback emission for canon-class coverage.
