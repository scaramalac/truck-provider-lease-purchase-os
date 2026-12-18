#!/usr/bin/env python3
"""Mechanical posture probe for contract-generation canon remediation.

Evidence-only. This probe verifies current tree absence, historical-content exact-shape
facts, and lane-canon routing constraints. It does not execute product code and does not
claim closure or nonclosure of probes requiring a remediated integration tip.
"""
from __future__ import annotations

import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
HIST = "4325b7ea"
BATCH_MERGE = "4d5fb191232258b5ee9a7cea54bb2a2f4ef45810"
BATCH_STAGING = "ecd594c6ca0aad15d6fb74d6707d61d2261d57d6"
CONTROLLED = [
    "app", "lib", "db", "tests", "scripts", "docs/evidence", "legal-package",
    "package.json", "package-lock.json", ".github",
]
VIOLATION_MIGRATIONS = [
    "db/migrations/0248_reference_only_legal_manifest_eligibility.sql",
    "db/migrations/0249_walkaway_transaction_input_nullable_economics.sql",
    "db/migrations/0250_generated_document_presentation_approvals.sql",
    "db/migrations/0251_contract_transaction_input_36_month_term.sql",
    "db/migrations/0252_lifecycle_supplemental_package_assemblies.sql",
    "db/migrations/0253_equipment_history_damage_claim_events.sql",
    "db/migrations/0254_controlled_settlement_dispute_lifecycle_event.sql",
]
REMEDIATION_SOURCE_FILES = [
    "lib/contracts/canonical-json.ts",
    "lib/contracts/canonical-artifacts.ts",
    "lib/contracts/canonical-artifact-store.ts",
    "lib/contracts/completion-facts.ts",
    "lib/actions/canonical-contract-artifacts.ts",
]

checks: list[tuple[str, bool, str]] = []

def run(args: list[str], check_rc: bool = True) -> subprocess.CompletedProcess[str]:
    cp = subprocess.run(args, cwd=ROOT, text=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
    if check_rc and cp.returncode != 0:
        raise RuntimeError(f"command failed {args}: {cp.stderr}")
    return cp

def git(*args: str, check_rc: bool = True) -> subprocess.CompletedProcess[str]:
    return run(["git", *args], check_rc=check_rc)

def check(check_id: str, ok: bool, detail: str) -> None:
    checks.append((check_id, bool(ok), detail))

def show(rev: str, path: str) -> str:
    return git("show", f"{rev}:{path}").stdout

def exists(rev: str, path: str) -> bool:
    return git("cat-file", "-e", f"{rev}:{path}", check_rc=False).returncode == 0

def grep_in_rev(rev: str, pattern: str, paths: list[str]) -> list[str]:
    cp = git("grep", "-n", "-E", pattern, rev, "--", *paths, check_rc=False)
    if cp.returncode not in (0, 1):
        raise RuntimeError(cp.stderr)
    return [line for line in cp.stdout.splitlines() if line.strip()]

# Current-state and authority facts.
check("HIST-COMMIT-EXISTS", git("cat-file", "-t", HIST, check_rc=False).stdout.strip() == "commit", f"historical implementation tip {HIST} object type is commit")
check("BATCH-MERGE-COMMIT-EXISTS", git("cat-file", "-t", BATCH_MERGE, check_rc=False).stdout.strip() == "commit", f"authorized batch merge {BATCH_MERGE} object type is commit")
diff_since_batch = git("diff", "--name-only", f"{BATCH_MERGE}..HEAD", "--", *CONTROLLED).stdout.strip()
check("CURRENT-CONTROLLED-DIFF-SINCE-BATCH-EMPTY", diff_since_batch == "", f"controlled diff {BATCH_MERGE}..HEAD is empty" if not diff_since_batch else f"controlled diff since batch nonempty: {diff_since_batch[:300]}")
diff_since_staging = git("diff", "--name-only", f"{BATCH_STAGING}..HEAD", "--", *CONTROLLED).stdout.strip()
check("CURRENT-CONTROLLED-DIFF-SINCE-STAGING-EMPTY", diff_since_staging == "", f"controlled diff {BATCH_STAGING}..HEAD is empty" if not diff_since_staging else f"controlled diff since staging nonempty: {diff_since_staging[:300]}")
absent_sources = [p for p in REMEDIATION_SOURCE_FILES if not exists("HEAD", p)]
check("CURRENT-REMEDIATION-SOURCES-ABSENT", absent_sources == REMEDIATION_SOURCE_FILES, f"{len(absent_sources)}/{len(REMEDIATION_SOURCE_FILES)} historical remediation source filenames absent at HEAD")
absent = [p for p in VIOLATION_MIGRATIONS if not exists("HEAD", p)]
check("CURRENT-VIOLATION-MIGRATIONS-ABSENT", absent == VIOLATION_MIGRATIONS, f"{len(absent)}/{len(VIOLATION_MIGRATIONS)} violation-introduced migration filenames absent at HEAD")
batch_record = show("HEAD", "lane-evidence/release-tester/batch-v2-landed-record-2026-12-18.md")
check("BATCH-LANDED-RECORD-PRESENT", BATCH_MERGE in batch_record and BATCH_STAGING in batch_record, "release-tester batch landed record identifies exact merge and staging commits")

cto_disposition = show("HEAD", "lane-evidence/cto/compliance-audit-disposition-2026-12-16.md")
check("CTO-PROBE-FLIP-REQUIREMENT-PRESENT", "Compliance's probes must flip to pass at the remediated tip" in cto_disposition, "CTO disposition requires Compliance probes to flip at remediated tip")
cto_ruling = show("HEAD", "lane-evidence/cto/freeze-violation-enforcement-ruling-2026-12-18.md")
check("CTO-NONAUTHORIZATION-PRESENT", "Nothing herein authorizes re-landing the violation content" in cto_ruling, "CTO enforcement ruling preserves no-relanding non-authorization")
product_ack = show("HEAD", "lane-evidence/product-engineer/mission-scope-acknowledgment-2026-12-18.md")
check("PRODUCT-ACK-RENUMBERING-PRESENT", "renumbers forward per migration stewardship canon" in product_ack, "product acknowledgment accepts forward migration renumbering")
check("PRODUCT-ACK-NO-CURRENT-RELANDING-PRESENT", "Nothing is lost, and nothing herein is a request to re-land it now" in product_ack, "product acknowledgment does not request current re-landing")

# Historical-content canonicalization profile facts.
canon = show(HIST, "lib/contracts/canonical-json.ts")
check("HIST-CANONICAL-SERIALIZER-PRESENT", "export function canonicalJson" in canon, "historical canonical serializer extracted")
check("HIST-SORT-USES-LOCALECOMPARE", ".sort(([a],[b]) => a.localeCompare(b))" in canon, "historical object ordering uses locale-sensitive localeCompare")
check("HIST-RFC8785-NOT-NAMED", "RFC 8785" not in canon and "JCS" not in canon, "historical serializer does not name RFC 8785/JCS")
canon_versions = grep_in_rev(HIST, "canonicalizationVersion|CG-CANON-JSON-1", ["lib/contracts", "lib/actions", "tests/unit"])
check("HIST-CANONICALIZATION-VERSION-ABSENT", len(canon_versions) == 0, "zero canonicalizationVersion/CG-CANON-JSON-1 matches in historical contract implementation/tests")
check("HIST-SELF-HASH-RECURSIVE-STRIP", "key !== 'canonicalJsonSha256'" in canon and "value.map(withoutCanonicalHashes)" in canon, "historical self-hash exclusion recursively strips every same-named member")

# Historical artifact exact-shape facts.
artifacts = show(HIST, "lib/contracts/canonical-artifacts.ts")
required_enums = ["'contractor_owned'", "'independent_third_party_financing'", "'equipment_group_in_house'"]
missing_enums = [item for item in required_enums if item not in artifacts]
check("HIST-REQUIRED-ELECTION-ENUMS-ABSENT", len(missing_enums) == 3, "required exact election enum literals absent; historical file uses lengthened enum values")
actual_enums = ["contractor_owned_equipment", "independent_third_party_equipment_financing", "equipment_group_llc_in_house_financing"]
check("HIST-ACTUAL-ELECTION-ENUMS-PRESENT", all(item in artifacts for item in actual_enums), "historical implementation enum values confirmed")
check("HIST-REQUIRED-ARTIFACT-VERSION-ABSENT", "tp-lp-040-financing-election-v1" not in artifacts, "required TP-LP-040 artifact version literal absent")
check("HIST-ACTUAL-ARTIFACT-VERSION-PRESENT", "contractor-financing-election-v1" in artifacts, "historical artifact version literal confirmed")
def has_identifier(text: str, name: str) -> bool:
    return re.search(rf"(?<![A-Za-z0-9_$]){re.escape(name)}(?![A-Za-z0-9_$])", text) is not None

missing_affirmation = [field for field in ["actorType", "actorId", "method", "occurredAt", "evidenceReferenceId"] if not has_identifier(artifacts, field)]
check("HIST-AFFIRMATION-EVIDENCE-FIELDS-MISSING", len(missing_affirmation) == 5, "contractorAffirmation actor/method/time/evidence-reference fields absent from artifact contract")
missing_template = [field for field in ["templateVersionId", "templateVersion"] if not has_identifier(artifacts, field)]
check("HIST-TEMPLATE-VERSION-FIELDS-MISSING", len(missing_template) == 2, "templateVersionId/templateVersion fields absent from financing-election artifact contract")
required_matrix = [
    "rowId", "entityLegalName", "entityRole", "ownershipInCarrierBasisPoints",
    "ownershipInEquipmentGroupBasisPoints", "ownershipInProviderBasisPoints",
    "ownershipType", "officerDirectorManagerOverlap", "overlapRoles",
    "guaranteeOrCreditSupport", "financialSupport", "familyProxyNomineeRelationship",
    "decisionIndependence", "documentObjectId", "rowCanonicalJsonSha256",
]
# documentObjectId exists in artifact wrapper, so require all other structured fields to be absent anywhere.
missing_matrix = [field for field in required_matrix if not has_identifier(artifacts, field)]
check("HIST-MATRIX-STRUCTURED-FIELDS-MISSING", all(field in missing_matrix for field in required_matrix if field != "documentObjectId"), f"{len(missing_matrix)} required structured matrix fields absent as independent identifiers in artifact contract")
narrative_fields = [
    "ownershipInterestFacts: string", "managementControlFacts: string", "financingSupportFacts: string",
    "guaranteeFacts: string", "familyProxyNomineeFacts: string", "decisionIndependenceFacts: string",
]
check("HIST-MATRIX-NARRATIVE-STRINGS-PRESENT", all(field in artifacts for field in narrative_fields), "historical matrix rows use free-text narrative strings rather than structured booleans/basis points/controlled roles")

# Manifest/reference tuple facts.
generation = show(HIST, "lib/contracts/generation.ts")
tuple_block_match = re.search(r"financing_election_artifact_id[\s\S]{0,700}?related_party_matrix_artifact_sha256", generation)
tuple_block = tuple_block_match.group(0) if tuple_block_match else ""
check("HIST-MANIFEST-ARTIFACT-IDS-PRESENT", "financing_election_artifact_id" in generation and "related_party_matrix_artifact_id" in generation, "historical manifest includes artifact id/version/hash keys")
check("HIST-MANIFEST-TUPLE-CANONICALIZATION-VERSION-ABSENT", "canonicalizationVersion" not in tuple_block, "historical manifest artifact tuple lacks canonicalizationVersion")
check("HIST-COUNSEL-GATE-PRESENT", "matrix.counselReviewStatus !== 'approved_with_controls'" in generation, "historical signing gate requires matrix counsel approval with controls")

# Product-lane caveat evidence.
h0_evidence = show("HEAD", "lane-evidence/product-engineer/h0-manifest-signing-readiness-2026-12-17.md")
check("PRODUCT-H0-DB-PROBE-CAVEAT-PRESENT", "dedicated database-backed probe" in h0_evidence and "remains part of the required probe-closure work" in h0_evidence, "product H0 evidence admits dedicated database-backed signing probe remains open")
completion_evidence = show("HEAD", "lane-evidence/product-engineer/completion-facts-c2a-remediation-2026-12-17.md")
check("PRODUCT-COMPLETION-FACTS-ARTIFACT-CAVEAT-PRESENT", "not yet a separate immutable evidence-binder artifact store" in completion_evidence, "product completion-facts evidence admits immutable binder artifact-store limitation")

failed = [item for item in checks if not item[1]]
for check_id, ok, detail in checks:
    print(f"{'PASS' if ok else 'FAIL'} {check_id}: {detail}")
print(f"SUMMARY checks={len(checks)} pass={len(checks)-len(failed)} fail={len(failed)}")
if failed:
    sys.exit(1)
print("POSTURE-PROBE-RESULT: PASS - current tree remains unrestored/unremediated; historical content has exact-shape nonconformances requiring correction before closure verification")
sys.exit(0)
