#!/usr/bin/env python3
from pathlib import Path
import sys

ROOT = Path(__file__).resolve().parent
artifact = (ROOT / "contract-generation-relanding-posture-2026-12-18.md").read_text(encoding="utf-8")
probe_out = (ROOT / "contract-generation-relanding-posture-probe.txt").read_text(encoding="utf-8")
probe_exit = (ROOT / "contract-generation-relanding-posture-probe-exit.txt").read_text(encoding="ascii").strip()
probe_stderr = (ROOT / "contract-generation-relanding-posture-probe-stderr.txt").read_text(encoding="utf-8")
currentness = (ROOT / "contract-generation-relanding-posture-currentness-2026-12-18.txt").read_text(encoding="utf-8")
probe_script = (ROOT / "probe-contract-generation-relanding-posture.py").read_text(encoding="utf-8")

needles = [
    "# Contract-Generation Remediation Re-Landing Posture",
    "87590f3e1e22285d932858fe509579b7ed5b4674",
    "4325b7ea",
    "29/29",
    "C-1/C-2/C-2A/H-0 are not closed",
    "No current remediated integration tip exists",
    "must **not** be treated as a byte-identical closure candidate",
    "controlled product-surface diff",
    "lib/contracts/canonical-json.ts",
    "Compliance's probes must flip to pass at the remediated tip",
    "Nothing herein authorizes re-landing the violation content",
    "batch-specific",
    "CGREL-NC-1",
    "a.localeCompare(b)",
    "RFC 8785/JCS property-name ordering",
    "canonicalizationVersion: \"CG-CANON-JSON-1\"",
    "CGREL-NC-2",
    "recursively removes **every** object member named `canonicalJsonSha256`",
    "CGREL-NC-3",
    "contractor_owned_equipment",
    "independent_third_party_equipment_financing",
    "equipment_group_llc_in_house_financing",
    "tp-lp-040-financing-election-v1",
    "actorType`, `actorId`, `method`, `occurredAt`, and `evidenceReferenceId`",
    "templateVersionId` / `templateVersion`",
    "CGREL-NC-4",
    "ownershipInterestFacts: string",
    "managementControlFacts: string",
    "decisionIndependenceFacts: string",
    "cannot distinguish evidenced explicit `false` or `0`",
    "CGREL-NC-5",
    "mandatory `canonicalizationVersion` member",
    "CGREL-NC-6",
    "dedicated database-backed probe",
    "not yet a separate immutable evidence-binder artifact store",
    "CGREL-NC-7",
    "migration numbers are not reserved",
    "renumber forward per migration stewardship canon",
    "A closure-verification report at the first authorized remediated integration tip",
    "APPLY-C1-CONGRUENCE",
    "GEN-C2A-HARDFAIL",
    "SIGN-C2A-GATE",
    "PURCH-C2-SCHEDULE",
    "HASH-CG-CANON-REPRO",
    "HASH-CG-MANIFEST-RECOMPUTE",
    "Viktor adversarial review",
    "Illinois/V5 legal redline or document regeneration remains prohibited",
    "Not legal advice",
]

errors = []
for needle in needles:
    if needle not in artifact:
        errors.append(f"missing artifact needle: {needle}")

probe_needles = [
    "PASS CURRENT-CONTROLLED-DIFF-SINCE-BATCH-EMPTY",
    "PASS CURRENT-CONTROLLED-DIFF-SINCE-STAGING-EMPTY",
    "PASS CURRENT-REMEDIATION-SOURCES-ABSENT",
    "PASS BATCH-LANDED-RECORD-PRESENT",
    "PASS CURRENT-VIOLATION-MIGRATIONS-ABSENT",
    "PASS HIST-SORT-USES-LOCALECOMPARE",
    "PASS HIST-CANONICALIZATION-VERSION-ABSENT",
    "PASS HIST-REQUIRED-ELECTION-ENUMS-ABSENT",
    "PASS HIST-AFFIRMATION-EVIDENCE-FIELDS-MISSING",
    "PASS HIST-MATRIX-STRUCTURED-FIELDS-MISSING",
    "PASS HIST-MATRIX-NARRATIVE-STRINGS-PRESENT",
    "PASS HIST-MANIFEST-TUPLE-CANONICALIZATION-VERSION-ABSENT",
    "SUMMARY checks=29 pass=29 fail=0",
    "POSTURE-PROBE-RESULT: PASS",
]
for needle in probe_needles:
    if needle not in probe_out:
        errors.append(f"missing probe-output needle: {needle}")
if probe_exit != "0":
    errors.append(f"probe exit is {probe_exit}, not 0")
if probe_stderr.strip():
    errors.append("probe stderr is nonempty")

currentness_needles = [
    "local HEAD: 87590f3e1e22285d932858fe509579b7ed5b4674",
    "origin/devin/phase11-ancillary-election-consent: 87590f3e1e22285d932858fe509579b7ed5b4674",
    "head_matches_origin: True",
    "controlled_diff_since_batch_empty: True",
    "controlled_diff_since_staging_empty: True",
    "probe_exit: 0",
    "the landed batch is batch-specific",
    "G1 acceptance-probe v0.7 exactness hardening artifacts are present",
    "e750ba80 lane-evidence(compliance): review g1 probe v06 hardening",
]
for needle in currentness_needles:
    if needle not in currentness:
        errors.append(f"missing currentness needle: {needle}")

script_needles = [
    "HIST = \"4325b7ea\"",
    "BATCH_MERGE = \"4d5fb191232258b5ee9a7cea54bb2a2f4ef45810\"",
    "localeCompare",
    "canonicalizationVersion|CG-CANON-JSON-1",
    "contractor_owned_equipment",
    "ownershipInterestFacts: string",
    "SUMMARY checks=",
]
for needle in script_needles:
    if needle not in probe_script:
        errors.append(f"missing probe-script needle: {needle}")

for forbidden in [
    "C-1/C-2/C-2A/H-0 are closed",
    "closure verification complete",
    "This artifact authorizes re-landing the violation content",
    "legal redline regeneration is authorized",
]:
    if forbidden in artifact:
        errors.append(f"forbidden overclaim present: {forbidden}")

print(f"required_needles={len(needles)} probe_needles={len(probe_needles)} currentness_needles={len(currentness_needles)} script_needles={len(script_needles)}")
print(f"errors={len(errors)}")
for error in errors:
    print(f"ERROR {error}")
if errors:
    sys.exit(1)
print("VALIDATION PASS - contract-generation re-landing posture artifact is structurally complete, probe-backed, currentness-pinned, and nonclosure-bounded")
sys.exit(0)
