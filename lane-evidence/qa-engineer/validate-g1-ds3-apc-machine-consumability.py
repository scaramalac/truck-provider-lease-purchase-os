#!/usr/bin/env python3
"""Evidence-only QA structural probe for off-integration G1 DS3/APC design bytes.

This is review machinery, not a product probe harness and not implementation
authorization. It intentionally reads git blobs so Windows checkout CRLF state
cannot alter canonical-byte measurements.
"""
import argparse
import hashlib
import json
import re
import subprocess
import sys
from collections import Counter, defaultdict
from pathlib import Path

BS = chr(92)
QUOTE = chr(34)
SAFE_INT = 2**53 - 1

ARTIFACTS = {
    "docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md": ("bd7d094813b703409474a503b101fa5eb307a6a90dd19194f74f55fe67791ff9", 77724, 1037),
    "docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md": ("dde2960cced7c44dced6f5fb0de963ca0f419e110813991f2dd39bbcaf41fb7a", 54987, 839),
    "docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md": ("0aff8cd5f5508d14b22c3ead3a3017cd9802019229ea8dfefa0d6e8d43709372", 46138, 458),
    "docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json": ("9e5701a8a9e8d87c299184dae084654150f614d320273de323370a6272a2d0e5", 65159, 1594),
    "docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json": ("d286fa9a10c71dae625cf855366570b58e523ce15d88c79a475e635d191e18fc", 260896, 7296),
    "docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md": ("e96566642cc1acbf8c36a3ad620ad986475eb68b63b857b90d4da86b56e2ea1a", 44534, 525),
    "docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md": ("205de59c86e89ced9a73d0da8bb64b352158ff0ecca1e99ed583f7867dbb4a97", 35648, 545),
    "docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md": ("373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2", 45726, 734),
    "docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md": ("52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec", 25209, 301),
    "docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json": ("302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba", 164680, 4912),
}
CANONICAL_JSON = {
    "docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json": ("ad6de23c012f94171723125927ee2672aae94f6701ba45dbe27a7b913e7afb11", 49647),
    "docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json": ("bda40b1c545779f737d2c3f3f2e291abe478e0b091de1a6c9e8e781e2b7e086c", 198652),
    "docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json": ("085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931", 109645),
}

INTERFACE_FIELDS = {
    "schemaVersion", "probeRunId", "probeRunEvidenceDigest", "probeId", "probeVersion", "probeTier",
    "organizationScope", "artifactUnderTest", "pinnedDesignRefs", "fixtureRegistryRef", "fixtures",
    "environmentRef", "extractorRef", "inputDigest", "outputDigest", "expectedOutcomeClass",
    "actualOutcomeClass", "result", "failureReasonCodes", "actor", "reviewArtifactRef", "startedAt",
    "completedAt", "confidentialityPosture", "auditRequirementClass", "auditEventRef", "correctsProbeRun",
    "policyRefs.vocabularyRegistryRef", "policyRefs.governancePolicyRegistryRef", "policyRefs.coverageMatrixRef",
    "policyRefs.canonicalJsonGrammarRef", "policyRefs.canonicalTimeGrammarRef",
    "policyRefs.structuredScopeGrammarRef", "policyRefs.sourceKeyNormalizationRef",
    "policyRefs.artifactRequirementMatrixRef", "policyRefs.derivationPolicyRef",
    "policyRefs.rowAdaptationMatrixRef", "policyRefs.accessPolicyRef", "policyRefs.snapshotDigestPolicyRef",
    "policyRefs.reasonCodeRegistryRef", "policyRefs.probeEvidenceSchemaRef",
    "policyRefs.controlledPopulationRegistryRef",
}


def esc(value):
    out = []
    for ch in value:
        code = ord(ch)
        if ch == QUOTE:
            out.append(BS + QUOTE)
        elif ch == BS:
            out.append(BS + BS)
        elif ch == chr(8):
            out.append(BS + "b")
        elif ch == chr(12):
            out.append(BS + "f")
        elif ch == chr(10):
            out.append(BS + "n")
        elif ch == chr(13):
            out.append(BS + "r")
        elif ch == chr(9):
            out.append(BS + "t")
        elif code < 0x20:
            out.append(BS + "u%04x" % code)
        elif 0xD800 <= code <= 0xDFFF:
            raise ValueError("unpaired surrogate")
        else:
            out.append(ch)
    return QUOTE + "".join(out) + QUOTE


def utf16_order(keys):
    def units(text):
        raw = text.encode("utf-16-be", "strict")
        return tuple(int.from_bytes(raw[i:i + 2], "big") for i in range(0, len(raw), 2))
    return sorted(keys, key=units)


def canon(value):
    if value is None:
        return "null"
    if value is True:
        return "true"
    if value is False:
        return "false"
    if isinstance(value, int) and not isinstance(value, bool):
        if abs(value) > SAFE_INT:
            raise ValueError("unsafe integer")
        return str(value)
    if isinstance(value, float):
        raise ValueError("floating point prohibited")
    if isinstance(value, str):
        return esc(value)
    if isinstance(value, list):
        return "[" + ",".join(canon(item) for item in value) + "]"
    if isinstance(value, dict):
        return "{" + ",".join(esc(key) + ":" + canon(value[key]) for key in utf16_order(value.keys())) + "}"
    raise TypeError(type(value).__name__)


def digest_obj(value):
    return hashlib.sha256(canon(value).encode("utf-8")).hexdigest()


def blob(commit, path):
    return subprocess.check_output(["git", "show", commit + ":" + path])


def record(result, name, passed, details):
    result["checks"].append({"name": name, "result": "pass" if passed else "fail", "details": details})
    if not passed:
        result["failedChecks"].append(name)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--commit", required=True)
    parser.add_argument("--json-out", required=True)
    args = parser.parse_args()

    result = {
        "schemaVersion": "qa-g1-ds3-apc-machine-consumability-probe-v1",
        "commit": args.commit,
        "posture": "evidence-only narrow QA machine-consumability review; no design adoption or implementation authorization",
        "checks": [],
        "failedChecks": [],
        "warnings": [],
    }

    blobs = {}
    for path in ARTIFACTS:
        try:
            blobs[path] = blob(args.commit, path)
        except subprocess.CalledProcessError:
            blobs[path] = None

    for path, (expected, size, lines) in ARTIFACTS.items():
        data = blobs[path]
        if data is None:
            record(result, "artifact-present:" + path, False, "missing git blob")
            continue
        actual = hashlib.sha256(data).hexdigest()
        record(result, "artifact-lf-identity:" + path, actual == expected and len(data) == size and data.count(b"\n") == lines and b"\r" not in data, {
            "sha256": actual, "bytes": len(data), "lines": data.count(b"\n"), "crBytes": data.count(b"\r"),
            "expectedSha256": expected, "expectedBytes": size, "expectedLines": lines,
        })

    parsed_json = {}
    for path, (expected, size) in CANONICAL_JSON.items():
        data = blobs.get(path)
        if data is None:
            record(result, "canonical-json:" + path, False, "missing git blob")
            continue
        try:
            parsed = json.loads(data.decode("utf-8"))
            canonical = canon(parsed).encode("utf-8")
            parsed_json[path] = parsed
            actual = hashlib.sha256(canonical).hexdigest()
            record(result, "canonical-json:" + path, actual == expected and len(canonical) == size, {
                "sha256": actual, "bytes": len(canonical), "expectedSha256": expected, "expectedBytes": size,
            })
        except Exception as exc:
            record(result, "canonical-json:" + path, False, type(exc).__name__ + ": " + str(exc))

    matrix_path = "docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json"
    apc_path = "docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md"
    if matrix_path not in parsed_json or blobs.get(apc_path) is None:
        result["verdict"] = "fail"
        write_result(result, args.json_out)
        return 1

    matrix = parsed_json[matrix_path]
    rows = matrix.get("rows", [])
    apc = blobs[apc_path].decode("utf-8")

    record(result, "matrix-version-shape", matrix.get("matrixVersion") == "HS-PROBE-COVERAGE-2026-12-18.v1" and matrix.get("schemaVersion") == "HS-PROBE-COVERAGE-SCHEMA-1" and matrix.get("canonicalSerialization") == "HS-CANON-JSON-1" and matrix.get("digestAlgorithm") == "sha256" and matrix.get("digestEncoding") == "lowercase_hex" and matrix.get("status") == "candidate_design_off_integration", {
        "matrixVersion": matrix.get("matrixVersion"), "schemaVersion": matrix.get("schemaVersion"), "status": matrix.get("status"),
    })

    contract_ids = []
    for line in apc.splitlines():
        match = re.match(r"^###\s+\d+(?:\.\d+)?\s+`([A-Z0-9-]+)`\s*$", line)
        if match:
            contract_ids.append(match.group(1))
    matrix_ids = sorted({row.get("probeId") for row in rows})
    record(result, "probe-heading-matrix-exact-match", sorted(contract_ids) == matrix_ids and len(contract_ids) == len(set(contract_ids)), {
        "contractProbeCount": len(contract_ids), "matrixProbeCount": len(matrix_ids),
        "missingInMatrix": sorted(set(contract_ids) - set(matrix_ids)),
        "extraInMatrix": sorted(set(matrix_ids) - set(contract_ids)),
    })
    record(result, "matrix-cardinality", len(matrix_ids) == 41 and len(rows) == 86, {"probeCount": len(matrix_ids), "rowCount": len(rows)})

    uniqueness_inputs = {
        "rowId": [row.get("rowId") for row in rows],
        "caseId": [row.get("caseId") for row in rows],
        "fixtureCase": [row.get("fixtureCase") for row in rows],
        "probeCase": [str((row.get("probeId"), row.get("caseId"))) for row in rows],
    }
    duplicate_details = {key: sorted(item for item, count in Counter(values).items() if count > 1) for key, values in uniqueness_inputs.items()}
    record(result, "row-case-key-uniqueness", not any(duplicate_details.values()), duplicate_details)

    by_probe = defaultdict(list)
    for row in rows:
        by_probe[row.get("probeId")].append(row)
    coverage_failures = []
    for probe_id in matrix_ids:
        counts = Counter(row.get("controlClass") for row in by_probe[probe_id])
        if counts.get("positive", 0) < 1 or counts.get("negative", 0) < 1:
            coverage_failures.append({"probeId": probe_id, "counts": dict(counts)})
    record(result, "positive-negative-coverage", not coverage_failures, {"failures": coverage_failures})

    controlled = matrix.get("schemaControlledValues", {})
    enum_failures = []
    for row in rows:
        for field in ["controlClass", "expectedOutcomeClass", "fixtureCaseVersion", "negativeControlClass", "probeVersion", "auditRequirementClass"]:
            if row.get(field) not in controlled.get(field, []):
                enum_failures.append({"rowId": row.get("rowId"), "field": field, "value": row.get(field)})
        for tier in row.get("tiers", []):
            if tier not in controlled.get("tier", []):
                enum_failures.append({"rowId": row.get("rowId"), "field": "tiers", "value": tier})
    record(result, "controlled-enums", not enum_failures, {"failures": enum_failures})

    missing_artifacts = sorted({key for row in rows for key in row.get("requiredArtifactRefKeys", [])} - set(matrix.get("artifactRefCatalog", {})))
    missing_policies = sorted({key for row in rows for key in row.get("requiredPolicyKeys", [])} - set(matrix.get("policyCatalog", {})))
    record(result, "artifact-policy-reference-closure", not missing_artifacts and not missing_policies, {
        "missingArtifactKeys": missing_artifacts, "missingPolicyKeys": missing_policies,
    })

    catalog_paths = {
        "canonical_grammar": "docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md",
        "controlled_vocabulary_registry": "docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json",
        "governance_policy_registry": "docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json",
        "source_envelope_contract": "docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md",
        "canonical_entity_contract": "docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md",
        "snapshot_resolver_contract": "docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md",
        "domain_contract_context": "docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md",
        "implementation_plan_context": "docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md",
    }
    catalog_failures = []
    for key, path in catalog_paths.items():
        entry = matrix.get("artifactRefCatalog", {}).get(key, {})
        data = blobs.get(path)
        lf_actual = hashlib.sha256(data).hexdigest() if data is not None else None
        if entry.get("canonicalLFSha256") != lf_actual:
            catalog_failures.append({"key": key, "field": "canonicalLFSha256", "declared": entry.get("canonicalLFSha256"), "actual": lf_actual})
        if path in parsed_json and "canonicalJsonSha256" in entry:
            json_actual = digest_obj(parsed_json[path])
            if entry.get("canonicalJsonSha256") != json_actual:
                catalog_failures.append({"key": key, "field": "canonicalJsonSha256", "declared": entry.get("canonicalJsonSha256"), "actual": json_actual})
    record(result, "artifact-catalog-exact-pins", not catalog_failures, {"failures": catalog_failures})

    duplicate_reference_rows = []
    for row in rows:
        policy_dupes = sorted(key for key, count in Counter(row.get("requiredPolicyKeys", [])).items() if count > 1)
        artifact_dupes = sorted(key for key, count in Counter(row.get("requiredArtifactRefKeys", [])).items() if count > 1)
        if policy_dupes or artifact_dupes:
            duplicate_reference_rows.append({"rowId": row["rowId"], "policyDuplicates": policy_dupes, "artifactDuplicates": artifact_dupes})
    if duplicate_reference_rows:
        result["warnings"].append({"name": "duplicate-reference-keys", "details": duplicate_reference_rows})

    mandatory_failures = []
    for row in rows:
        fields = set(row.get("mandatoryEvidenceFields", []))
        missing = sorted(INTERFACE_FIELDS - fields)
        extra = sorted(fields - INTERFACE_FIELDS)
        if missing or extra:
            mandatory_failures.append({"rowId": row.get("rowId"), "missing": missing, "extra": extra})
        if any(tier in {"implementation_executable", "integration_negative", "replay_verification"} for tier in row.get("tiers", [])) and "environmentRef" not in fields:
            mandatory_failures.append({"rowId": row.get("rowId"), "missing": ["environmentRef for implementation/integration/replay tier"], "extra": []})
    record(result, "mandatory-evidence-fields", not mandatory_failures, {"failures": mandatory_failures, "interfaceFieldCount": len(INTERFACE_FIELDS)})

    digest_mismatches = []
    for row in rows:
        inferred_input = {key: value for key, value in row.items() if key != "fixtureCaseSpecDigest"}
        recomputed = digest_obj(inferred_input)
        if recomputed != row.get("fixtureCaseSpecDigest"):
            digest_mismatches.append({"rowId": row.get("rowId"), "recomputed": recomputed, "declared": row.get("fixtureCaseSpecDigest")})
    record(result, "fixture-case-spec-digest-recompute-under-inferred-row-rule", not digest_mismatches, {
        "matchedRows": len(rows) - len(digest_mismatches), "rowCount": len(rows), "mismatches": digest_mismatches[:5],
        "inferredRule": "canonical JSON SHA-256 over the complete row object excluding only fixtureCaseSpecDigest",
    })
    result["warnings"].append({
        "name": "fixture-case-spec-digest-construction-implicit",
        "details": {
            "observed": "all rows recompute under the inferred row-minus-digest rule",
            "defect": "the contract does not normatively state that exact input-object construction; implementers must infer or reverse-engineer whether rowId, policy keys, evidence fields, audit class, tiers, and outcome metadata are inside the digest input",
        },
    })

    array_order_measurements = {}
    for field in ["tiers", "requiredArtifactRefKeys", "requiredPolicyKeys", "mandatoryEvidenceFields"]:
        values = [row.get(field, []) for row in rows]
        array_order_measurements[field] = {
            "uniqueOrderings": len({tuple(value) for value in values}),
            "lexicographicallySortedRows": sum(1 for value in values if value == sorted(value)),
            "rowCount": len(values),
        }
    result["warnings"].append({
        "name": "matrix-array-ordering-semantics-undeclared",
        "details": {
            "canonRule": "HS-CANON-JSON-1 requires array order to be semantically fixed by schema or canonicalized by an explicitly named sort rule",
            "observed": array_order_measurements,
            "defect": "the acceptance contract/matrix do not explicitly declare whether tiers, artifact keys, policy keys, and mandatory evidence-field arrays are semantic ordered tuples, dependency order, interface order, or canonically sorted sets; those ordering choices nevertheless change canonical JSON bytes and every inferred fixtureCaseSpecDigest",
        },
    })

    outcome_failures = []
    for row in rows:
        if row.get("controlClass") == "positive" and row.get("expectedOutcomeClass") != "accepted_within_scope":
            outcome_failures.append({"rowId": row.get("rowId"), "problem": "positive control does not expect accepted_within_scope"})
        if row.get("controlClass") == "negative" and row.get("expectedOutcomeClass") == "accepted_within_scope":
            outcome_failures.append({"rowId": row.get("rowId"), "problem": "negative control expects accepted_within_scope"})
    record(result, "control-outcome-coherence", not outcome_failures, {"failures": outcome_failures})

    boundary_terms = [
        "no physical fixture registry exists and none is claimed",
        "implementation-tier probes are implemented under approved file allowlists",
        "test harness implementation, product implementation, schema migration, resolver implementation, adapter implementation",
    ]
    missing_terms = [term for term in boundary_terms if term not in apc]
    record(result, "implementation-authorization-boundary-present", not missing_terms, {"missingTerms": missing_terms})

    ordering = re.findall(r"^(\d+)\.", apc[apc.find("## 12. Validation contract"):apc.find("## 13. Open decisions")], flags=re.MULTILINE)
    if ordering != sorted(ordering, key=int):
        result["warnings"].append({"name": "validation-contract-numbering-nonmonotonic", "details": {"observedOrder": ordering}})

    result["measurements"] = {
        "probeIds": len(matrix_ids),
        "rows": len(rows),
        "positiveRows": sum(1 for row in rows if row.get("controlClass") == "positive"),
        "negativeRows": sum(1 for row in rows if row.get("controlClass") == "negative"),
        "uniqueFixtureCases": len({row.get("fixtureCase") for row in rows}),
        "uniqueFixtureCaseDigests": len({row.get("fixtureCaseSpecDigest") for row in rows}),
        "duplicateReferenceRows": len(duplicate_reference_rows),
        "arrayOrder": array_order_measurements,
    }
    result["verdict"] = "fail" if result["failedChecks"] else "pass-with-warnings" if result["warnings"] else "pass"
    write_result(result, args.json_out)
    return 0 if not result["failedChecks"] else 1


def write_result(result, path):
    Path(path).write_text(json.dumps(result, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    sys.exit(main())
