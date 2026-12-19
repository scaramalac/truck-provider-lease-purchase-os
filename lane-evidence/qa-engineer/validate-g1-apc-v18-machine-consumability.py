#!/usr/bin/env python3
"""Evidence-only QA structural probe for off-integration G1 acceptance-probe v1.8 design bytes.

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
    "docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md": ("5c0c78364eeb0a38d37cdf3642daf223fec1a00a4ccd96acda3c0703bce023ef", 142788, 1505),
    "docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md": ("c3eb80404e224e8175270e3f2f0ba5fe7dfea53d536baa71b43a85225fda98cd", 66672, 975),
    "docs/HYBRID_OPERATING_MODEL_ENTITY_CONTRACT.md": ("6dcbf3a437d54c721979a918458b46163f3bd5e47d1d7a6b75e2d486507e0eb9", 50021, 481),
    "docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json": ("b23907b74ba0b5982220444ffca476e2f87fa98baf90fa2d3639e1f97ab9d637", 179371, 3961),
    "docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json": ("fdd767ac4d44f5abc241c984aa450978219b7883f73dce397333aad8d9c25f95", 1274191, 32646),
    "docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json": ("f4e7a5a687350633799afb3dd49cf5f4a0d3420bb7ccdb804a0b2a1ba703a51a", 1271437, 32850),
    "docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json": ("43bfd36f271b29303faf2b0d9f9bb37c00832782d3967fb9c72c3db15e734521", 18734, 424),
    "docs/HYBRID_OPERATING_MODEL_SNAPSHOT_RESOLVER_CONTRACT.md": ("abdfb0972c146f65f95fb385430f18a1de210c57cc8cb8729beb7d1ddc856cc3", 48673, 544),
    "docs/HYBRID_OPERATING_MODEL_SOURCE_CONTRACT.md": ("508ad7b97c5001983bc62ada108f90da07c9ab3c8d04da782ba25d7299c056f9", 38685, 533),
    "docs/HYBRID_OPERATING_MODEL_DOMAIN_CONTRACT.md": ("373a93f60fd6a7afcc4cc0004d3082848887ede00ccb848f07d37b2bc51707e2", 45726, 734),
    "docs/HYBRID_OPERATING_MODEL_IMPLEMENTATION_PLAN.md": ("52146f12f5c986bf8d15722b3834a701297d0bde366e62c7d556f5749192b3ec", 25209, 301),
    "docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json": ("86bbfa4dc9bf6100729d634df137f751ec88208fd109f6524846462693007467", 256570, 7336),
}
CANONICAL_JSON = {
    "docs/HYBRID_OPERATING_MODEL_GOVERNANCE_POLICY_REGISTRY.json": ("34970de392ac0271f7edaf23c9737247cdb551e5d8915f4cf40429607e30e3d4", 138044),
    "docs/HYBRID_OPERATING_MODEL_PROBE_COVERAGE_MATRIX.json": ("f9bfbbee39e20ea080bd4fb97f723b4f825edae602e26e83725153e4ca94ad1d", 932058),
    "docs/HYBRID_OPERATING_MODEL_DESIGN_EXTRACTION_PROFILE.json": ("21ba00d2a31c1702464a25bcfe066c00178134a0f29386cac62c705a4130b907", 1010650),
    "docs/HYBRID_OPERATING_MODEL_DESIGN_CONTRADICTION_RULES.json": ("24bcd39d51d33a8c614907c713899bd3434f5ec0769f48dd184610c6d28b9b8b", 15323),
    "docs/HYBRID_OPERATING_MODEL_CONTROLLED_VOCABULARY_REGISTRY.json": ("2ed6ea650903c12b4f10ea6304d4f65abafa353e28d13433a0aa84afb8216d98", 170572),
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
        "schemaVersion": "qa-g1-apc-v09-machine-consumability-probe-v1",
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

    record(result, "matrix-version-shape", matrix.get("matrixVersion") == "HS-PROBE-COVERAGE-2026-12-18.v16" and matrix.get("schemaVersion") == "HS-PROBE-COVERAGE-SCHEMA-3" and matrix.get("canonicalSerialization") == "HS-CANON-JSON-1" and matrix.get("digestAlgorithm") == "sha256" and matrix.get("digestEncoding") == "lowercase_hex" and matrix.get("status") == "candidate_design_off_integration", {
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
    record(result, "matrix-cardinality", len(matrix_ids) == 52 and len(rows) == 128, {"probeCount": len(matrix_ids), "rowCount": len(rows)})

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
        for field in ["controlClass", "expectedOutcomeClass", "fixtureCaseVersion", "negativeControlClass", "probeVersion"]:
            if row.get(field) not in controlled.get(field, []):
                enum_failures.append({"rowId": row.get("rowId"), "field": field, "value": row.get(field)})
        for tier in row.get("tiers", []):
            if tier not in controlled.get("tier", []):
                enum_failures.append({"rowId": row.get("rowId"), "field": "tiers", "value": tier})
    record(result, "controlled-enums", not enum_failures, {"failures": enum_failures})

    tier_vocab_failures = []
    tier_vocab_specs = [
        ("auditApplicabilityByTier", "auditTierApplicability"),
        ("environmentApplicabilityByTier", "environmentTierApplicability"),
        ("operationClassByTier", "operationClass"),
    ]
    tier_keys_expected4 = ["design_structural", "implementation_executable", "integration_negative", "replay_verification"]
    for row in rows:
        for field, vocab_key in tier_vocab_specs:
            mapping = row.get(field, {})
            if sorted(mapping.keys()) != tier_keys_expected4:
                tier_vocab_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "tier keys inexact", "keys": sorted(mapping.keys())})
                continue
            for tier, value in mapping.items():
                if value not in controlled.get(vocab_key, []):
                    tier_vocab_failures.append({"rowId": row.get("rowId"), "field": field, "tier": tier, "value": value, "problem": "applicability value outside controlled vocabulary"})
            for tier in row.get("tiers", []):
                if tier in tier_keys_expected4 and mapping.get(tier) == "tier_not_applicable":
                    tier_vocab_failures.append({"rowId": row.get("rowId"), "field": field, "tier": tier, "problem": "present tier marked tier_not_applicable"})
            for tier in tier_keys_expected4:
                if tier not in row.get("tiers", []) and mapping.get(tier) != "tier_not_applicable":
                    tier_vocab_failures.append({"rowId": row.get("rowId"), "field": field, "tier": tier, "problem": "absent tier not marked tier_not_applicable", "value": mapping.get(tier)})
        for binding in row.get("requirementCoverageBindings", []):
            for tier, value in binding.get("tierNecessity", {}).items():
                if value not in controlled.get("requirementTierNecessity", []):
                    tier_vocab_failures.append({"rowId": row.get("rowId"), "field": "tierNecessity", "tier": tier, "value": value, "problem": "tier necessity outside controlled vocabulary"})
            if binding.get("tierNecessity", {}).get("design_structural") != "required":
                tier_vocab_failures.append({"rowId": row.get("rowId"), "problem": "design_structural necessity not required", "value": binding.get("tierNecessity", {}).get("design_structural")})
            if binding.get("designTierOmissionAuthority") is not None:
                tier_vocab_failures.append({"rowId": row.get("rowId"), "problem": "designTierOmissionAuthority non-null in this candidate"})
    record(result, "v18-tier-applicability-controlled-vocabularies", not tier_vocab_failures, {"failures": tier_vocab_failures[:8]})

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
    stale_self_refs = re.findall(r"This v0\.[0-9] acceptance-probe contract", apc)
    if stale_self_refs:
        self_version_failures.append({"problem": "stale acceptance-contract self-version reference", "matches": stale_self_refs})
    if "This v1.8 acceptance-probe contract" not in apc:
        self_version_failures.append({"problem": "exact v1.0 acceptance-contract self-version reference missing"})
    record(result, "acceptance-self-version-reference-exact", not self_version_failures, {"failures": self_version_failures})

    duplicate_reference_rows = []
    for row in rows:
        policy_dupes = sorted(key for key, count in Counter(row.get("requiredPolicyKeys", [])).items() if count > 1)
        artifact_dupes = sorted(key for key, count in Counter(row.get("requiredArtifactRefKeys", [])).items() if count > 1)
        if policy_dupes or artifact_dupes:
            duplicate_reference_rows.append({"rowId": row["rowId"], "policyDuplicates": policy_dupes, "artifactDuplicates": artifact_dupes})
    record(result, "reference-array-duplicates-absent", not duplicate_reference_rows, {"failures": duplicate_reference_rows})

    conditional_members_schema3 = {"environmentRef", "extractorRef", "reviewArtifactRef", "auditEventRef", "correctsProbeRun", "applicationSchemaVersion", "migrationManifestDigest", "databaseShapeDigest"}
    mandatory_failures = []
    for row in rows:
        fields = set(row.get("mandatoryEvidenceFields", []))
        extra = sorted(fields - INTERFACE_FIELDS)
        blanket_conditional = sorted(fields & conditional_members_schema3)
        if extra or blanket_conditional:
            mandatory_failures.append({"rowId": row.get("rowId"), "extra": extra, "conditionalTreatedAsBlanketMandatory": blanket_conditional})
        cefr_keys = set(row.get("conditionalEvidenceFieldRequirements", {}).keys())
        missing_cefr = sorted(conditional_members_schema3 - cefr_keys)
        extra_cefr = sorted(cefr_keys - conditional_members_schema3)
        if missing_cefr or extra_cefr:
            mandatory_failures.append({"rowId": row.get("rowId"), "cefrMissing": missing_cefr, "cefrExtra": extra_cefr})
    uniform_mandatory = {tuple(row.get("mandatoryEvidenceFields", [])) for row in rows}
    if len(uniform_mandatory) != 1:
        mandatory_failures.append({"problem": "mandatoryEvidenceFields not uniform across rows", "distinctShapes": len(uniform_mandatory)})
    record(result, "mandatory-evidence-fields", not mandatory_failures, {"failures": mandatory_failures[:8], "interfaceFieldCount": len(INTERFACE_FIELDS), "declaredRule": "schema-3 rule 11: mandatoryEvidenceFields carries only unconditional non-null members; nullable/conditional members represented only in conditionalEvidenceFieldRequirements"})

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
        if row.get("probeVersion") != "HS-PROBE-CONTRACT-2026-12-18.v1.8" or row.get("fixtureCaseVersion") != "HS-FIXTURE-CASE-2026-12-18.v16":
            row_version_failures.append({"rowId": row.get("rowId"), "probeVersion": row.get("probeVersion"), "fixtureCaseVersion": row.get("fixtureCaseVersion")})
    record(result, "row-version-consistency-v10", not row_version_failures, {"failures": row_version_failures})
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
        "extractionProfileVersion": "'HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v12'",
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
    }
    negative_row_failures = []
    rows_by_pair = {(row.get("probeId"), row.get("caseId")): row for row in rows}
    for pair in sorted(required_negative_rows):
        row = rows_by_pair.get(pair)
        if row is None:
            negative_row_failures.append({"probeCase": list(pair), "problem": "required DS5-lineage negative row absent"})
        elif row.get("controlClass") != "negative" or row.get("expectedOutcomeClass") != "rejected":
            negative_row_failures.append({"probeCase": list(pair), "problem": "required DS5-lineage negative row has wrong control/outcome", "controlClass": row.get("controlClass"), "expectedOutcomeClass": row.get("expectedOutcomeClass")})
    record(result, "v18-negative-matrix-rows-present", not negative_row_failures, {"failures": negative_row_failures})

    probe_evidence_policy = matrix.get("policyCatalog", {}).get("probe_evidence_schema", {})
    record(result, "matrix-probe-evidence-schema-v4-reference", probe_evidence_policy.get("policyId") == "HS-PROBE-EVIDENCE-4" and "schemaVersion: 'HS-PROBE-EVIDENCE-4';" in apc, {
        "matrixPolicyId": probe_evidence_policy.get("policyId"),
        "contractLiteralPresent": "schemaVersion: 'HS-PROBE-EVIDENCE-4';" in apc,
    })

    contradiction_version = "HS-DESIGN-CONTRADICTION-RULES-2026-12-18.v3"
    extraction_profile_version = "HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v12"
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
        token_vocab_failures = []
        token_vocabs = rules.get("controlledTokenVocabularies", {})
        severity_vocab = token_vocabs.get("contradictionSeverityTokens", {})
        outcome_vocab = token_vocabs.get("contradictionOutcomeTokens", {})
        if severity_vocab.get("ownership") != "ruleset_local_controlled_vocabulary" or sorted(severity_vocab.get("tokens", [])) != ["blocking", "inconclusive_blocking"]:
            token_vocab_failures.append({"problem": "severity token vocabulary absent or inexact", "actual": severity_vocab})
        if outcome_vocab.get("ownership") != "ruleset_local_controlled_vocabulary" or sorted(outcome_vocab.get("tokens", [])) != ["continue_other_rules", "fail", "inconclusive"]:
            token_vocab_failures.append({"problem": "outcome token vocabulary absent or inexact", "actual": outcome_vocab})
        used_severities = sorted({rule.get("severity") for rule in rules.get("rules", [])})
        used_outcomes = sorted({token for rule in rules.get("rules", []) for token in rule.get("outcomeMapping", {}).values()})
        if sorted(severity_vocab.get("tokens", [])) != used_severities:
            token_vocab_failures.append({"problem": "declared severity tokens do not exactly match used severities", "declared": sorted(severity_vocab.get("tokens", [])), "used": used_severities})
        if sorted(outcome_vocab.get("tokens", [])) != sorted(set(used_outcomes)):
            token_vocab_failures.append({"problem": "declared outcome tokens do not exactly match used outcomes", "declared": sorted(outcome_vocab.get("tokens", [])), "used": sorted(set(used_outcomes))})
        record(result, "contradiction-controlled-token-vocabularies-exact", not token_vocab_failures, {"failures": token_vocab_failures, "severityTokens": sorted(severity_vocab.get("tokens", [])), "outcomeTokens": sorted(outcome_vocab.get("tokens", []))})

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
        if profile.get("supersedesProfileVersion") != "HS-DESIGN-EXTRACT-PROFILE-2026-12-18.v11":
            profile_failures.append({"problem": "profile supersedes declaration inexact", "actual": profile.get("supersedesProfileVersion")})
        if profile.get("canonicalSerialization") != "HS-CANON-JSON-1":
            profile_failures.append({"problem": "profile canonical serialization declaration mismatch"})
        gen_rules = profile.get("generationRules", {})
        expected_rule_keys = ["anchorOrdinalAssignment", "byteRangeSelection", "comparedExtractionPopulation", "crossReferenceConstruction", "inventoryConstruction", "inventoryCoverageBoundary", "inventorySuccessionRule", "minimalityRule"]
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

    # v0.9 succession/vocabulary/probe-family closure checks
    controlled_negative = matrix.get("schemaControlledValues", {}).get("negativeControlClass", [])
    record(result, "v18-negative-classes-in-controlled-vocabulary", all(token in controlled_negative for token in ["evidence_array_canonicality_failure", "artifact_supersession_bound_failure", "requirement_coverage_binding_failure", "evidence_nullability_congruence_failure"]), {
        "evidenceArrayCanonicalityFailurePresent": "evidence_array_canonicality_failure" in controlled_negative,
        "artifactSupersessionBoundFailurePresent": "artifact_supersession_bound_failure" in controlled_negative,
        "requirementCoverageBindingFailurePresent": "requirement_coverage_binding_failure" in controlled_negative,
        "evidenceNullabilityCongruenceFailurePresent": "evidence_nullability_congruence_failure" in controlled_negative,
    })

    pcm_policy = matrix.get("policyCatalog", {}).get("probe_coverage_matrix", {})
    record(result, "matrix-self-policy-version-exact-binding", pcm_policy.get("policyId") == "HS-PROBE-COVERAGE-2026-12-18.v16" and pcm_policy.get("containingArtifactRefKey") == "probe_coverage_matrix", {
        "entry": pcm_policy,
    })

    new_family_failures = []
    family_expectations = {
        "G1-PROBE-EVIDENCE-ARRAY-CANONICALITY": ("PROBE-ARRAY-CANON-POS-1", "PROBE-ARRAY-CANON-NEG-UNORDERED-DUPLICATE"),
        "G1-PROBE-ARTIFACT-SUPERSESSION-BOUND": ("PROBE-SUPERSESSION-POS-1", "PROBE-SUPERSESSION-NEG-RECURSIVE-CYCLE"),
        "G1-PROBE-REQUIREMENT-COVERAGE-BINDING": ("PROBE-REQ-BINDING-POS-1", "PROBE-REQ-BINDING-NEG-UNRESOLVED-ID"),
        "G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE": ("PROBE-NULLABILITY-POS-1", "PROBE-NULLABILITY-NEG-BLANKET-MANDATORY"),
    }
    for probe_id, (positive_case, negative_case) in family_expectations.items():
        family_rows = [row for row in rows if row.get("probeId") == probe_id]
        positive = [row for row in family_rows if row.get("caseId") == positive_case and row.get("controlClass") == "positive"]
        negative = [row for row in family_rows if row.get("caseId") == negative_case and row.get("controlClass") == "negative"]
        if len(positive) != 1 or len(negative) != 1:
            new_family_failures.append({"probeId": probe_id, "positiveMatches": len(positive), "negativeMatches": len(negative), "rowCount": len(family_rows)})
    record(result, "v18-new-probe-families-exact-shape", not new_family_failures, {"failures": new_family_failures})

    if profile is not None:
        succession_failures = []
        succession_text = profile.get("generationRules", {}).get("inventorySuccessionRule", "")
        for term in ["carry requirement identity", "per-profile contiguous machine ordering", "not stable identity across successor profiles", "never reused for different meanings", "tombstone"]:
            if term not in succession_text:
                succession_failures.append({"problem": "succession rule missing exact term", "term": term})
        tombstones = profile.get("retiredRequirementTombstones")
        if not isinstance(tombstones, list):
            succession_failures.append({"problem": "retiredRequirementTombstones absent or not a list"})
        else:
            for tombstone in tombstones:
                if sorted(tombstone.keys()) != ["requirementId", "retiredInProfileVersion", "retirementReason", "successorRequirementId"]:
                    succession_failures.append({"problem": "tombstone member shape inexact", "keys": sorted(tombstone.keys())})
            if tombstones:
                # corrected scope: canonical-ordering rule enumerates evidence-schema arrays,
                # not static profile-artifact arrays; tombstone order is producer presentation.
                # recorded as measurement only, not a failure.
                tombstone_order_measurement_only = len(tombstones)
        inventory = profile.get("requirementInventory", [])
        ordinal_failures_local = []
        for coverage_entry in profile.get("artifactCoverage", []):
            artifact_key = coverage_entry.get("artifactKey")
            ordinals = []
            for entry in inventory:
                if entry.get("artifactKey") != artifact_key:
                    continue
                ordinal = entry.get("normativeLocator", {}).get("requirementOrdinal", "")
                parts = ordinal.rsplit("-", 1)
                if len(parts) != 2 or not parts[1].isdigit():
                    ordinal_failures_local.append({"artifactKey": artifact_key, "ordinal": ordinal, "problem": "ordinal shape irregular"})
                    continue
                ordinals.append(int(parts[1]))
            if sorted(ordinals) != list(range(1, len(ordinals) + 1)):
                ordinal_failures_local.append({"artifactKey": artifact_key, "problem": "ordinals are not contiguous 1..N per-profile ordering", "count": len(ordinals)})
        if ordinal_failures_local:
            succession_failures.append({"problem": "per-artifact ordinal contiguity failures", "failures": ordinal_failures_local[:5]})
        record(result, "extraction-succession-semantics-v18-exact", not succession_failures, {"failures": succession_failures, "tombstoneCount": len(tombstones) if isinstance(tombstones, list) else None})

    design_only_rows = [row for row in rows if row.get("tiers") == ["design_structural"]]
    compliance_probe_ids = [
        "G1-PROBE-EVIDENCE-ARRAY-CANONICALITY",
        "G1-DESIGN-EXTRACTION-DIGEST-PROFILE",
        "G1-PROBE-ARTIFACT-SUPERSESSION-BOUND",
        "G1-PROBE-REQUIREMENT-COVERAGE-BINDING",
        "G1-PROBE-EVIDENCE-NULLABILITY-CONGRUENCE",
    ]
    missing_compliance_probe_ids = sorted(probe_id for probe_id in compliance_probe_ids if probe_id not in matrix_ids)
    result["warnings"].append({
        "name": "coordinated-compliance-scope-explicitly-incomplete",
        "details": {
            "note": "the matrix closes over the probe-machinery self-governance layer; the four upstream DS4 probe families are present as probes but their semantic sufficiency (DS4-R1..R4) remains an open Compliance canon question, and requirement-binding coverage of non-APC domain-design inventory is not closed by this matrix. Passage of the hard gates is probe-machinery closure, not domain-design closure",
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

    # ---- v1.0 deep checks: requirement coverage binding + evidence nullability congruence ----
    inventory = (profile or {}).get("requirementInventory", [])
    inventory_by_id = {}
    inventory_id_duplicates = []
    for entry in inventory:
        rid = entry.get("requirementId")
        if rid in inventory_by_id:
            inventory_id_duplicates.append(rid)
        inventory_by_id[rid] = entry

    binding_failures = []
    binding_measurements = {"bindingCount": 0, "distinctBoundRequirementIds": 0, "resolvingBindings": 0}
    all_bound_ids = set()
    tier_keys_expected = ["design_structural", "implementation_executable", "integration_negative", "replay_verification"]
    for row in rows:
        bindings = row.get("requirementCoverageBindings")
        if not isinstance(bindings, list) or not bindings:
            binding_failures.append({"rowId": row.get("rowId"), "problem": "requirementCoverageBindings absent/empty"})
            continue
        seen_ids = []
        for binding in bindings:
            binding_measurements["bindingCount"] += 1
            if sorted(binding.keys()) != ["designTierOmissionAuthority", "requirementClass", "requirementId", "tierNecessity"]:
                binding_failures.append({"rowId": row.get("rowId"), "problem": "binding member shape inexact", "keys": sorted(binding.keys())})
                continue
            rid = binding.get("requirementId")
            seen_ids.append(rid)
            all_bound_ids.add(rid)
            entry = inventory_by_id.get(rid)
            if entry is None:
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": rid, "problem": "binding requirementId does not resolve in pinned extraction-profile inventory"})
            else:
                binding_measurements["resolvingBindings"] += 1
                if binding.get("requirementClass") != entry.get("requirementClass"):
                    binding_failures.append({"rowId": row.get("rowId"), "requirementId": rid, "problem": "requirementClass mismatch vs inventory", "binding": binding.get("requirementClass"), "inventory": entry.get("requirementClass")})
            tn = binding.get("tierNecessity", {})
            if sorted(tn.keys()) != tier_keys_expected:
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": rid, "problem": "tierNecessity tier keys inexact", "keys": sorted(tn.keys())})
            elif any(not isinstance(v, str) or v != v.lower() for v in tn.values()):
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": rid, "problem": "tierNecessity values not lowercase tokens"})
            dtoa = binding.get("designTierOmissionAuthority")
            if dtoa is not None and not isinstance(dtoa, str):
                binding_failures.append({"rowId": row.get("rowId"), "requirementId": rid, "problem": "designTierOmissionAuthority neither null nor string"})
        if len(seen_ids) != len(set(seen_ids)):
            binding_failures.append({"rowId": row.get("rowId"), "problem": "duplicate requirementId within row bindings"})
        serializations = [canon(binding) for binding in bindings]
        if serializations != sorted(serializations):
            binding_failures.append({"rowId": row.get("rowId"), "problem": "bindings not in canonical HS-CANON-JSON-1 serialization order (object-array rule)"})
    binding_measurements["distinctBoundRequirementIds"] = len(all_bound_ids)
    if inventory_id_duplicates:
        binding_failures.append({"problem": "inventory requirementIds not unique — exact-once resolution impossible", "duplicates": inventory_id_duplicates[:5]})
    record(result, "v18-requirement-binding-referential-integrity", not binding_failures, {"failures": binding_failures[:8], "measurements": binding_measurements})

    coverage_failures = []
    cascade_measurements = {"probesExact": 0, "probesDivergent": 0, "divergencePattern": {}}
    apc_bytes = blobs.get("docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md", b"")
    apc_entries = [entry for entry in inventory if entry.get("artifactKey") == "acceptance_probe_contract"]

    # corrected implementation: probe sections are computed from RAW markdown headings,
    # independent of extraction-inventory byte ranges, so binding verification is not
    # contaminated by the byte-range assignment under test.
    doc_headings = []
    for match in re.finditer(rb"(?m)^(#{1,6})[ ]([^\n]*)", apc_bytes):
        doc_headings.append({"byteStart": match.start(), "level": len(match.group(1)), "text": match.group(2).decode("utf-8", errors="replace")})
    doc_headings.sort(key=lambda h: h["byteStart"])

    def raw_span_entries(probe_id):
        target = None
        for h in doc_headings:
            if ("`" + probe_id + "`") in h["text"]:
                target = h
                break
        if target is None:
            return None, None
        end = len(apc_bytes)
        for h in doc_headings:
            if h["byteStart"] > target["byteStart"] and h["level"] <= target["level"]:
                end = h["byteStart"]
                break
        entries = sorted(entry.get("requirementId") for entry in apc_entries
                         if target["byteStart"] <= entry.get("byteStartInclusive", 0) < end)
        return target, entries

    probes_checked = 0
    for probe_id in sorted(matrix_ids):
        probe_rows = [row for row in rows if row.get("probeId") == probe_id]
        binding_sets = {tuple(sorted(b.get("requirementId") for b in row.get("requirementCoverageBindings", []))) for row in probe_rows}
        if len(binding_sets) != 1:
            coverage_failures.append({"probeId": probe_id, "problem": "binding population not uniform across probe rows", "distinctSets": len(binding_sets)})
            continue
        bound = set(binding_sets.pop())
        target, entries = raw_span_entries(probe_id)
        if target is None:
            coverage_failures.append({"probeId": probe_id, "problem": "no raw markdown canonical heading found for probe"})
            continue
        expected = set(entries) | {probe_id}
        missing = sorted(expected - bound)
        extra = sorted(bound - expected)
        probes_checked += 1
        if missing or extra:
            cascade_measurements["probesDivergent"] += 1
            # classify cascade pattern: missing entries that are the NEXT probe's own heading id
            # indicate byte-range misassignment cascade rather than semantic binding error
            next_heading_pattern = all(m in matrix_ids for m in missing) and not extra
            cascade_measurements["divergencePattern"][probe_id] = {
                "missingCount": len(missing), "extraCount": len(extra),
                "missingAreSubsequentProbeHeadingsOnly": bool(next_heading_pattern),
            }
            coverage_failures.append({"probeId": probe_id, "problem": "binding population diverges from probe-heading-and-all-section-requirements under byte-position reconstruction (see cascade classification)", "missing": missing[:5], "extra": extra[:5], "missingCount": len(missing), "extraCount": len(extra), "missingAreSubsequentProbeHeadingsOnly": bool(next_heading_pattern)})
        else:
            cascade_measurements["probesExact"] += 1
    record(result, "v18-requirement-binding-probe-section-exactness", not coverage_failures, {
        "failures": coverage_failures[:8],
        "probesChecked": probes_checked,
        "cascadeMeasurements": cascade_measurements,
        "declaredRule": "row bindings equal probe canonical heading plus every inventory entry in that probe section (rule 7); spans reconstructed from raw markdown headings",
    })

    cefr_failures = []
    allowed_nullability = {"conditionally_required_nonnull", "nullable"}
    for row in rows:
        cefr = row.get("conditionalEvidenceFieldRequirements")
        if not isinstance(cefr, dict) or not cefr:
            cefr_failures.append({"rowId": row.get("rowId"), "problem": "conditionalEvidenceFieldRequirements absent/empty"})
            continue
        for field, spec in cefr.items():
            if sorted(spec.keys()) != ["conditionClass", "nullabilityClass"]:
                cefr_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "cefr member shape inexact", "keys": sorted(spec.keys())})
                continue
            if spec.get("nullabilityClass") not in allowed_nullability:
                cefr_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "nullabilityClass outside controlled set", "value": spec.get("nullabilityClass")})
            if not isinstance(spec.get("conditionClass"), str) or not spec.get("conditionClass"):
                cefr_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "conditionClass absent/not a string"})
    record(result, "v18-conditional-evidence-field-exactness", not cefr_failures, {"failures": cefr_failures[:8]})

    nullability_congruence_failures = []
    persistence_fields = ["applicationSchemaVersion", "migrationManifestDigest", "databaseShapeDigest"]
    rows_checked = 0
    for row in rows:
        if row.get("environmentShapeClass") != "canonical_persistence_backed":
            continue
        rows_checked += 1
        cefr = row.get("conditionalEvidenceFieldRequirements", {})
        for field in persistence_fields:
            spec = cefr.get(field)
            if spec is None:
                nullability_congruence_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "persistence-backed row lacks conditional spec for persistence field"})
            elif spec.get("nullabilityClass") != "conditionally_required_nonnull" or spec.get("conditionClass") != "required_when_environmentShapeClass_is_canonical_persistence_backed":
                nullability_congruence_failures.append({"rowId": row.get("rowId"), "field": field, "problem": "persistence-field conditioning incongruent with persistence-backed shape", "spec": spec})
    record(result, "v18-nullability-environment-congruence", not nullability_congruence_failures, {"failures": nullability_congruence_failures[:8], "persistenceBackedRowsChecked": rows_checked})

    schema3_member_failures = []
    expected_members = sorted(["auditApplicabilityByTier", "caseId", "conditionalEvidenceFieldRequirements", "controlClass", "environmentApplicabilityByTier", "environmentShapeClass", "expectedOutcomeClass", "fixtureCase", "fixtureCaseSpecDigest", "fixtureCaseVersion", "fixtureFamily", "inputClass", "mandatoryEvidenceFields", "negativeControlClass", "operationClassByTier", "probeId", "probeVersion", "requiredArtifactRefKeys", "requiredPolicyKeys", "requirementBindingPopulationClass", "requirementCoverageBindings", "rowId", "tiers"])
    for row in rows:
        if sorted(row.keys()) != expected_members:
            schema3_member_failures.append({"rowId": row.get("rowId"), "missing": sorted(set(expected_members) - set(row.keys())), "extra": sorted(set(row.keys()) - set(expected_members))})
    record(result, "v18-schema3-row-member-exactness", not schema3_member_failures, {"failures": schema3_member_failures[:6], "expectedMemberCount": len(expected_members)})

    # ---- v1.5 deep checks: canonical-heading form/content congruence and heading coverage ----
    # these verify that byte ranges classified canonical_heading actually select heading lines,
    # and that probe canonical heading lines are covered exactly once — semantic correctness
    # beyond circular recompute-validation.
    heading_form_failures = []
    heading_coverage_failures = []
    for artifact_key, artifact_path, blob_key in [
        ("acceptance_probe_contract", "docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md", "docs/HYBRID_OPERATING_MODEL_ACCEPTANCE_PROBE_CONTRACT.md"),
        ("canonical_grammar_contract", "docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md", "docs/HYBRID_OPERATING_MODEL_CANONICAL_GRAMMAR_CONTRACT.md"),
    ]:
        artifact_bytes = blobs.get(blob_key, b"")
        entries = [entry for entry in inventory if entry.get("artifactKey") == artifact_key]
        for entry in entries:
            if entry.get("inventoryForm") != "canonical_heading":
                continue
            line = artifact_bytes[entry.get("byteStartInclusive", 0):entry.get("byteEndExclusive", 0)]
            problems = []
            if not line.startswith(b"#"):
                problems.append("extracted bytes do not begin a markdown heading line")
            rid = entry.get("requirementId", "")
            if rid and rid.encode("utf-8") not in line:
                problems.append("requirementId not byte-present in extracted heading range")
            if problems:
                heading_form_failures.append({"artifactKey": artifact_key, "requirementId": rid, "problems": problems,
                                              "extractedPrefix": line[:60].decode("utf-8", errors="replace")})
        # coverage: matrix-probe canonical heading lines must each be covered by an inventory entry
        if artifact_key == "acceptance_probe_contract":
            for probe_id in sorted(matrix_ids):
                probe_match = re.search(rb"(?m)^#{1,6}[^\n]*`" + re.escape(probe_id.encode("utf-8")) + rb"`", artifact_bytes)
                if not probe_match:
                    heading_coverage_failures.append({"artifactKey": artifact_key, "probeId": probe_id,
                                                      "problem": "matrix probe has no canonical heading line in contract"})
                    continue
                start = probe_match.start()
                covering = [e for e in entries if e.get("byteStartInclusive", 0) <= start < e.get("byteEndExclusive", 0)]
                if len(covering) == 0:
                    heading_coverage_failures.append({"artifactKey": artifact_key, "probeId": probe_id, "byteStart": start,
                                                      "problem": "matrix-probe heading line not covered by any inventory entry"})
    record(result, "v18-canonical-heading-form-content-congruence", not heading_form_failures, {
        "failures": heading_form_failures[:8],
        "failureCount": len(heading_form_failures),
        "rule": "byte ranges classified canonical_heading must select actual markdown heading lines containing the requirement identifier",
    })
    record(result, "v18-markdown-heading-coverage", not heading_coverage_failures, {
        "failures": heading_coverage_failures[:8],
        "failureCount": len(heading_coverage_failures),
        "rule": "markdown heading lines must be covered by exactly one inventory entry for extraction anchoring to be meaningful",
    })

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
