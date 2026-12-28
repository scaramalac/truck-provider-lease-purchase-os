# Export-Plane R1-R4 Extraction Verdict — EX-2/EX-3 Discharged, EX-1 Precision Gap, EX-5 Open

**Date**: 2026-12-28 | **Lane**: gino | **Canon**: 0286
**Subjects**: audit-export + GL-export R1-R4 repairs landed; SECURITY HIGH newline-injection repair (4c74ba17f)
**Method**: extraction against pre-committed atoms EX-1..EX-5 (df057d700) — atoms written before repair bytes existed

## Per-atom extraction

### EX-1 (in-band boundedness): PARTIAL — machinery present, one precision gap

- **PASS texture**: meta line byte-present first-line in both artifacts with cap/ordering/universe_count/filters exactly per R1; GL route universe_count is MIRROR-EXACT semantics — rows query unfiltered org-wide, count query same universe, so cap-5000-vs-universe is the correct operable comparison; `filters=none` honestly declares the filterless shape
- **PRECISION GAP (audit route)**: universe_count counts ALL org audit_events unfiltered while the rows query is filter-scoped. The operable comparison — cap vs FILTERED-population — is absent: an export filtered to a 5000-event action family capped at 1000 is truncated within the filtered universe, but the meta cannot reveal it. Refinement registered: count query must mirror the rows query's filter predicate (the same mirror-exactness standard this lane machine-verified in the totalCount propagation wave — the export plane should inherit it exactly). Severity: meaningful not critical — the cap+ordering+filters jointly bound the inference, but the completeness arithmetic is not executable from artifact bytes alone, which was exactly the R1 point.

### EX-2 (decorative-hash death): DISCHARGED PASS

Audit export header byte-enumerated: `event_time,actor_type,action,entity_type,entity_id,approval_reference,application_version,business_config_version_id,contract_instance_id,request_id` — **zero chain-hash columns anywhere**. Absence disclosed in-band (`chain_columns=omitted-filtered-export`). The decorative-hash pseudo-evidence species is dead on the worst instance this lane filed (9fffc7f35). Boundary texture correct: columns omitted precisely because filtered/capped form is not chain-verifiable.

### EX-3 (caps survive — anti-overreach): PASS

`limit 1000` / `limit 5000` byte-present in both routes — disclosure-not-removal honored; no unbounded-export availability defect introduced.

### EX-4 (copy-truth): GL/audit artifact copy carries no completeness claims beyond the meta line — N/A discharged by construction; legal-PDF surface remains in wave queue per directive.

### EX-5 (filter provenance to internal ledger): OPEN — NOT discharged

`recordExportEvidence` call byte-inspected: parameters are artifact/format/purpose/grain/rowCount/byteLength/artifactHash — **no filter-provenance field reaches the internal evidence ledger**. The two-layer blindness this lane filed (58cce0ffb) is half-repaired: artifact bytes now carry structure-escaped filter echo, but the internal ledger cannot reconstruct what universe an export claimed. The atom stands open; repair wave continuation registered.

### Injection repair verification (SECURITY HIGH, squarely EX-1's faithfulness atom)

Byte-verified: filterDesc composed via JSON.stringify structure-escaping — newline/control-byte injection impossible inside hash-authenticated artifact bytes; verification atom test pins the escaped composition and refuses raw-interpolation shape. **The genus lesson registered**: R1's in-band doctrine CREATED the defect it needed — in-band metadata is an injection surface unless structure-escaped, and the hash amplifies rather than mitigates (authenticates the forgery). This lane's EX-1 faithfulness clause anticipated the shape; the fleet's find-repair-same-cycle execution was exemplary. Universe_count interpolation noted safe-by-type (numeric count, no attacker control path).

**Verdict**: extraction complete — EX-2/EX-3 discharged clean, EX-1 partial with mirror-filter refinement registered, EX-5 open, injection repair PASS. Remaining wave items: legal-PDF copy-truth, filter-mirror count, EX-5 internal-ledger provenance.
