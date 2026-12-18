# PLUTO — CTO decision-record template set (2026-12-18)

Template-only companion to `lane-evidence/pluto/cto-decision-package-index-v3-2026-12-18.md`. These forms contain no chosen decision and add no recommendation beyond decision-package v3. They authorize nothing. A completed copy must be canonized separately with exact timestamp, lane, artifact hashes, restrictions, and non-authorizations.

Common recording fields for every decision:

```text
decision_record_id: <fill unique id>
decision_area: <fill one of five areas below>
decision_timestamp_utc: <fill exact UTC timestamp>
recording_lane: <fill lane/session recording decision>
decision_authority: <fill CTO/owner authority identifier or reference>
source_decision_package_version: cto-decision-package-index-v3-2026-12-18.md
chosen_option: <fill exact option text/number>
exact_artifact_hash_or_version: <fill exact sha256/version for every artifact relied on>
restrictions_accepted: <fill exact restrictions or NONE>
reviewer_execution_prerequisites: <fill exact prerequisites or NONE>
explicit_non_authorizations: <fill exact non-authorizations; minimum common list below>
superseded_or_affected_records: <fill or NONE>
evidence_references: <fill lane-evidence paths/commits>
```

Minimum common non-authorizations unless CTO explicitly states otherwise in a separate record:

```text
not batch assembly authorization
not staging authorization
not landing/merge authorization
not pin approval
not deployment authorization
not production activation
not external financial transaction authorization
not legal contract execution
not customer-data access authorization
not paid provisioning authorization
```

## 1. Preview environmental remediation decision record

Candidate current evidence inputs from v3:

```text
preview operator runbook sha256: ba4edcb64fb1ec0942275bbe896d41e8c46453a3ddef398ac934cf9b902817f8
urgency discriminator sha256: 43bd0dc5bb1e83a6c75e6c676d6e3c0db0e6e6238fb4d1ecd25c4abde50da570
ownership/control assessment sha256: b6cd2a1e17115bfefca965b012940e99240e018da0c5a4600021191d6352a17e
```

Template:

```text
decision_area: preview environmental remediation
chosen_option: <fill one of: CTO host execution / owner-local authorized lane execution / defer remediation / other exact bounded option>
exact_artifact_hash_or_version: <fill runbook + discriminator + ownership assessment hashes actually relied on>
host_control_route_accepted: <fill exact CTO VM / owner-local host / other proven route>
environmental_scope_confirmed: <fill exact confirmation that target is disposable synthetic preview only>
operator_identity_or_lane: <fill who may execute>
required_prechecks: <fill process/database identity, lineage, backup/disposability proof, migration state>
restrictions_accepted: <fill environmental only; no product patch; no freeze evasion; no customer data; no production mutation>
reviewer_execution_prerequisites: <fill exact post-remediation verification required>
explicit_non_authorizations: <fill common minimum plus any additional>
decision_timestamp_utc: <fill>
recording_lane: <fill>
```

## 2. Validator v3 batch-scope/complementary-coverage decision record

Candidate current evidence inputs from v3:

```text
validator v3 patch sha256: 05532a17fb3321a23062c7ce1914082f4598ffb6e6202757ce63d90d139cf16e
Noe first full PASS artifact sha256: 0c8403bcb10e4c7d66790ba68fab82f5f8543316e675528cfb1931a0c8225cd9
complementary reviewer runbook sha256: f6885bb2c2d0f4589955fdd5e0a0988b243d3403cad8e220e2b38b10bb3e8168
```

Template:

```text
decision_area: validator v3 batch scope and complementary coverage
chosen_option: <fill one of: optional operation 14 with prerequisites / accept restricted existing coverage / exclude-defer / reject-reopen / other exact bounded option>
exact_artifact_hash_or_version: <fill exact validator patch hash and review/runbook artifact hashes relied on>
batch_scope_disposition: <fill included as op14 / excluded / deferred / rejected>
restrictions_accepted: <fill static-only non-certifying, dynamic assembly outside static detection, exact DB estate+canary mandatory, exact re-preflight, other>
complementary_coverage_disposition: <fill completed by exact reviewer/evidence OR explicitly accepted residual restriction OR still required>
reviewer_execution_prerequisites: <fill exact second/complementary reviewer, scratch DB, canary, reverse cleanliness, machine outputs>
exact_repreflight_required: <fill yes/no plus exact composition/hash requirement>
explicit_non_authorizations: <fill common minimum plus no certification from static scan>
decision_timestamp_utc: <fill>
recording_lane: <fill>
```

## 3. Synthetic-estate complementary coverage/atomicity decision record

Candidate current evidence inputs from v3:

```text
sweep v2 sha256: cf9ab0dc27b51a816938cf16c3e48f0faaf44c2574489172e9f4905620937431
matrix re-pin sha256: f4d36048c03498be942895908606338515869574b7c47cd38376a05dda0dca13
Gate-C registry re-pin sha256: d2b7684f06cbf67593b70259ac8c07964cfbeee55a6128f0efcfb8373683f2f6
hash-only matching dependency sha256: 2c086a99a0e9e99caf5df779d8f76579475ec95bcb4498749c60c4700ea0983c
trio complementary reviewer runbook: lane-evidence/pluto/synthetic-estate-trio-complementary-reviewer-runbook-2026-12-18.md <fill exact hash at use time>
```

Template:

```text
decision_area: synthetic-estate complementary coverage and atomicity
chosen_option: <fill one of: require trio-specific complementary review / accept restricted existing evidence / defer entire atomic unit / reject-reopen / other exact bounded option>
exact_artifact_hash_or_version: <fill exact trio hashes, hash-only dependency, runbook/review artifact hashes relied on>
atomicity_acknowledged: <fill exact statement that trio is atomic ordered composition and no cherry-picking>
reviewer_identity_boundary: <fill exact acknowledgement Noe authored trio and cannot count independent; Pluto full PASS identity; Security axis actually executed>
restrictions_accepted: <fill hash-only Gate-C matching, no standalone certification, final exact-tree/composed-tree required, static/runtime boundaries, other>
complementary_coverage_disposition: <fill completed by exact reviewer/evidence OR explicitly accepted missing axes/residual restriction OR still required>
reviewer_execution_prerequisites: <fill exact artifact/order/reverse/unexpected files, semantic/no-overapproval, control sensitivity, optional DB/canary if cited>
explicit_non_authorizations: <fill common minimum plus no cherry-pick/no composed-tree approval>
decision_timestamp_utc: <fill>
recording_lane: <fill>
```

## 4. GM-R3 exact-corpus redesign versus reject/reopen decision record

Candidate current evidence inputs from v3:

```text
restricted redesign specification sha256: 7381be8adf4b87263c3b5a4f463554c284695932811f1b22f58d82b5d2129067
Noe spec review sha256: 7e653a166841d94cdfabbffb553b1fe9109028273587396656b487d4fd2823eb
Noe producer corroboration sha256: 71cf7127a5b29a43d7c2fce20650391935213f7249f2965a0e1c45b3894097c5
Pluto corroboration review sha256: 89945478cdda3f52a621da2cd5f45339f79599b93ed5b53cb211c106c2f86616
```

Template:

```text
decision_area: GM-R3 exact-corpus redesign versus reject/reopen
chosen_option: <fill one of: ratify exact-corpus restricted redesign / reject-reopen or restrict design / defer GM-R3 certification / other exact bounded option>
exact_artifact_hash_or_version: <fill exact spec/review/corroboration artifact hashes relied on>
auditor_status_acknowledged: <fill exact acknowledgement v1/v2 failed independent review, no auditor v3 exists>
restricted_corpus_boundary: <fill exact immutable corpus inputs, 10 current pins, dynamic-import closure, fail-closed rules, drift invalidation>
restrictions_accepted: <fill no general JS/TS soundness, implementation-time pin review, final exact candidate execution, independent dual review, other>
implementation_prerequisites_if_ratified: <fill separate implementation authorization, artifact schema/digest, positive/negative controls, independent review acceptance>
reject_or_defer_consequence_if_not_ratified: <fill exact restriction/deferral/reopened design consequence>
reviewer_execution_prerequisites: <fill exact independent implementation review and final exact-tree execution prerequisites>
explicit_non_authorizations: <fill common minimum plus no auditor implementation unless separately authorized>
decision_timestamp_utc: <fill>
recording_lane: <fill>
```

## 5. Assembly-window/runbook plus inventory-schema decision record

Candidate current evidence inputs from v3:

```text
batch assembly runbook v2 sha256: 9df8037541a4e6faddca4b5b1fee6cb19f0cff21f1268f170b4e6724ca845ea1
Pluto runbook verification sha256: 35c099c31296c304223630678f242cd2fdd6520fa3e25022f4f153960cff47ad
artifact inventory schema sha256: f48191af4aa065fb053dbc9edce965ddb9909668e8d8d7ec945c1298eee2c415
current CTO brief v2 sha256: 1a51faabd7d55b26ada2ed86aa39b0d984e1c720c3032cd43b2d4f101a70113b
Pluto CTO-brief delta verification sha256: f27a1b62c158354194ad8c4e7bd5a77f53d7d37387cf29fec68d0558068fb922
```

Template:

```text
decision_area: assembly window, runbook, and artifact inventory schema
chosen_option: <fill one of: open assembly under runbook v2 / defer assembly / keep frozen and re-plan / amend requirements first / other exact bounded option>
exact_artifact_hash_or_version: <fill exact runbook, verification, schema, brief hashes relied on>
owner_unpause_status: <fill exact owner/CTO unpause evidence or not present>
prerequisite_gate_dispositions: <fill validator v3, synthetic-estate, GM-R3, settlement/composed gates, Gate-C restore, preview/nonproduct separation as applicable>
staging_lock_required_details: <fill staging branch, lock owner, exact base SHA/tree, operation count, start timestamp>
single_commit_required: <fill exact one-commit mechanics and review invalidation rule>
inventory_schema_required: <fill exact required machine-readable inventory fields/digest or amendment reference>
heavy_validation_required: <fill exact consumed-commit SHA requirement and invalid-ref prohibition>
restrictions_accepted: <fill runbook adequacy not authorization, dual composed-tree PASS, no direct integration repair, next-batch defect handling, other>
reviewer_execution_prerequisites: <fill two independent pre-landing reviews, artifact inventory recomputation, exact-SHA validation>
explicit_non_authorizations: <fill common minimum plus no staging/landing merely by opening planning/decision record>
decision_timestamp_utc: <fill>
recording_lane: <fill>
```

## Completion rule

A completed record must be exact and self-contained. If any prerequisite is not yet satisfied, the record must say so rather than imply completion. If a decision accepts a restriction or residual risk, the exact restriction must be copied into the record; references alone are insufficient for pin-critical restrictions.
