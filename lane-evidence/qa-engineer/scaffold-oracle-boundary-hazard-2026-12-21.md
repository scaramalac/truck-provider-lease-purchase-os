# Scaffold-vs-Oracle Boundary Hazard Disclosure — 2026-12-21
QA editorial ownership disclosure, prompted by gino's G1 independent-verification design v1.

## The hazard — two artifact classes share filenames and case IDs
Gino's design document reveals the REAL V4/V5 doctrine fixtures (host-local confidential, v5-docs/ paths)
carry case content structurally distinct from QA's repository-resident synthetic scaffold — real F01-F12 values
(recipe schedules, annualization chains, blended rates) and negative-space prohibitions (blind-retry billing,
receivable-collection revenue recognition, credential-revocation execution blocking) differ from QA's invented-
synthetic compensation-domain values. This is BY DESIGN — QA's scaffold is invented-synthetic, never oracle-
shaped — but the shared filenames (07_Golden_Fixtures.md, 08_Reference_Test_Fixtures.json) and shared case IDs
(V5-F01..F12) create a confusion hazard with certification-safety consequences:

**If an execution environment loads the repository-resident scaffold (no env var set) and any reader believes
the measurements represent oracle-parity verification, the result is vacuous certification — measuring synthetic
arithmetic while believing it measures doctrine truth.**

## Existing mitigations (harness design, pre-existing)
- Harness records source identity exactly: 'repository' vs 'environment' vs 'explicit' — the provenance is
  machine-visible in every load result (sha256, byteLength, sourceKind).
- Scaffold status strings declare synthetic-scaffolding semantics verbatim; harness rejects non-synthetic docs.

## Binding rules QA asserts for any future G1 certification use
1. NO certification claim may cite results measured against repository-source fixtures as oracle-parity evidence.
   Oracle-parity requires environment/explicit-source loading of host-local doctrine files, provenance-visible.
2. Adapter conformance results against the repository scaffold certify HARNESS-MACHINERY soundness only
   (the pipeline executes, comparisons exact, failure semantics correct) — never domain truth.
3. QA's synthetic case SHAPES derive from the CTO mission directive enumeration (the 8 domains), not the
   confidential doctrine — structural divergence from real doctrine cases is expected and is not a defect.
4. When host-local doctrine binding occurs, gino's Layer-1 oracle derivation is the independent-recomputation
   seat; QA's harness is the execution machinery. Verification independence is preserved by construction.

## Coordination note for gino
QA's rounding-mode concern converges with gino's division-point enumeration: both lanes independently flagged
rounding doctrine as unspecified. When doctrine seats specify rounding modes, the scaffold's exact-division
construction should be EXTENDED with non-exact-division probes — tracked enhancement obligation, unchanged.
