#!/usr/bin/env python3
"""Evidence-only Compliance structural probe for off-integration G1 acceptance-probe v1.3/DS4 design bytes, adapted from QA v0.8 validator mechanics.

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
    "docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md": ("0b17f7968e78057076e9fa7d4516c1e84daa3ebd1d86794e2403960ceb256506", 136956, 1503),
    "docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md": ("9e776fc15d52177c4834810315d944af5d1c7ec84801ef301bc5351b9f81289f", 64764, 975),
    "docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md": ("bff3c4aa73bdbc25262322bd0a311516d3de6015933bbdd00adc8acb9a1bffc9", 49940, 481),
    "docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json": ("365d476334a88c3166d2e8c1d7484e682bd1b458c3a5589ab40fd0338669eff1", 109074, 2500),
    "docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json": ("0d9437928b1a6e71afb67c9d220c50da852803b053c42b90a91ef50fb5c7e0a7", 1196493, 30702),
    "docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json": ("c529b4d525819b2cfa10abeea6359619107589b40d20cd6af0018769ff08aada", 1270890, 32844),
    "docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json": ("43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521", 18734, 424),
    "docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md": ("f17fcdc84b07e4098dca1f006643d1838eac8a805f0a059fa2eafb1ad77f7278", 47157, 544),
    "docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md": ("acbf6cea08bdec53b42f0ef4298db731127e8e6b34a001a95796906d320686d3", 38451, 533),
    "docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md": ("373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2", 45726, 734),
    "docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md": ("52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec", 25209, 301),
    "docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json": ("087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e", 210354, 6142),
}
CANONICAL_JSON = {
    "docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json": ("b166993503bac558b68b4018a676e0ae436ad99a573b9d3ab7ceae6188b60497", 84239),
    "docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json": ("2ca9cf82f17ef1f62fb9e63df180bbeed4350a74f8a5e1e4102ba4b429f585c0", 874728),
    "docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json": ("2fc58f1a5ce68c231f8f1a3449a93e1a2115735f3d60a928c50dfb004e4c388d", 1010145),
    "docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json": ("24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b", 15323),
    "docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json": ("f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929", 141025),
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
        "schemaVersion": "compliance-g1-apc-v12-machine-consumability-probe-v1",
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

    record(result, "matrix-version-shape", matrix.get("matrixVersion") == "HS-PROBE-COVERAGE-2026-12-18.v11" and matrix.get("schemaVersion") == "HS-PROBE-COVERAGE-SCHEMA-3" and matrix.get("canonicalSerialization") == "HS-CANON-JSON-1" and matrix.get("digestAlgorithm") == "sha256" and matrix.get("digestEncoding") == "lowercase_hex" and matrix.get("status") == "candidate_design_off_integration", {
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
    record(result, "matrix-cardinality", len(matrix_ids) == 52 and len(rows) == 120, {"probeCount": len(matrix_ids), "rowCount": len(rows)})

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
        for field in ["controlClass", "expectedOutcomeClass", "fixtureCaseVersion", "negativeControlClass", "probeVersion", "environmentShapeClass", "requirementBindingPopulationClass"]:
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
        "design_extraction_profile": "docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json",
        "design_contradiction_rules": "docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json",
    }
    catalog_failures = []
    for key, path in catalog_paths.items():
        entry = matrix.get("artifactRefCatalog", {}).get(key, {})
        data = blobs.get(path)
        lf_actual = hashlib.sha256(data).hexdigest() if data is not None else None
        declared_lf = entry.get("canonicalLFSha256")
        if declared_lf is None:
            if not entry.get("digestBootstrapRule"):
                catalog_failures.append({"key": key, "field": "canonicalLFSha256", "problem": "null digest without bootstrap rule"})
        elif declared_lf != lf_actual:
            catalog_failures.append({"key": key, "field": "canonicalLFSha256", "declared": declared_lf, "actual": lf_actual})
        if path in parsed_json and "canonicalJsonSha256" in entry:
            declared_json = entry.get("canonicalJsonSha256")
            json_actual = digest_obj(parsed_json[path])
            if declared_json is None:
                if not entry.get("digestBootstrapRule"):
                    catalog_failures.append({"key": key, "field": "canonicalJsonSha256", "problem": "null digest without bootstrap rule"})
            elif declared_json != json_actual:
                catalog_failures.append({"key": key, "field": "canonicalJsonSha256", "declared": declared_json, "actual": json_actual})
    record(result, "artifact-catalog-exact-pins", not catalog_failures, {"failures": catalog_failures})

    # v1.2 canon review addition: exact version congruence, not merely digest recomputation.
    version_pin_failures = []
    matrix_artifact_version = matrix.get("artifactRefCatalog", {}).get("probe_coverage_matrix", {}).get("artifactVersion")
    matrix_policy_version = matrix.get("policyCatalog", {}).get("probe_coverage_matrix", {}).get("policyId")
    if matrix_artifact_version != matrix.get("matrixVersion"):
        version_pin_failures.append({"surface": "matrix artifactRefCatalog.probe_coverage_matrix.artifactVersion", "actual": matrix_artifact_version, "expected": matrix.get("matrixVersion")})
    if matrix_policy_version != matrix.get("matrixVersion"):
        version_pin_failures.append({"surface": "matrix policyCatalog.probe_coverage_matrix.policyId", "actual": matrix_policy_version, "expected": matrix.get("matrixVersion")})
    extraction_artifact_version = matrix.get("artifactRefCatalog", {}).get("design_extraction_profile", {}).get("artifactVersion")
    extraction_policy_version = matrix.get("policyCatalog", {}).get("design_extraction_profile", {}).get("policyId")
    record(result, "matrix-self-version-catalog-congruence", not version_pin_failures, {"failures": version_pin_failures})

    upstream_pin_failures = []
    vocab_v1_terms = [
        "HS-VOCAB-REG-2026-12-17.v1",
        "302fa118d098dbc947a23e2528f8714440bc62099631cd5adadbb9f87d2d8dba",
        "085cd476beb99739437448cf296a43dabf00e38e6338a2c8df44f177a8a98931",
    ]
    vocab_v2_terms = [
        "HS-VOCAB-REG-2026-12-18.v2",
        "087151a5e80e91ebed72fcc44aa0392599d7745c3a719720d4b3ff8af2f44f2e",
        "f234f9c77eccc1d39a3d2be456eda37f14837a5a417852c3e9e5e7a10412f929",
    ]
    grammar_text = blobs["docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md"].decode("utf-8")
    source_text = blobs["docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md"].decode("utf-8")
    for term in vocab_v1_terms:
        if term in grammar_text:
            upstream_pin_failures.append({"artifact": "canonical_grammar", "problem": "stale v1 controlled-vocabulary identity remains", "term": term})
    for term in vocab_v2_terms:
        if term not in grammar_text:
            upstream_pin_failures.append({"artifact": "canonical_grammar", "problem": "exact v2 controlled-vocabulary identity missing", "term": term})
    if vocab_v1_terms[2] in source_text:
        upstream_pin_failures.append({"artifact": "source_contract", "problem": "v2 registry version is paired with stale v1 canonical JSON digest", "term": vocab_v1_terms[2]})
    record(result, "upstream-controlled-vocabulary-pin-congruence", not upstream_pin_failures, {"failures": upstream_pin_failures})

    matrix_pin_match = re.search(r"coverage matrix has canonical JSON SHA-256 `([0-9a-f]{64})`, ([\d,]+) canonical LF lines, and ([\d,]+) canonical LF bytes", apc)
    matrix_pin_failures = []
    if matrix_pin_match is None:
        matrix_pin_failures.append({"problem": "matrix identity prose statement not found"})
    else:
        declared_json_hash, declared_lines_text, declared_lf_bytes_text = matrix_pin_match.groups()
        lf_expected_sha, lf_expected_bytes, lf_expected_lines = ARTIFACTS[matrix_path]
        json_expected_sha, json_expected_bytes = CANONICAL_JSON[matrix_path]
        actual_blob = blobs[matrix_path]
        comparisons = [
            ("canonicalJsonSha256", declared_json_hash, json_expected_sha),
            ("canonicalLFSha256Context", lf_expected_sha, hashlib.sha256(actual_blob).hexdigest()),
            ("canonicalLFLines", int(declared_lines_text.replace(",", "")), lf_expected_lines),
            ("canonicalLFBytes", int(declared_lf_bytes_text.replace(",", "")), lf_expected_bytes),
        ]
        for field, declared, actual in comparisons:
            if declared != actual:
                matrix_pin_failures.append({"field": field, "declared": declared, "actual": actual})
    record(result, "acceptance-matrix-pin-prose-exact", not matrix_pin_failures, {"failures": matrix_pin_failures})

    self_version_failures = []
    stale_self_refs = re.findall(r"This v(?:0\.[0-7]|1\.[01]) acceptance-probe contract", apc)
    if stale_self_refs:
        self_version_failures.append({"problem": "stale acceptance-contract self-version reference", "matches": stale_self_refs})
    if "This v1.3 acceptance-probe contract" not in apc:
        self_version_failures.append({"problem": "exact v1.3 acceptance-contract self-version reference missing"})
    record(result, "acceptance-self-version-reference-exact", not self_version_failures, {"failures": self_version_failures})

    duplicate_reference_rows = []
    for row in rows:
        policy_dupes = sorted(key for key, count in Counter(row.get("requiredPolicyKeys", [])).items() if count > 1)
        artifact_dupes = sorted(key for key, count in Counter(row.get("requiredArtifactRefKeys", [])).items() if count > 1)
        if policy_dupes or artifact_dupes:
            duplicate_reference_rows.append({"rowId": row["rowId"], "policyDuplicates": policy_dupes, "artifactDuplicates": artifact_dupes})
    record(result, "reference-array-duplicates-absent", not duplicate_reference_rows, {"failures": duplicate_reference_rows})

    unconditional_fields = {
        "actor", "actualOutcomeClass", "artifactUnderTest", "auditRequirementClass", "completedAt", "confidentialityPosture",
        "expectedOutcomeClass", "failureReasonCodes", "fixtureRegistryRef", "fixtures", "inputDigest", "organizationScope",
        "outputDigest", "pinnedDesignRefs", "policyRefs.accessPolicyRef", "policyRefs.artifactRequirementMatrixRef",
        "policyRefs.canonicalJsonGrammarRef", "policyRefs.canonicalTimeGrammarRef", "policyRefs.controlledPopulationRegistryRef",
        "policyRefs.coverageMatrixRef", "policyRefs.derivationPolicyRef", "policyRefs.governancePolicyRegistryRef",
        "policyRefs.probeEvidenceSchemaRef", "policyRefs.reasonCodeRegistryRef", "policyRefs.rowAdaptationMatrixRef",
        "policyRefs.snapshotDigestPolicyRef", "policyRefs.sourceKeyNormalizationRef", "policyRefs.structuredScopeGrammarRef",
        "policyRefs.vocabularyRegistryRef", "probeId", "probeRunEvidenceDigest", "probeRunId", "probeTier", "probeVersion",
        "result", "schemaVersion", "startedAt",
    }
    conditional_only_fields = {
        "environmentRef", "extractorRef", "reviewArtifactRef", "auditEventRef", "correctsProbeRun",
        "applicationSchemaVersion", "migrationManifestDigest", "databaseShapeDigest",
    }
    mandatory_failures = []
    for row in rows:
        fields = set(row.get("mandatoryEvidenceFields", []))
        missing = sorted(unconditional_fields - fields)
        extra = sorted(fields - unconditional_fields)
        conditional_present = sorted(fields & conditional_only_fields)
        if missing or extra or conditional_present:
            mandatory_failures.append({"rowId": row.get("rowId"), "missing": missing, "extra": extra, "conditionalPresent": conditional_present})
    record(result, "mandatory-evidence-fields-unconditional-only", not mandatory_failures, {"failures": mandatory_failures, "unconditionalFieldCount": len(unconditional_fields)})

    tier_keys = ["design_structural", "implementation_executable", "integration_negative", "replay_verification"]
    schema3_row_keys = {
        "auditApplicabilityByTier", "caseId", "conditionalEvidenceFieldRequirements", "controlClass", "environmentApplicabilityByTier",
        "environmentShapeClass", "expectedOutcomeClass", "fixtureCase", "fixtureCaseSpecDigest", "fixtureCaseVersion", "fixtureFamily",
        "inputClass", "mandatoryEvidenceFields", "negativeControlClass", "operationClassByTier", "probeId", "probeVersion",
        "requiredArtifactRefKeys", "requiredPolicyKeys", "requirementBindingPopulationClass", "requirementCoverageBindings", "rowId", "tiers",
    }
    schema3_failures = []
    for row in rows:
        if set(row.keys()) != schema3_row_keys:
            schema3_failures.append({"rowId": row.get("rowId"), "problem": "row member shape inexact", "missing": sorted(schema3_row_keys - set(row.keys())), "extra": sorted(set(row.keys()) - schema3_row_keys)})
    record(result, "schema3-row-member-exactness", not schema3_failures, {"failures": schema3_failures[:10], "expectedMemberCount": len(schema3_row_keys)})

    tier_map_failures = []
    tier_map_specs = [
        ("operationClassByTier", "operationClass"),
        ("environmentApplicabilityByTier", "environmentTierApplicability"),
        ("auditApplicabilityByTier", "auditTierApplicability"),
    ]
    for row in rows:
        row_tiers = set(row.get("tiers", []))
        for map_name, controlled_name in tier_map_specs:
            mapping = row.get(map_name, {})
            if sorted(mapping.keys()) != tier_keys:
                tier_map_failures.append({"rowId": row.get("rowId"), "map": map_name, "problem": "tier keys inexact", "keys": sorted(mapping.keys())})
                continue
            for tier in tier_keys:
                value = mapping.get(tier)
                if value not in controlled.get(controlled_name, []):
                    tier_map_failures.append({"rowId": row.get("rowId"), "map": map_name, "tier": tier, "problem": "value outside controlled vocabulary", "value": value})
                if tier not in row_tiers and value != "tier_not_applicable":
                    tier_map_failures.append({"rowId": row.get("rowId"), "map": map_name, "tier": tier, "problem": "absent tier does not use tier_not_applicable", "value": value})
                if tier in row_tiers and value == "tier_not_applicable":
                    tier_map_failures.append({"rowId": row.get("rowId"), "map": map_name, "tier": tier, "problem": "present tier uses tier_not_applicable"})
        if "design_structural" in row_tiers:
            if row.get("operationClassByTier", {}).get("design_structural") != "design_structural_extraction_nonmutating":
                tier_map_failures.append({"rowId": row.get("rowId"), "problem": "present design tier operation is not pure nonmutating extraction"})
            if row.get("environmentApplicabilityByTier", {}).get("design_structural") != "not_required_for_pure_design_extraction":
                tier_map_failures.append({"rowId": row.get("rowId"), "problem": "present design tier environment is not design-exempt"})
        for tier in ["implementation_executable", "integration_negative", "replay_verification"]:
            if tier in row_tiers and row.get("environmentApplicabilityByTier", {}).get(tier) != "required_exact_environment_ref":
                tier_map_failures.append({"rowId": row.get("rowId"), "tier": tier, "problem": "present non-design tier does not require exact environmentRef"})
    record(result, "schema3-tier-applicability-congruence", not tier_map_failures, {"failures": tier_map_failures[:10]})

    environment_shape_failures = []
    for row in rows:
        has_nondesign = any(tier != "design_structural" for tier in row.get("tiers", []))
        shape = row.get("environmentShapeClass")
        if shape == "not_applicable_design_only" and has_nondesign:
            environment_shape_failures.append({"rowId": row.get("rowId"), "problem": "design-only shape with non-design tier"})
        if shape != "not_applicable_design_only" and not has_nondesign:
            environment_shape_failures.append({"rowId": row.get("rowId"), "problem": "non-design shape on pure design-only row", "shape": shape})
    record(result, "schema3-environment-shape-congruence", not environment_shape_failures, {"failures": environment_shape_failures})

    conditional_keys = {
        "applicationSchemaVersion", "auditEventRef", "correctsProbeRun", "databaseShapeDigest",
        "environmentRef", "extractorRef", "migrationManifestDigest", "reviewArtifactRef",
    }
    conditional_failures = []
    for row in rows:
        requirements = row.get("conditionalEvidenceFieldRequirements", {})
        if set(requirements.keys()) != conditional_keys:
            conditional_failures.append({"rowId": row.get("rowId"), "problem": "conditional field member shape inexact", "missing": sorted(conditional_keys - set(requirements)), "extra": sorted(set(requirements) - conditional_keys)})
            continue
        for field, spec in requirements.items():
            if set(spec.keys()) != {"conditionClass", "nullabilityClass"}:
                conditional_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "conditional spec member shape inexact", "keys": sorted(spec.keys())})
            if spec.get("nullabilityClass") not in controlled.get("evidenceFieldNullabilityClass", []):
                conditional_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "nullability class uncontrolled", "value": spec.get("nullabilityClass")})
            if spec.get("conditionClass") not in controlled.get("evidenceFieldConditionClass", []):
                conditional_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "condition class uncontrolled", "value": spec.get("conditionClass")})
        if requirements.get("environmentRef", {}).get("conditionClass") != "required_when_environment_applicability_is_required_exact_environment_ref":
            conditional_failures.append({"rowId": row.get("rowId"), "problem": "environmentRef condition class inexact"})
        if requirements.get("auditEventRef", {}).get("conditionClass") != "required_when_audit_applicability_is_not_not_required":
            conditional_failures.append({"rowId": row.get("rowId"), "problem": "auditEventRef condition class inexact"})
        if requirements.get("correctsProbeRun", {}).get("nullabilityClass") != "nullable":
            conditional_failures.append({"rowId": row.get("rowId"), "problem": "correctsProbeRun is not nullable correction lineage"})
    record(result, "schema3-conditional-evidence-field-exactness", not conditional_failures, {"failures": conditional_failures[:10]})

    profile_for_bindings = parsed_json.get("docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json", {})
    inventory_for_bindings = profile_for_bindings.get("requirementInventory", []) if isinstance(profile_for_bindings, dict) else []
    inventory_by_id = {}
    inventory_id_duplicates = []
    for entry in inventory_for_bindings:
        req_id = entry.get("requirementId")
        if req_id in inventory_by_id:
            inventory_id_duplicates.append(req_id)
        inventory_by_id[req_id] = entry
    apc_inventory_by_probe = defaultdict(list)
    for entry in inventory_for_bindings:
        if entry.get("artifactKey") != "acceptance_probe_contract":
            continue
        anchor = entry.get("normativeLocator", {}).get("sectionAnchor", "")
        anchor_match = re.search(r"`([A-Z0-9-]+)`", anchor)
        if anchor_match:
            apc_inventory_by_probe[anchor_match.group(1)].append(entry)

    binding_failures = []
    binding_measurements = {"totalBindings": 0, "probesWithInventorySections": len(apc_inventory_by_probe), "inventoryIdDuplicates": inventory_id_duplicates}
    probe_binding_signatures = {}
    for row in rows:
        bindings = row.get("requirementCoverageBindings", [])
        binding_measurements["totalBindings"] += len(bindings)
        if row.get("requirementBindingPopulationClass") != "probe_heading_and_all_section_requirements":
            binding_failures.append({"rowId": row.get("rowId"), "problem": "requirement population class inexact", "actual": row.get("requirementBindingPopulationClass")})
        canonical_serializations = [canon(binding) for binding in bindings]
        if canonical_serializations != sorted(canonical_serializations, key=lambda value: value.encode("utf-8")) or len(canonical_serializations) != len(set(canonical_serializations)):
            binding_failures.append({"rowId": row.get("rowId"), "problem": "requirement bindings are not duplicate-free canonical object-array ordering"})
        actual_ids = set()
        for binding in bindings:
            if set(binding.keys()) != {"designTierOmissionAuthority", "requirementClass", "requirementId", "tierNecessity"}:
                binding_failures.append({"rowId": row.get("rowId"), "problem": "binding member shape inexact", "keys": sorted(binding.keys())})
                continue
            req_id = binding.get("requirementId")
            actual_ids.add(req_id)
            inventory_entry = inventory_by_id.get(req_id)
            if inventory_entry is None:
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": req_id, "problem": "binding requirement ID unresolved in extraction inventory"})
            elif binding.get("requirementClass") != inventory_entry.get("requirementClass"):
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": req_id, "problem": "binding requirement class differs from inventory", "bindingClass": binding.get("requirementClass"), "inventoryClass": inventory_entry.get("requirementClass")})
            necessity = binding.get("tierNecessity", {})
            if sorted(necessity.keys()) != tier_keys:
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": req_id, "problem": "tier necessity keys inexact", "keys": sorted(necessity.keys())})
            for tier, value in necessity.items():
                if value not in controlled.get("requirementTierNecessity", []):
                    binding_failures.append({"rowId": row.get("rowId"), "requirementId": req_id, "tier": tier, "problem": "tier necessity value uncontrolled", "value": value})
            if necessity.get("design_structural") != "required":
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": req_id, "problem": "design_structural necessity is not required"})
            if binding.get("designTierOmissionAuthority") is not None:
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": req_id, "problem": "designTierOmissionAuthority is non-null in this no-omission candidate"})
            signature_key = (row.get("probeId"), req_id)
            signature = canon(necessity)
            if signature_key in probe_binding_signatures and probe_binding_signatures[signature_key] != signature:
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": req_id, "problem": "equivalent binding tier necessity differs across rows of same probe"})
            probe_binding_signatures[signature_key] = signature
        expected_ids = {row.get("probeId")}
        expected_ids.update(entry.get("requirementId") for entry in apc_inventory_by_probe.get(row.get("probeId"), []))
        expected_ids.discard(None)
        if actual_ids != expected_ids:
            binding_failures.append({"rowId": row.get("rowId"), "problem": "binding population differs from probe heading plus all section inventory entries", "missing": sorted(expected_ids - actual_ids), "extra": sorted(actual_ids - expected_ids)})
    probe_tier_union = defaultdict(set)
    for row in rows:
        probe_tier_union[row.get("probeId")].update(row.get("tiers", []))
    for row in rows:
        union = probe_tier_union.get(row.get("probeId"), set())
        for binding in row.get("requirementCoverageBindings", []):
            necessity = binding.get("tierNecessity", {})
            for tier in ["implementation_executable", "integration_negative", "replay_verification"]:
                expected = "required" if tier in union else "not_required"
                if necessity.get(tier) != expected:
                    binding_failures.append({"rowId": row.get("rowId"), "requirementId": binding.get("requirementId"), "tier": tier, "problem": "tier necessity differs from probe-level row-tier union", "expected": expected, "actual": necessity.get(tier)})
    record(result, "schema3-requirement-coverage-binding-exactness", not binding_failures and not inventory_id_duplicates, {"failures": binding_failures[:10], "measurements": binding_measurements})

    schema3_terms = [
        "`HS-PROBE-COVERAGE-SCHEMA-3` makes row requirement coverage and evidence conditioning member-exact",
        "`tierNecessity` is probe-level exact coverage necessity, not merely the tier list of one row",
        "Evidence envelope `probeTier` selects exactly one row-tier applicability triple",
        "`mandatoryEvidenceFields` contains only unconditional non-null envelope members",
        "`environmentShapeClass` controls nested environment nullability",
        "canonical_persistence_backed` requires non-null `applicationSchemaVersion`, `migrationManifestDigest`, and `databaseShapeDigest` whenever `environmentRef` is required",
    ]
    missing_schema3_terms = [term for term in schema3_terms if term not in apc]
    record(result, "schema3-row-semantics-explicit", not missing_schema3_terms, {"missingTerms": missing_schema3_terms})

    digest_mismatches = []
    for row in rows:
        inferred_input = {key: value for key, value in row.items() if key != "fixtureCaseSpecDigest"}
        recomputed = digest_obj(inferred_input)
        if recomputed != row.get("fixtureCaseSpecDigest"):
            digest_mismatches.append({"rowId": row.get("rowId"), "recomputed": recomputed, "declared": row.get("fixtureCaseSpecDigest")})
    record(result, "fixture-case-spec-digest-recompute-under-declared-row-rule", not digest_mismatches, {
        "matchedRows": len(rows) - len(digest_mismatches), "rowCount": len(rows), "mismatches": digest_mismatches[:5],
        "declaredRule": "canonical JSON SHA-256 over the complete row object excluding only fixtureCaseSpecDigest",
    })
    explicit_digest_terms = [
        "logical fixture-case specification is the complete matrix row object with only the `fixtureCaseSpecDigest` member omitted",
        "`fixtureCaseSpecDigest` is lowercase SHA-256 over the `HS-CANON-JSON-1` serialization of that row-minus-digest object",
        "This digest identifies the logical case specification, not generated implementation input bytes",
    ]
    missing_digest_terms = [term for term in explicit_digest_terms if term not in apc]
    record(result, "fixture-case-spec-digest-rule-explicit", not missing_digest_terms, {"missingTerms": missing_digest_terms})
    input_digest_terms = [
        "The controlling selector is the evidence envelope's `probeTier`, never the static union of tiers carried by the matrix row",
        "When the evidence envelope's `probeTier` is `design_structural`",
        "When the evidence envelope's `probeTier` is `implementation_executable`, `integration_negative`, or `replay_verification`",
        "logical-specification equality does not satisfy the non-design-tier rule",
        "Missing, mismatched, cross-tier-reused, or producer-supplied-but-not-recomputed fixture input digests fail closed",
    ]
    missing_input_terms = [term for term in input_digest_terms if term not in apc]
    record(result, "fixture-input-digest-probetier-selector-explicit", not missing_input_terms, {"missingTerms": missing_input_terms})
    row_version_failures = []
    for row in rows:
        if row.get("probeVersion") != "HS-PROBE-CONTRACT-2026-12-18.v1.3" or row.get("fixtureCaseVersion") != "HS-FIXTURE-CASE-2026-12-18.v11":
            row_version_failures.append({"rowId": row.get("rowId"), "probeVersion": row.get("probeVersion"), "fixtureCaseVersion": row.get("fixtureCaseVersion")})
    record(result, "row-version-consistency-v12", not row_version_failures, {"failures": row_version_failures})
    prose_version_entries = []
    for key, entry in matrix.get("artifactRefCatalog", {}).items():
        version = entry.get("artifactVersion", "")
        if "candidate" in version or "context" in version or not version:
            prose_version_entries.append({"key": key, "artifactVersion": version})
    record(result, "artifact-catalog-exact-versions-no-status-prose", not prose_version_entries, {"failures": prose_version_entries})

    overlapping_fixture_tier_rows = [
        row.get("rowId") for row in rows
        if "design_structural" in row.get("tiers", []) and any(tier in {"implementation_executable", "integration_negative", "replay_verification"} for tier in row.get("tiers", []))
    ]

    def utf8_sorted(values):
        return sorted(values, key=lambda value: value.encode("utf-8"))

    def utf8_key(value):
        return value.encode("utf-8")

    canonical_order_failures = []
    array_order_measurements = {}
    for field in ["tiers", "requiredArtifactRefKeys", "requiredPolicyKeys", "mandatoryEvidenceFields"]:
        values = [row.get(field, []) for row in rows]
        array_order_measurements[field] = {
            "uniqueOrderings": len({tuple(value) for value in values}),
            "utf8LexicographicallySortedRows": sum(1 for value in values if value == utf8_sorted(value)),
            "duplicateRows": sum(1 for value in values if len(value) != len(set(value))),
            "rowCount": len(values),
        }
        for row in rows:
            value = row.get(field, [])
            duplicates = sorted(item for item, count in Counter(value).items() if count > 1)
            if value != utf8_sorted(value) or duplicates:
                canonical_order_failures.append({"rowId": row.get("rowId"), "field": field, "value": value, "expected": utf8_sorted(value), "duplicates": duplicates})

    controlled_order_failures = []
    controlled_measurements = {}
    for field, value in matrix.get("schemaControlledValues", {}).items():
        duplicates = sorted(item for item, count in Counter(value).items() if count > 1)
        controlled_measurements[field] = {"sorted": value == utf8_sorted(value), "duplicates": len(duplicates), "count": len(value)}
        if value != utf8_sorted(value) or duplicates:
            controlled_order_failures.append({"field": field, "value": value, "expected": utf8_sorted(value), "duplicates": duplicates})
    record(result, "schema-controlled-values-canonical-sets", not controlled_order_failures, {"failures": controlled_order_failures, "measurements": controlled_measurements})

    row_order_pairs = [(row.get("probeId", ""), row.get("caseId", "")) for row in rows]
    expected_row_order = sorted(row_order_pairs, key=lambda pair: (utf8_key(pair[0]), utf8_key(pair[1])))
    row_ordering_failures = []
    if row_order_pairs != expected_row_order:
        first_difference = next((index for index, pair in enumerate(row_order_pairs) if index >= len(expected_row_order) or pair != expected_row_order[index]), None)
        row_ordering_failures.append({"problem": "top-level rows are not canonical UTF-8 byte-wise ordered by (probeId, caseId)", "firstDifferenceIndex": first_difference, "actual": row_order_pairs[first_difference] if first_difference is not None else None, "expected": expected_row_order[first_difference] if first_difference is not None else None})
    row_id_shape_failures = []
    for row in rows:
        expected_row_id = str(row.get("probeId")) + "/" + str(row.get("caseId"))
        if row.get("rowId") != expected_row_id:
            row_id_shape_failures.append({"rowId": row.get("rowId"), "expected": expected_row_id})
    record(result, "matrix-row-array-canonical-sets", not canonical_order_failures, {"failures": canonical_order_failures[:10], "measurements": array_order_measurements})
    record(result, "matrix-top-level-row-order-canonical", not row_ordering_failures, {"failures": row_ordering_failures})
    record(result, "rowid-probe-case-shape", not row_id_shape_failures, {"failures": row_id_shape_failures})

    canonicality_terms = [
        "Matrix array ordering and uniqueness are normative in `HS-PROBE-COVERAGE-SCHEMA-3`",
        "duplicate-free logical set serialized in canonical UTF-8 byte-wise lexicographic order",
        "duplicate entries have no semantic meaning and make the matrix invalid",
        "Top-level `rows` is a duplicate-free logical set of row objects serialized in canonical UTF-8 byte-wise lexicographic order by `(probeId, caseId)`",
    ]
    missing_canonicality_terms = [term for term in canonicality_terms if term not in apc]
    record(result, "array-canonicality-rule-explicit", not missing_canonicality_terms, {"missingTerms": missing_canonicality_terms})

    def interface_member_map(text, name):
        match = re.search(r"^interface\s+" + re.escape(name) + r"(?:\s+extends\s+[^\{]+)?\s*\{", text, flags=re.MULTILINE)
        if match is None:
            return None
        start = match.end()
        depth = 1
        index = start
        while index < len(text) and depth:
            if text[index] == "{":
                depth += 1
            elif text[index] == "}":
                depth -= 1
            index += 1
        if depth:
            return None
        body = text[start:index - 1]
        members = {}
        depth = 1
        for line in body.splitlines():
            stripped = line.strip()
            before = depth
            depth += line.count("{") - line.count("}")
            if before == 1 and stripped:
                member_match = re.match(r"([A-Za-z][A-Za-z0-9]*)\??\s*:\s*(.*?);?$", stripped)
                if member_match:
                    members[member_match.group(1)] = member_match.group(2).rstrip(";")
        return members

    def term_in_json(value, term):
        if isinstance(value, dict):
            return any(term_in_json(item, term) for item in value.values())
        if isinstance(value, list):
            return any(term_in_json(item, term) for item in value)
        return isinstance(value, str) and term.lower() in value.lower()

    evidence_array_terms = [
        "Unless a future schema version explicitly declares an array to be a semantic ordered tuple or multiset",
        "`ExactProbeArtifactRef.sourceRefs`",
        "`HybridProbeRunEvidence.pinnedDesignRefs`",
        "`HybridProbeRunEvidence.fixtures`",
        "`HybridProbeRunEvidence.failureReasonCodes`",
        "`DesignStructuralExtraction.crossReferences`",
        "Scalar arrays are sorted by UTF-8 byte-wise lexicographic order",
        "Object arrays are sorted by UTF-8 byte-wise lexicographic order of each element's complete `HS-CANON-JSON-1` serialization",
        "Exact duplicate entries are schema-invalid and carry no multiplicity meaning",
        "An unsorted or duplicate-bearing array is schema-invalid",
    ]
    missing_evidence_array_terms = [term for term in evidence_array_terms if term not in apc]
    record(result, "evidence-array-canonicality-explicit", not missing_evidence_array_terms, {"missingTerms": missing_evidence_array_terms})

    supersession_terms = [
        "supersedesArtifactRef: ProbeArtifactIdentityRef | null;",
        "typing `supersedesArtifactRef` as non-recursive `ProbeArtifactIdentityRef`, not `ExactProbeArtifactRef`",
        "Supersession chains must be finite, acyclic, tenant-consistent, and forward-only",
    ]
    missing_supersession_terms = [term for term in supersession_terms if term not in apc]
    recursive_supersession_present = "supersedesArtifactRef: ExactProbeArtifactRef | null;" in apc
    record(result, "artifact-supersession-nonrecursive-bound-exact", not missing_supersession_terms and not recursive_supersession_present, {
        "missingTerms": missing_supersession_terms,
        "recursiveSupersessionTypePresent": recursive_supersession_present,
    })

    extraction_input_members = interface_member_map(apc, "DesignStructuralExtractionInput")
    extraction_output_members = interface_member_map(apc, "DesignStructuralExtraction")
    cross_reference_members = interface_member_map(apc, "DesignStructuralCrossReference")
    contradiction_input_members = interface_member_map(apc, "DesignStructuralContradictionCheckInput")
    expected_extraction_input = {
        "extractionGrammar": "'HS-DESIGN-EXTRACT-1'",
        "extractionProfileVersion": "'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v7'",
        "extractionProfileIdentity": "ProbeArtifactIdentityRef",
        "contradictionRulesIdentity": "ProbeArtifactIdentityRef",
        "artifactIdentity": "ProbeArtifactIdentityRef",
        "requirementId": "string",
        "requirementClass": "DesignStructuralRequirementClass",
        "normativeLocator": "{",
        "byteBasis": "'canonical_lf_bytes' | 'canonical_json_bytes'",
        "byteStartInclusive": "number",
        "byteEndExclusive": "number",
        "extractedBytesSha256": "string",
        "crossReferences": "DesignStructuralCrossReference[]",
        "contradictionCheckDigest": "string",
    }
    expected_output_members = {
        "extractionGrammar", "extractionProfileVersion", "extractionProfileRef", "contradictionRulesRef", "artifactRef", "requirementId", "requirementClass",
        "normativeLocator", "byteBasis", "byteStartInclusive", "byteEndExclusive", "extractedBytesSha256",
        "crossReferences", "contradictionCheckDigest", "extractedObjectDigest", "machineCheckResult", "extractorRef",
    }
    expected_cross_reference = {
        "referencedRequirementId": "string",
        "referencedArtifactIdentity": "ProbeArtifactIdentityRef",
        "requirementAnchor": "string",
        "extractedBytesSha256": "string",
        "crossReferenceDigest": "string",
    }
    expected_contradiction_input = {
        "contradictionRulesVersion": "'HS-DESIGN-CONTRADICTION-RULES-2026-12-18.v3'",
        "contradictionRulesIdentity": "ProbeArtifactIdentityRef",
        "requirementId": "string",
        "artifactIdentity": "ProbeArtifactIdentityRef",
        "comparedRequirementExtractionDigests": "string[]",
        "detectedContradictionClasses": "string[]",
    }
    interface_failures = []
    if extraction_input_members != expected_extraction_input:
        interface_failures.append({"interface": "DesignStructuralExtractionInput", "actual": extraction_input_members, "expected": expected_extraction_input})
    if extraction_output_members is None or set(extraction_output_members) != expected_output_members:
        interface_failures.append({"interface": "DesignStructuralExtraction", "actualMembers": sorted(extraction_output_members or {}), "expectedMembers": sorted(expected_output_members)})
    if cross_reference_members != expected_cross_reference:
        interface_failures.append({"interface": "DesignStructuralCrossReference", "actual": cross_reference_members, "expected": expected_cross_reference})
    if contradiction_input_members != expected_contradiction_input:
        interface_failures.append({"interface": "DesignStructuralContradictionCheckInput", "actual": contradiction_input_members, "expected": expected_contradiction_input})
    nested_locator_text = "sectionAnchor: string;\n    requirementOrdinal: string;\n    tableRowKey: string | null;"
    if apc.count(nested_locator_text) != 2:
        interface_failures.append({"interface": "normativeLocator", "problem": "exact nested member shape does not appear in both extraction output and input", "occurrences": apc.count(nested_locator_text)})
    record(result, "extraction-interface-member-schema-exact", not interface_failures, {"failures": interface_failures})

    extraction_exactness_terms = [
        "`DesignStructuralExtractionInput` is the complete digest input object",
        "no member is optional except the explicitly nullable `tableRowKey`",
        "The input intentionally contains no `extractedObjectDigest` member",
        "`extractedObjectDigest` in the output object is lowercase SHA-256 over the complete `HS-CANON-JSON-1` serialization of `DesignStructuralExtractionInput`",
        "the digest field itself is omitted from that input object",
        "`comparedRequirementExtractionDigests` and `detectedContradictionClasses` are duplicate-free scalar logical sets sorted by UTF-8 byte-wise lexicographic order",
        "The current extraction object's own digest is prohibited from `comparedRequirementExtractionDigests`",
        "wrong byte basis, wrong byte boundary, missing member, additional member, wrong member type, wrong cross-reference ordering, duplicate cross-reference, self-referential contradiction input, or wrong contradiction-input digest fails closed",
    ]
    missing_extraction_terms = [term for term in extraction_exactness_terms if term not in apc]
    record(result, "extraction-digest-construction-explicit", not missing_extraction_terms, {"missingTerms": missing_extraction_terms})

    required_negative_rows = {
        ("G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR", "PROBE-EVIDENCE-NEG-ARRAY-PERMUTATION"),
        ("G1-PROBE-EVIDENCE-IDENTITY-GRAMMAR", "PROBE-EVIDENCE-NEG-ARRAY-DUPLICATE"),
        ("G1-DESIGN-STRUCTURAL-PROBE-METHOD", "DESIGN-METHOD-NEG-EXTRACTION-SCHEMA"),
        ("G1-DESIGN-STRUCTURAL-PROBE-METHOD", "DESIGN-METHOD-NEG-EXTRACTION-DIGEST"),
        ("G1-DESIGN-EXTRACTION-DIGEST-PROFILE", "EXTRACT-PROFILE-NEG-WRONG-DIGEST"),
        ("G1-DESIGN-EXTRACTION-DIGEST-PROFILE", "EXTRACT-PROFILE-NEG-MISSING-INVENTORY"),
        ("G1-DESIGN-EXTRACTION-DIGEST-PROFILE", "EXTRACT-PROFILE-NEG-ANCHOR-ORDINAL"),
        ("G1-DESIGN-EXTRACTION-DIGEST-PROFILE", "EXTRACT-PROFILE-NEG-REFERENCE-CLOSURE"),
        ("G1-DESIGN-EXTRACTION-DIGEST-PROFILE", "EXTRACT-PROFILE-NEG-COMPARED-POPULATION"),
        ("G1-DESIGN-EXTRACTION-DIGEST-PROFILE", "CONTRADICTION-NEG-UNREGISTERED-CLASS"),
        ("G1-DESIGN-EXTRACTION-DIGEST-PROFILE", "CONTRADICTION-NEG-RULESET-DIGEST"),
        ("G1-DESIGN-EXTRACTION-PROFILE-ARTIFACT-EXACTNESS", "EXTRACT-PROFILE-ARTIFACT-NEG-1"),
        ("G1-CONTRADICTION-RULES-ARTIFACT-VOCABULARY", "CONTRADICTION-RULES-NEG-1"),
        ("G1-PROBE-EVIDENCE-ARRAY-CANONICALITY", "PROBE-ARRAY-CANON-NEG-UNORDERED-DUPLICATE"),
        ("G1-PROBE-ARTIFACT-SUPERSESSION-BOUND", "PROBE-SUPERSESSION-NEG-RECURSIVE-CYCLE"),
        ("G1-PROBE-REQUIREMENT-COVERAGE-BINDING", "PROBE-REQ-BINDING-NEG-UNRESOLVED-ID"),
        ("G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE", "PROBE-NULLABILITY-NEG-BLANKET-MANDATORY"),
        ("G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE", "OBJ-SUCC-NEG-LEGACY-SUBSTITUTION"),
        ("G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE", "VOCAB-USE-NEG-PARALLEL-UNION"),
        ("G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE", "REL-DERIVE-NEG-BARE-POLICY"),
        ("G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS", "POLICY-BOUNDARY-NEG-SHADOW-FAMILY"),
        ("HS-EXACT-UNITS", "EXACT-UNITS-NEG-2"),
        ("G1-SRC-EXACT-UNITS", "SRC-UNITS-NEG-2"),
    }
    negative_row_failures = []
    rows_by_pair = {(row.get("probeId"), row.get("caseId")): row for row in rows}
    for pair in sorted(required_negative_rows):
        row = rows_by_pair.get(pair)
        if row is None:
            negative_row_failures.append({"probeCase": list(pair), "problem": "required v1.3 negative row absent"})
        elif row.get("controlClass") != "negative" or row.get("expectedOutcomeClass") != "rejected":
            negative_row_failures.append({"probeCase": list(pair), "problem": "required v1.3 negative row has wrong control/outcome", "controlClass": row.get("controlClass"), "expectedOutcomeClass": row.get("expectedOutcomeClass")})
    record(result, "v13-negative-matrix-rows-present", not negative_row_failures, {"failures": negative_row_failures})

    probe_evidence_policy = matrix.get("policyCatalog", {}).get("probe_evidence_schema", {})
    record(result, "matrix-probe-evidence-schema-v3-reference", probe_evidence_policy.get("policyId") == "HS-PROBE-EVIDENCE-3" and "schemaVersion: 'HS-PROBE-EVIDENCE-3';" in apc, {
        "matrixPolicyId": probe_evidence_policy.get("policyId"),
        "contractLiteralPresent": "schemaVersion: 'HS-PROBE-EVIDENCE-3';" in apc,
    })

    contradiction_version = "HS-DESIGN-CONTRADICTION-RULES-2026-12-18.v3"
    extraction_profile_version = "HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v7"
    extraction_pin_failures = []
    if matrix.get("policyCatalog", {}).get("design_extraction_profile", {}).get("policyId") != extraction_profile_version:
        extraction_pin_failures.append({"surface": "matrix policyCatalog.design_extraction_profile.policyId", "actual": matrix.get("policyCatalog", {}).get("design_extraction_profile", {}).get("policyId"), "expected": extraction_profile_version})
    if matrix.get("artifactRefCatalog", {}).get("design_extraction_profile", {}).get("artifactVersion") != extraction_profile_version:
        extraction_pin_failures.append({"surface": "matrix artifactRefCatalog.design_extraction_profile.artifactVersion", "actual": matrix.get("artifactRefCatalog", {}).get("design_extraction_profile", {}).get("artifactVersion"), "expected": extraction_profile_version})
    stale_v5 = "HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v5"
    stale_lines = []
    for line_number, line in enumerate(apc.splitlines(), 1):
        if stale_v5 in line:
            stale_lines.append({"line": line_number, "text": line[:220]})
    operational_stale_lines = [x for x in stale_lines if "supersedes" not in x["text"].lower() or "extractionProfileVersion" in x["text"] or "exact machine-readable extraction-profile artifact" in x["text"] or "validate extraction-profile version" in x["text"] or "validate profile version" in x["text"]]
    if operational_stale_lines:
        extraction_pin_failures.append({"surface": "acceptance contract operational extraction-profile pins", "problem": "stale v5 operational references remain", "lines": operational_stale_lines})
    record(result, "extraction-profile-version-pin-congruence", not extraction_pin_failures, {"failures": extraction_pin_failures})
    rules_path = "docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json"
    profile_path = "docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json"
    vocabulary = parsed_json.get("docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json", {})
    governance = parsed_json.get("docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json", {})
    rules = parsed_json.get(rules_path)
    profile = parsed_json.get(profile_path)

    # APC-V07-2 closure: contradiction ruleset machine exactness
    contradiction_closure_failures = []
    if rules is None:
        contradiction_closure_failures.append({"problem": "contradiction rules artifact missing or unparseable"})
    else:
        if rules.get("rulesVersion") != contradiction_version:
            contradiction_closure_failures.append({"problem": "rulesVersion mismatch", "actual": rules.get("rulesVersion")})
        if rules.get("schemaVersion") != "HS-DESIGN-CONTRADICTION-RULES-SCHEMA-2":
            contradiction_closure_failures.append({"problem": "rules schemaVersion mismatch", "actual": rules.get("schemaVersion")})
        if rules.get("canonicalSerialization") != "HS-CANON-JSON-1" or rules.get("digestAlgorithm") != "sha256":
            contradiction_closure_failures.append({"problem": "rules canonicalization/digest declarations mismatch"})
        rule_list = rules.get("rules", [])
        vocab_classes = rules.get("classVocabulary", {}).get("classes", [])
        rule_classes = sorted(rule.get("classId") for rule in rule_list)
        if sorted(vocab_classes) != rule_classes:
            contradiction_closure_failures.append({"problem": "class vocabulary does not exactly match rule classId set", "vocabOnly": sorted(set(vocab_classes) - set(rule_classes)), "rulesOnly": sorted(set(rule_classes) - set(vocab_classes))})
        if len(rule_classes) != len(set(rule_classes)) or len(rule_classes) != 12:
            contradiction_closure_failures.append({"problem": "rule class count/uniqueness mismatch", "count": len(rule_classes), "unique": len(set(rule_classes))})
        kind_defs = set(rules.get("predicateKindDefinitions", {}))
        used_kinds = sorted({rule.get("predicate", {}).get("kind") for rule in rule_list})
        if any(kind not in kind_defs for kind in used_kinds):
            contradiction_closure_failures.append({"problem": "rule predicate kind missing from predicateKindDefinitions", "missing": sorted(kind for kind in used_kinds if kind not in kind_defs)})
        for rule in rule_list:
            mapping = rule.get("outcomeMapping", {})
            if sorted(mapping.keys()) != ["ifClassFires", "ifNoClassFires", "ifRuleCannotEvaluateExactly"]:
                contradiction_closure_failures.append({"problem": "rule outcome mapping shape mismatch", "classId": rule.get("classId"), "keys": sorted(mapping.keys())})
            severity = rule.get("severity")
            if not isinstance(severity, str) or not re.fullmatch(r"[a-z][a-z0-9_]*", severity):
                contradiction_closure_failures.append({"problem": "rule severity is not a machine-exact lowercase token", "classId": rule.get("classId"), "severity": severity})
            mapping_values = set(mapping.values())
            if not mapping_values <= {"fail", "inconclusive", "continue_other_rules"}:
                contradiction_closure_failures.append({"problem": "outcome mapping uses tokens outside the artifact outcome vocabulary", "classId": rule.get("classId"), "tokens": sorted(mapping_values)})
            if not rule.get("description") or not rule.get("predicate"):
                contradiction_closure_failures.append({"problem": "rule missing description or predicate", "classId": rule.get("classId")})
        if rules.get("classVocabulary", {}).get("ownership") != "ruleset_local_controlled_vocabulary":
            contradiction_closure_failures.append({"problem": "class vocabulary ownership is not exact ruleset-local declaration", "actual": rules.get("classVocabulary", {}).get("ownership")})
        boundary_text = rules.get("classVocabulary", {}).get("packagingBoundary", "")
        if "does not amend the central controlled-vocabulary registry" not in boundary_text:
            contradiction_closure_failures.append({"problem": "packaging boundary does not explicitly disclaim silent central-registry amendment"})
        evaluation = rules.get("evaluationModel", {})
        if sorted(evaluation.keys()) != ["inputObjects", "ordering", "outputPopulation", "schemaBoundary"]:
            contradiction_closure_failures.append({"problem": "evaluation model keys inexact", "keys": sorted(evaluation.keys())})
    contradiction_catalog_keys = sorted(key for key in set(matrix.get("policyCatalog", {})) | set(matrix.get("artifactRefCatalog", {})) if "contradiction" in key.lower())
    if "design_contradiction_rules" not in matrix.get("artifactRefCatalog", {}) or "design_contradiction_rules" not in matrix.get("policyCatalog", {}):
        contradiction_closure_failures.append({"problem": "design_contradiction_rules missing from matrix artifact or policy catalog"})
    cr_policy = matrix.get("policyCatalog", {}).get("design_contradiction_rules", {})
    if cr_policy.get("policyId") != contradiction_version or cr_policy.get("containingArtifactRefKey") != "design_contradiction_rules":
        contradiction_closure_failures.append({"problem": "contradiction policy catalog entry inexact", "entry": cr_policy})
    inline_contradiction_class_tokens = sorted(set(re.findall(r"`(contradiction_[a-z0-9_]+)`", apc)))
    record(result, "contradiction-ruleset-machine-exact-closure", not contradiction_closure_failures, {
        "failures": contradiction_closure_failures,
        "contradictionCatalogKeys": contradiction_catalog_keys,
        "inlineContradictionClassTokens": inline_contradiction_class_tokens,
        "ruleCount": len(rules.get("rules", [])) if rules else 0,
    })

    if rules is not None:
        observed_severities = sorted({rule.get("severity") for rule in rules.get("rules", [])})
        observed_outcomes = sorted({token for rule in rules.get("rules", []) for token in rule.get("outcomeMapping", {}).values()})
        token_vocabularies = rules.get("controlledTokenVocabularies", {})
        severity_vocab = token_vocabularies.get("contradictionSeverityTokens", {})
        outcome_vocab = token_vocabularies.get("contradictionOutcomeTokens", {})
        token_vocab_failures = []
        if severity_vocab.get("ownership") != "ruleset_local_controlled_vocabulary":
            token_vocab_failures.append({"problem": "severity vocabulary ownership inexact", "actual": severity_vocab.get("ownership")})
        if outcome_vocab.get("ownership") != "ruleset_local_controlled_vocabulary":
            token_vocab_failures.append({"problem": "outcome vocabulary ownership inexact", "actual": outcome_vocab.get("ownership")})
        if sorted(severity_vocab.get("tokens", [])) != observed_severities:
            token_vocab_failures.append({"problem": "severity declared tokens do not exactly match observed usage", "declared": sorted(severity_vocab.get("tokens", [])), "observed": observed_severities})
        if sorted(outcome_vocab.get("tokens", [])) != observed_outcomes:
            token_vocab_failures.append({"problem": "outcome declared tokens do not exactly match observed usage", "declared": sorted(outcome_vocab.get("tokens", [])), "observed": observed_outcomes})
        record(result, "contradiction-severity-outcome-controlled-token-vocabularies", not token_vocab_failures, {
            "failures": token_vocab_failures,
            "observedSeverityTokens": observed_severities,
            "observedOutcomeTokens": observed_outcomes,
        })

    # APC-V07-1 closure: extraction profile machine exactness
    profile_failures = []
    inventory_measurements = {}
    if profile is None:
        profile_failures.append({"problem": "extraction profile artifact missing or unparseable"})
    else:
        if profile.get("profileVersion") != extraction_profile_version:
            profile_failures.append({"problem": "profileVersion mismatch", "actual": profile.get("profileVersion")})
        if profile.get("schemaVersion") != "HS-DESIGN-EXTRACTION-PROFILE-SCHEMA-2":
            profile_failures.append({"problem": "profile schemaVersion mismatch", "actual": profile.get("schemaVersion")})
        if profile.get("supersedesProfileVersion") != "HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v6":
            profile_failures.append({"problem": "profile supersedes declaration inexact", "actual": profile.get("supersedesProfileVersion")})
        if profile.get("canonicalSerialization") != "HS-CANON-JSON-1":
            profile_failures.append({"problem": "profile canonical serialization declaration mismatch"})
        gen_rules = profile.get("generationRules", {})
        expected_rule_keys = ["anchorOrdinalAssignment", "byteRangeSelection", "comparedExtractionPopulation", "crossReferenceConstruction", "inventoryConstruction", "inventoryCoverageBoundary", "inventorySuccessionRule", "minimalityRule", "referenceSelectionClosure"]
        missing_rule_keys = sorted(key for key in expected_rule_keys if key not in gen_rules)
        if missing_rule_keys:
            profile_failures.append({"problem": "generation rule keys missing", "missing": missing_rule_keys})
        population = gen_rules.get("comparedExtractionPopulation", {})
        if population.get("mode") != "same_section_acyclic_utf8_predecessors":
            profile_failures.append({"problem": "compared-extraction population mode inexact", "actual": population.get("mode")})
        population_rule_text = population.get("rule", "") if isinstance(population, dict) else ""
        for term in ["UTF-8 byte-wise strictly less", "no transitive closure", "never R itself"]:
            if term not in population_rule_text:
                profile_failures.append({"problem": "compared-extraction population rule missing exact term", "term": term})
        construction_text = gen_rules.get("inventoryConstruction", "")
        for term in ["complete authoritative machine-extraction inventory", "must not regenerate"]:
            if term not in construction_text:
                profile_failures.append({"problem": "inventory construction rule missing exact term", "term": term})

        inventory = profile.get("requirementInventory", [])
        coverage = profile.get("artifactCoverage", [])
        coverage_paths = {entry.get("artifactKey"): entry.get("artifactPath") for entry in coverage}
        inventory_measurements["inventoryEntries"] = len(inventory)
        inventory_measurements["coveredArtifacts"] = len(coverage)
        req_ids = [entry.get("requirementId") for entry in inventory]
        duplicate_req_ids = sorted(item for item, count in Counter(req_ids).items() if count > 1)
        if duplicate_req_ids:
            profile_failures.append({"problem": "duplicate inventory requirement IDs", "duplicates": duplicate_req_ids[:10]})
        if len(inventory) != 1808:
            profile_failures.append({"problem": "inventory entry count is not 1808", "actual": len(inventory)})
        inventory_measurements["uniqueRequirementIds"] = len(set(req_ids))

        counts_by_artifact = Counter(entry.get("artifactKey") for entry in inventory)
        coverage_count_failures = []
        for entry in coverage:
            if entry.get("inventoryEntryCount") != counts_by_artifact.get(entry.get("artifactKey"), 0):
                coverage_count_failures.append({"artifactKey": entry.get("artifactKey"), "declared": entry.get("inventoryEntryCount"), "actual": counts_by_artifact.get(entry.get("artifactKey"), 0)})
        if coverage_count_failures:
            profile_failures.append({"problem": "artifact coverage inventory counts do not match partition sizes", "failures": coverage_count_failures})
        uncovered = sorted(set(counts_by_artifact) - set(coverage_paths))
        if uncovered:
            profile_failures.append({"problem": "inventory artifactKeys missing from artifactCoverage", "artifactKeys": uncovered})

        byte_failures = []
        line_failures = []
        artifact_bytes_cache = {}
        artifact_line_offsets = {}
        checked_entries = 0
        for entry in inventory:
            artifact_key = entry.get("artifactKey")
            path = coverage_paths.get(artifact_key)
            if path not in artifact_bytes_cache:
                data = blobs.get(path)
                artifact_bytes_cache[path] = data
                offsets = [0]
                if data is not None:
                    for index, byte in enumerate(data):
                        if byte == 10:
                            offsets.append(index + 1)
                artifact_line_offsets[path] = offsets
            data = artifact_bytes_cache.get(path)
            if data is None:
                byte_failures.append({"requirementId": entry.get("requirementId"), "problem": "artifact bytes unavailable", "artifactKey": artifact_key})
                continue
            start_b = entry.get("byteStartInclusive")
            end_b = entry.get("byteEndExclusive")
            if not isinstance(start_b, int) or not isinstance(end_b, int) or start_b < 0 or end_b > len(data) or start_b >= end_b:
                byte_failures.append({"requirementId": entry.get("requirementId"), "problem": "byte range out of bounds or empty", "start": start_b, "end": end_b, "artifactBytes": len(data)})
                continue
            recomputed = hashlib.sha256(data[start_b:end_b]).hexdigest()
            if recomputed != entry.get("extractedBytesSha256"):
                byte_failures.append({"requirementId": entry.get("requirementId"), "problem": "extracted byte sha256 does not recompute", "declared": entry.get("extractedBytesSha256"), "recomputed": recomputed})
                continue
            offsets = artifact_line_offsets[path]
            line_start = entry.get("sourceLineStartInclusive")
            line_end = entry.get("sourceLineEndExclusive")
            if not isinstance(line_start, int) or not isinstance(line_end, int) or line_start < 1 or line_end <= line_start or line_end - 1 >= len(offsets):
                line_failures.append({"requirementId": entry.get("requirementId"), "problem": "line span out of bounds", "lineStart": line_start, "lineEnd": line_end})
            elif offsets[line_start - 1] != start_b or offsets[line_end - 1] != end_b:
                line_failures.append({"requirementId": entry.get("requirementId"), "problem": "byte range is not exactly the byte span of the declared source lines", "lineStart": line_start, "lineEnd": line_end, "byteStart": start_b, "byteEnd": end_b, "lineStartOffset": offsets[line_start - 1], "lineEndOffset": offsets[line_end - 1] if line_end - 1 < len(offsets) else None})
            checked_entries += 1
        inventory_measurements["byteRangeVerifiedEntries"] = checked_entries
        if byte_failures:
            profile_failures.append({"problem": "inventory byte-range/extracted-hash failures", "failureCount": len(byte_failures), "samples": byte_failures[:5]})
        if line_failures:
            profile_failures.append({"problem": "inventory line-span/byte-span congruence failures", "failureCount": len(line_failures), "samples": line_failures[:5]})

        id_set = set(req_ids)
        reference_failures = []
        for entry in inventory:
            refs = entry.get("directRequirementReferenceIds")
            if not isinstance(refs, list):
                reference_failures.append({"requirementId": entry.get("requirementId"), "problem": "directRequirementReferenceIds is not a list"})
                continue
            unresolved = sorted(ref for ref in refs if ref not in id_set)
            if unresolved:
                reference_failures.append({"requirementId": entry.get("requirementId"), "problem": "unresolved direct references", "unresolved": unresolved})
            if entry.get("requirementId") in refs:
                reference_failures.append({"requirementId": entry.get("requirementId"), "problem": "self-referential direct reference"})
            if refs != sorted(refs, key=lambda value: value.encode("utf-8")) or len(refs) != len(set(refs)):
                reference_failures.append({"requirementId": entry.get("requirementId"), "problem": "references are not a duplicate-free canonical UTF-8 ordered set"})
        if reference_failures:
            profile_failures.append({"problem": "inventory reference closure/ordering failures", "failureCount": len(reference_failures), "samples": reference_failures[:5]})
        inventory_measurements["entriesWithDirectReferences"] = sum(1 for entry in inventory if entry.get("directRequirementReferenceIds"))

        locator_failures = []
        required_entry_keys = ["artifactKey", "byteBasis", "byteEndExclusive", "byteStartInclusive", "directRequirementReferenceIds", "extractedBytesSha256", "inventoryForm", "normativeLocator", "requirementClass", "requirementId", "sourceLineEndExclusive", "sourceLineStartInclusive"]
        for entry in inventory:
            if sorted(entry.keys()) != required_entry_keys:
                locator_failures.append({"requirementId": entry.get("requirementId"), "problem": "inventory entry member shape inexact", "keys": sorted(entry.keys())})
                continue
            locator = entry.get("normativeLocator", {})
            if sorted(locator.keys()) != ["requirementOrdinal", "sectionAnchor", "tableRowKey"]:
                locator_failures.append({"requirementId": entry.get("requirementId"), "problem": "normative locator member shape inexact", "keys": sorted(locator.keys())})
        if locator_failures:
            profile_failures.append({"problem": "inventory entry/locator shape failures", "failureCount": len(locator_failures), "samples": locator_failures[:5]})

        ordinal_id_failures = []
        for entry in inventory:
            ordinal = entry.get("normativeLocator", {}).get("requirementOrdinal", "")
            req_id = entry.get("requirementId", "")
            if ordinal and not req_id.endswith(ordinal):
                ordinal_id_failures.append({"requirementId": req_id, "ordinal": ordinal})
        inventory_measurements["ordinalIdSuffixMismatches"] = len(ordinal_id_failures)

        ordering_pairs = [(entry.get("artifactKey", ""), entry.get("requirementId", "")) for entry in inventory]
        inventory_measurements["inventorySortedUtf8ByArtifactThenId"] = ordering_pairs == sorted(ordering_pairs, key=lambda pair: (pair[0].encode("utf-8"), pair[1].encode("utf-8")))
        inventory_measurements["inventorySortedUtf8ByRequirementId"] = req_ids == sorted(req_ids, key=lambda value: value.encode("utf-8"))

    extraction_profile_catalog_keys = sorted(key for key in set(matrix.get("policyCatalog", {})) | set(matrix.get("artifactRefCatalog", {})) if "extract" in key.lower())
    if "design_extraction_profile" not in matrix.get("artifactRefCatalog", {}) or "design_extraction_profile" not in matrix.get("policyCatalog", {}):
        profile_failures.append({"problem": "design_extraction_profile missing from matrix artifact or policy catalog"})
    ep_policy = matrix.get("policyCatalog", {}).get("design_extraction_profile", {})
    if ep_policy.get("policyId") != extraction_profile_version or ep_policy.get("containingArtifactRefKey") != "design_extraction_profile":
        profile_failures.append({"problem": "extraction profile policy catalog entry inexact", "entry": ep_policy})
    record(result, "extraction-profile-machine-exact-closure", not profile_failures, {
        "failures": profile_failures,
        "measurements": inventory_measurements,
        "catalogKeysContainingExtract": extraction_profile_catalog_keys,
    })

    rows_missing_new_pins = sorted(row.get("rowId") for row in rows if "design_extraction_profile" not in row.get("requiredArtifactRefKeys", []) or "design_contradiction_rules" not in row.get("requiredArtifactRefKeys", []))
    record(result, "all-rows-pin-extraction-and-contradiction-artifacts", not rows_missing_new_pins, {"rowsMissingPins": rows_missing_new_pins[:10], "count": len(rows_missing_new_pins)})

    artifact_class_values = matrix.get("schemaControlledValues", {}).get("artifactClass", [])
    record(result, "new-artifact-classes-in-controlled-vocabulary", "extraction_profile" in artifact_class_values and "contradiction_ruleset" in artifact_class_values, {
        "extractionProfilePresent": "extraction_profile" in artifact_class_values,
        "contradictionRulesetPresent": "contradiction_ruleset" in artifact_class_values,
    })

    requirement_binding_fields_present = sum(1 for row in rows if row.get("requirementCoverageBindings"))

    design_only_rows = [row for row in rows if row.get("tiers") == ["design_structural"]]
    compliance_probe_ids = [
        "G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE",
        "G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE",
        "G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE",
        "G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS",
    ]
    missing_compliance_probe_ids = sorted(probe_id for probe_id in compliance_probe_ids if probe_id not in matrix_ids)
    result["warnings"].append({
        "name": "semantic-prose-coverage-explicitly-bootstrap-limited",
        "details": {
            "note": "software-factory scopes v1.3 as the coordinated DS4 upstream-design, money-representation, and matrix-population corrective successor; semantic prose coverage remains expressly bootstrap structural extraction coverage, not complete semantic traceability",
            "missingCoordinatedProbeIds": missing_compliance_probe_ids,
            "rowsWithRequirementBindingFields": requirement_binding_fields_present,
            "rows": len(rows),
            "designOnlyRows": len(design_only_rows),
            "rowsRequiringEnvironmentFieldPresence": sum(1 for row in rows if "environmentRef" in row.get("mandatoryEvidenceFields", [])),
            "rowsRequiringAuditEventFieldPresence": sum(1 for row in rows if "auditEventRef" in row.get("mandatoryEvidenceFields", [])),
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
        "overlappingFixtureTierRows": len(overlapping_fixture_tier_rows),
        "designOnlyRows": len(design_only_rows),
        "rowsWithRequirementBindingFields": requirement_binding_fields_present,
        "missingCoordinatedProbeIds": len(missing_compliance_probe_ids),
        "contradictionVersionOccurrencesInAcceptanceContract": apc.count(contradiction_version),
        "extractionProfileOccurrencesInAcceptanceContract": apc.count(extraction_profile_version),
    }
    result["verdict"] = "fail" if result["failedChecks"] else "pass-with-warnings" if result["warnings"] else "pass"
    write_result(result, args.json_out)
    return 0 if not result["failedChecks"] else 1


def write_result(result, path):
    Path(path).write_text(json.dumps(result, indent=2, sort_keys=True) + "\n", encoding="utf-8", newline="\n")


if __name__ == "__main__":
    sys.exit(main())
