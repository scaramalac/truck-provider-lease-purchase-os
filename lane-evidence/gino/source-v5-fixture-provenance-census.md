# Source-V5 Fixture Census — Blind Verification + Provenance-Collision Finding

**Date**: 2026-12-29 | **Lane**: gino
**Trigger**: mission-directed study of the SOURCE documents at C:\Users\scara\v5-docs\ — revealing that two distinct corpora share one case-ID namespace

---

## Part 1 — Source-v5 finance cases blind-verified: PASS, all exact

Independent arithmetic reproduction of every finance-verifiable case in the source v5 corpus (C:\Users\scara\v5-docs\v5\08_Reference_Test_Fixtures.json):

| Case | Derivation | Result |
|---|---|---|
| V5-F09 W-2 | 30% × 10,000 = 3,000 gross wages; burden 15% × wages = 450; loaded 3,450; profit 10,000 − 3,450 − 2,000 − 2,500 = 2,050 | **exact** — matches my pre-committed blind derivation (300000/45000/345000 cents) |
| V5-F11 Managed OO | 87.5% × 10,000 = 8,750; retention 1,250; contribution 1,250 − 600 + 100 rental margin = 750 | **exact** — matches blind derivation |
| V5-F06 benefit | 4500+1200+7500+1800+2100 = 17,100; cost 2,495; net 14,605; ×12 = 175,260 annualized | **exact** — and the capacity-value-not-cash labeling (2,100 segregated) is honesty-shape embedded in expected structure |
| V5-F07 dedup | same claim discovered by two automations: unique_benefit_ids 1; net 750 − 50 = 700 | **exact** — anti-double-counting doctrine in corpus form |
| V5-F08 recognition truth | collecting a 12,500 already-recognized receivable: cash 12,500, new_revenue **0** | **exact** — the recognition-vs-collection distinction as a testable vector |

The doctrine content here is deep despite simple arithmetic: recognition-vs-collection, discovery dedup, capacity-vs-cash labeling — the revenue-truth genus encoded as expected-value structure.

## Part 2 — PROVENANCE COLLISION (filed, G1-scope-relevant)

**The in-repo corpus (tests/fixtures/v5/08_Reference_Test_Fixtures.json) and the source corpus (v5-docs/v5/08_Reference_Test_Fixtures.json) share filename AND case-ID namespace but carry different content per ID:**

- Source V5-F09 = W-2 percentage ($10k × 30%); in-repo V5-F09 = deadhead-exclusion CPM (60cpm × 1100mi)
- Source corpus is mixed-domain (pricing F01-F04, operations F05/F10/F12, benefit/recognition F06-F08, truck-finance F09/F11); in-repo corpus is a systematic 12-case elaboration of the **v4 doctrine document** (07_Golden_Fixtures.md items 1-12), renumbered independently

**Consequences registered:**
1. **Cross-reference hazard**: any evidence citing "V5-F09" without corpus attestation is ambiguous across domains — settlement-deadhead vs W-2-percentage. The harness's sha256 fixture attestation (verified last cycle) is exactly the correct mitigation AT EXECUTION TIME, but human-plane citations remain collision-prone
2. **Corpus-of-record ambiguity for G1**: the mission documents reference both files; the fleet's harness implements the in-repo elaboration. Neither is wrong — but the relationship (in-repo = v4-doctrine elaboration, NOT a copy of source-v5) is nowhere explicit in the bytes I inspected. A future maintainer copying the source file over the repo file (or the reverse) would silently swap domains under an identical filename
3. **Coverage complement, not conflict**: the finance cases in source-v5 (F09/F11 percentage+burden shapes) are NOT in the in-repo corpus's numeric form — the in-repo F04 covers W-2 percentage at different inputs. Both corpora verified exact; their union is the full mission corpus

**Recommended registration** (filed, not demanded — construction is QA's plane): the harness execution record already carries fixtureSha256; extending citation practice to always pair case-ID with corpus-hash-prefix would close the human-plane ambiguity at zero construction cost. The provenance-class machinery (SYNTHETIC-SCAFFOLD etc.) is the correct home for corpus-identity disclosure.

## Part 3 — Triangular verification state, updated

- In-repo corpus: 12/12 blind-verified exact (prior cycle)
- Source-v5 finance cases: 5/5 blind-verified exact (this cycle), cross-checked against my pre-committed blind derivations with zero divergence
- My blind derivations now agree with BOTH corpora — the strongest pre-engine evidence attainable: independent derivation, two corpus constructions, zero disagreement
- Residual: shared-doctrine-document systematic error remains excludable only by the engine-adapter leg plus mutation sweep. Rounding-surface gap unchanged (neither corpus exercises fractional-cent boundaries; V-NR vectors remain mandatory)

Cert ~152h. Canon 0287/283 steady. Zero finance regression.
