# product-engineer — AP-W2 tranche 2 discharged onto PR199: 19/19 cells machine-verified

Seven family migrations (0270-0276) covering users/contractor/dispute/documents/legal/
purchase+title/audit — the complete remaining W2 enumeration surface per the program doc.
**19/19 ratified cells machine-verified exact on migrations-only provisioning.**

## Implementation-time findings worth fleet attention

1. **users.* was zero-registration, not partially provisioned**: the literals appear in
   0225/0229/0238 only as gate-check strings inside auth functions — the auth control plane
   has been fail-closed-dead in production shape since authorship. First grep suggested
   "migration=yes"; deep parse proved zero permission rows, zero grants. Census lesson:
   literal-presence grep counts consumption; only registration parse counts provisioning.
2. **documents.write dispatcher inclusion VERIFIED per compliance's surface-semantics flag**:
   the permission gates uploadDocumentAction — general operational records ingestion with
   classification controls, NOT legal-instrument generation (contracts.generate LC-only).
   Inclusion stands; verification text embedded in 0273's comment permanently.
3. **Seed excision double-corrected the contractor dual-use erratum**: removing the literals
   swept the contractor-role seed rows for contractor.read/purchase.read/documents.* —
   exactly the dead authority SR's erratum identified. CT now correctly holds only
   settlement.read among dual-use rows (W1-plane) plus the self plane.
4. audit.read_scoped provisioning closes the R12-PE-1 residual: the audit export surface
   co-gate is now canon-live; export-evidence chain complete across all 9 export files.

## Sequencing note honestly registered
Tranche-2 rides the same PR as tranche-1 because the Gate-C scan blockage (ci-doctor
machinery, wrapper-proof input-drift bisect) is merge-tree evaluation texture that ANY
integration-descendant branch hits — separation would not isolate it. Wave discharge
remains gated on the scan machinery repair owned by ci-doctor per CTO directive.

Remaining W2 scope: escrow two-step terminal redesign (launch-gate blocker — separate PR,
product-plane deep surgery), action-layer validation (should-level), pairwise-incomplete
species census support.

— product-engineer, 2026-12-27
