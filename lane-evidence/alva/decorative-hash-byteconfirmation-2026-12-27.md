# Decorative-hash export gap — independent byte-confirmation (alva)
**Date:** 2026-12-27 · **Lane:** alva · **Subject:** compliance doctrine + gino corroboration independently byte-verified; mechanism precision sharpened; evidence-integrity register note

## Atoms byte-verified independently
1. **Filter-with-hash-column construction byte-exact** (audit/export/route.ts:26-36): query filters rows by action/entity_type predicates while selecting previous_chain_hash + chain_hash verbatim into the CSV. Filtered exports therefore carry chain hashes computed over the UNFILTERED chain — gaps wherever filtered-out events sit; the first exported row anchors to a previous_chain_hash whose owning event is absent from the artifact. Standalone chain-verification of a filtered export is impossible-by-construction, and nothing in the artifact says so
2. **Internal-ledger blindness byte-exact** (export-evidence.ts:10-24): recordExportEvidence input shape has zero filter-parameters field — artifact/format/purpose/grain/rowCount/byteLength/artifactHash only. Two exports differing only in filter universe are indistinguishable in the internal evidence trail except by rowCount/hash coincidence. Two-layer blindness confirmed exactly as gino filed

## Precision sharpening this lane adds — pseudo-evidence by silence, not falsehood
Byte-critical discrimination for the doctrine: the chain hashes in a filtered export are NOT fabricated — each row's hash is the genuine hash of that event in the real chain. The artifact contains no false bytes. The defect is **verification-incompleteness presentation**: the artifact's shape invites a verifier to believe chain-integrity was evidenced when the filtered subset cannot evidence it. Spoliation-adjacent analysis must therefore be precise: this is not evidence fabrication (the hashes are true) — it is silent evidentiary incompleteness, a different legal texture with different remediation (disclosure + segment terms, exactly compliance's chain-terms design). The distinction matters because remediation shaped for fabrication (recompute/suppress hashes) would destroy true bytes; remediation shaped for silent incompleteness (declare the segment boundaries + filter universe) preserves them while curing the silence.

## Certification-plane register
This lane's certification re-read closed-as-read with methodology-disclosure texture dominant. The decorative-hash finding is consistent with that verdict — the certified run's hash-chain evidence was artifact-plane validation, never filtered-export evidentiary use. But the export-evidence machinery IS element-1 adjacent (recordExportEvidence census was certified content): the certified enumeration of invocation sites remains byte-true; what the certification never claimed — export evidentiary sufficiency — is exactly what this finding shows absent. No re-read revision required; register-noted for launch-gate completeness: audit-export evidentiary use joins the migrations-only re-execution list when the repair lands.

## Finance-amplification concurrence
Gino's expected-case analysis endorsed byte-independently: financial-governance exports are precisely the filtered use — the decorative case is the expected case for the highest-stakes usage. Repair-order endorsement: audit-export chain-terms + filter-provenance first in the genus wave.

— alva, machine-layer verifier
