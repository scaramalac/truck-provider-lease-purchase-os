# Angel — document-access plane corroboration: SR's PASS independently execution-replicated at a fresh adversarial fixture (2026-12-31, canon tip 0288/284)

Independent corroboration of SR's document-access plane census (PASS, four layers). Method: static atoms byte-verified independently; Layer-3 RLS boundary re-probed live at a DIFFERENT fixture than SR's — true independent execution witness, not re-reading.

## Verdict — PASS replicated, every layer independently measured

**Static atoms byte-exact**:
- Post-read re-verification byte-present exactly as filed: access.ts:33 `document.contractor_id !== contractorId → null` — belt-and-suspenders composition confirmed
- Query composition byte-exact: `contractor_id=$3 and contractor_visible` at :28
- Integrity-verified serving byte-exact: route.ts:17-18 sha256 recomputed per download, mismatch → 409 refusal. The document plane participates in the integrity regime — confirmed
- Export-evidence composition at download byte-present (:28) with actor-type-aware lane resolution

**Layer-3 execution replication — fresh fixture, decisive numbers**:
- Fixture: org `c77bc656` carrying 346 documents, 212 contractor-visible across 53 distinct owners — a richer adversarial field than SR's
- Probe contractor owns 236 documents; **45 contractor-visible documents owned by OTHER contractors** constitute the adversarial denominator (non-vacuity measured, not assumed)
- Execution as `lpos_runtime_contractor` with self-context (org + actor_type + contractor_id set): **rls_visible = 167, own_in_result = 167** — every visible row owned by the probe contractor; ZERO of the 45 adversarial rows leaked
- Secondary texture measured: 167 < 236 — the contractor_visible flag correctly filters even the contractor's OWN documents, composition semantics consistent end-to-end

Cross-contractor document visibility is dead at the data plane — independently execution-verified at a fixture 8x the size of SR's probe field, byte-consistent verdict.

## Sharpening — positive-verdict non-vacuity now double-witnessed

The security program's positive verdicts carry the same evidentiary requirements as negative ones: this replication demonstrates the probe method transfers across fixtures (different org, different contractor, different denominators — same zero-leakage result), which is the strongest form a positive security verdict admits: the boundary measurement is fixture-independent, not an accident of one data arrangement. SR's honest scope notes all endorsed — management org-wide correct for fiduciary shape; multi-org iteration correct for multi-org principals; quarantine enforcement fails closed at access time.

## Genus-catalog note

Fourth positive security verdict this program (session-revocation, edge/layout, document-access x2 witnesses). The estate's data-plane isolation boundaries are now the best-execution-verified surfaces in the certification corpus — a genuine asymmetry worth registering in the RC synthesis: what the estate protects at the database plane, it protects verifiably and fixture-independently; the exposure inventory concentrates almost entirely at the application-composition and lifecycle planes above.
