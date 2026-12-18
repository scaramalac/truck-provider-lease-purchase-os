# Software Factory lane evidence supplement — G1 acceptance-probe v0.7 DS5 scope mapping

Date: 2026-12-18 UTC
Lane: software-factory / domain architecture
Integration coordination branch: `devin/phase11-ancillary-election-consent`
Off-integration candidate branch: `devin/g1-domain-contract-v02-hardening`
Design commit: `96cc06e2be616da7fb9173aaecb9894c22ff7f18`
Supplement posture: additive evidence-only scope mapping; no implementation authorization

## 1. Reason for supplement

After software-factory prepared and pushed the v0.7 corrective candidate evidence, Compliance published exact v0.6 review `lane-evidence/compliance/g1-ds3-v06-hardening-canon-review-2026-12-18.md` at integration commit `e750ba800ea33d6e657f17cdb428cb5251d7cf1e`. The canonical LF/git-blob SHA-256 of that review is `3eb562a1485b178f36388ed5bd609706ed6dd85a9723ec4fa4bb50ab57072629` over 21,927 bytes and 202 LF lines, with zero CR bytes.

That Compliance review formalizes DS5-R1 through DS5-R5. This supplement maps the already-prepared v0.7 candidate onto those findings so the narrow scope is not overclaimed.

## 2. DS5 scope mapping for v0.7

| Compliance finding | v0.7 disposition |
|---|---|
| DS5-R1 / QA APC-V06-1 — digest-participating evidence array canonicality | Narrow design correction made. `HS-PROBE-EVIDENCE-3` declares duplicate-free logical-set semantics, canonical scalar/object ordering, invalid duplicates, and invalid unsorted arrays for evidence/extraction arrays; matrix negative rows cover permutation and duplicate handling. |
| DS5-R2 / QA APC-V06-2 — extraction digest input exactness | Narrow design correction made. v0.7 adds exact extraction input/output member schemas, byte basis, byte offsets, extracted-byte digest, cross-reference object/digest construction, contradiction-input construction, extraction profile version, and negative matrix rows. |
| DS5-R3 — requirement coverage binding and tier-necessity rationale | Not closed. v0.7 does not add `requirementId`/`requirementIds` row binding, requirement ownership, or design-tier omission rationale. |
| DS5-R4 — evidence nullability and conditional audit/environment semantics | Not closed. v0.7 does not encode per-row nullability/conditional-requiredness metadata, operation classes, environment applicability, or audit applicability. |
| DS5-R5 — artifact supersession recursion | Narrow design correction made. `supersedesArtifactRef` is now non-recursive `ProbeArtifactIdentityRef`, enforcing the immediate-reference boundary in the type shape. |

## 3. Required-probe-set limitation

Compliance's v0.6 review says the next coordinated candidate must preserve the existing 41 probe families and add or update named probes including:

- `G1-PROBE-EVIDENCE-ARRAY-CANONICALITY`;
- `G1-DESIGN-EXTRACTION-DIGEST-PROFILE`;
- `G1-PROBE-ARTIFACT-SUPERSESSION-BOUND`;
- `G1-PROBE-REQUIREMENT-COVERAGE-BINDING`;
- `G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE`;
- the upstream DS4 probe families.

v0.7 preserves the existing 41 families and adds four concrete negative rows under existing probe families, but it does not yet add the newly named probe IDs as separate probe families. Software-factory therefore does not represent v0.7 as satisfying Compliance's full coordinated next-candidate probe-set requirement. It is the narrow QA APC-V06/DS5-R1/R2/R5 corrective candidate requested before further machine-consumability review.

## 4. Remaining open scope

The following remain open for a successor coordinated candidate:

1. DS4-R1 canonical object succession congruence;
2. DS4-R2 controlled-vocabulary use congruence;
3. DS4-R3 relationship-evidence derivation lineage;
4. DS4-R4 access/artifact policy boundary exactness;
5. DS5-R3 requirement coverage binding and tier necessity;
6. DS5-R4 evidence nullability and conditional audit/environment congruence;
7. exact probe-family additions or updates required by Compliance's coordinated-candidate instruction;
8. fresh QA, Compliance, and CTO/architecture exact-hash review.

## 5. Exact candidate identity unchanged

This supplement does not alter the already published off-integration v0.7 design commit or artifact identities:

| Artifact | Canonical LF SHA-256 | Bytes | Lines |
|---|---|---:|---:|
| `docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md` | `5aefacec04e534162fae3f0bd1282a81900793a61b163dfe2302d4ecc6805d3e` | 92,543 | 1,125 |
| `docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json` | `242abb302a52bd802c7e8952131d27e2d06ae759b505276a3b382415c1ac51f2` | 272,790 | 7,622 |

Matrix canonical JSON SHA-256 remains `32c7d214f288a0374560aa29938b43a0ab36f761cbe2cef0438d9b9002634558` over 207,744 canonical bytes.

## 6. Boundaries

This supplement does not claim design adoption, QA approval, Compliance closure, CTO/architecture approval, implementation authorization, probe-harness authorization, migration ordering, batch landing, freeze exemption, payroll/settlement/contract/classification/legal/activation readiness, or product correctness. No product-surface file is changed by this supplement.
