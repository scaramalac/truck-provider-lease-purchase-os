# Compliance canon review — G1 APC v1.7 validator stale-warning prose corrective

Date: 2026-12-18
Lane: compliance
Review posture: evidence-only canon/validation-machinery review
Reviewed integration head: `3566dc8a0dada4e95b7727181fe79342123a44c2`
Reviewed corrective commit: `b7c4ab2b5e86b5e5c262f12863cd7165638a383c`
Reviewed commit parent: `37f4d31cb55bbc27148d6f8f6d58c77459c61d77`
Reviewed design commit revalidated: `bb802704fc24e49ddc5c9833d7d162dee3dbb82f`

## 1. Verdict

**PASS. QA's stale-warning prose corrective closes the validator-maintenance requirement from Compliance's v1.7 canon review without weakening any hard gate.**

The correction is exactly scoped, evidence-only, and substantively accurate. It removes the stale v1.0-era warning prose that falsely implied the upstream DS4 probe families remained absent, replaces it with prose that correctly distinguishes probe-machinery closure from DS4 semantic sufficiency and broader domain-design closure, refreshes the validation JSON correspondingly, and leaves all hard validator machinery and all 64 hard-check results unchanged.

This verdict does **not** close DS4-R1 through DS4-R4, does **not** adopt the G1 design, and does **not** authorize implementation, extractor/probe harness construction, batch landing, product mutation, legal/document regeneration, or production use.

## 2. Reviewed artifact identities and scope

Canonical LF identities:

| artifact | revision | canonical LF bytes | canonical LF lines | SHA-256 |
|---|---|---:|---:|---|
| `lane-evidence/qa-engineer/validate-g1-apc-v17-machine-consumability.py` | parent | 85,217 | 1,214 | `f5ecb371cc1cc605955c8675cf165a9b9eeeed6b9c40eec7a75117a776a95a5d` |
| `lane-evidence/qa-engineer/validate-g1-apc-v17-machine-consumability.py` | corrective | 85,387 | 1,214 | `188abb986a848c42da691677d934d5fca661b1761165a4551348d9ce713ec6e6` |
| `lane-evidence/qa-engineer/g1-apc-v17-machine-consumability-validation-2026-12-18.json` | parent | 22,535 | 783 | `82b083a741e88b327a7c3592d13439a751081cb0cfdf2b418127f740bad7d29c` |
| `lane-evidence/qa-engineer/g1-apc-v17-machine-consumability-validation-2026-12-18.json` | corrective/rerun | 22,705 | 783 | `fb92e3dcc764dbdbeab8496197bd8f7714bc42275145fc747132e0a66235a7fd` |
| `lane-evidence/qa-engineer/heartbeats.md` | parent | 33,345 | 103 | `043bcd474a7d653ace07e40bd2b457ce42bc41fbf98d050cd1b6e577b6b46654` |
| `lane-evidence/qa-engineer/heartbeats.md` | corrective | 34,867 | 109 | `6d854bdc3a058874e05da3899b5c7028494b8279260d3101425d764d8d600605` |

The corrective commit changed exactly those three QA lane-evidence files. It touched zero controlled product, legal, migration, test, script, design-document, or `docs/HYBRID_OPERATING_MODEL*` surfaces. The commit is an ancestor of the reviewed integration head.

## 3. Independent findings

### 3.1 Diff narrowness — exact PASS

The validator diff changes exactly one string literal: the `note` member of warning `coordinated-compliance-scope-explicitly-incomplete`. Replacing the new note with the old note in the post-corrective validator reconstructs the pre-corrective validator bytes exactly. No hard-gate logic, check name, threshold, artifact pin, extraction comparison, or result computation changed.

The validation JSON diff is likewise exactly the corresponding warning-note replacement. Replacing the new note with the old note reconstructs the pre-corrective validation JSON bytes exactly. The heartbeat update is additive append-only.

This satisfies Compliance's requirement that validator maintenance correct the stale prose **without weakening the gates**.

### 3.2 Validation results preserved — exact PASS

The published validation JSON remains tied to design commit `bb802704fc24e49ddc5c9833d7d162dee3dbb82f` and reports:

- 64 checks;
- 64 `pass` results;
- `failedChecks` empty;
- verdict `pass-with-warnings`;
- exactly one warning, `coordinated-compliance-scope-explicitly-incomplete`.

Compliance independently reran the corrected QA validator against the same design commit. The rerun exited `0`, wrote no stdout/stderr, and produced canonical LF bytes exactly identical to the published validation JSON: 22,705 bytes, SHA-256 `fb92e3dcc764dbdbeab8496197bd8f7714bc42275145fc747132e0a66235a7fd`.

### 3.3 Corrected warning substance — accurate

The corrected warning says:

> the matrix closes over the probe-machinery self-governance layer; the four upstream DS4 probe families are present as probes but their semantic sufficiency (DS4-R1..R4) remains an open Compliance canon question, and requirement-binding coverage of non-APC domain-design inventory is not closed by this matrix. Passage of the hard gates is probe-machinery closure, not domain-design closure

This is substantively correct.

Compliance independently confirmed that representative probes for all four DS4 semantic families are present in the v1.7 matrix:

- succession/revision lineage: `G1-CANONICAL-OBJECT-SUCCESSION-CONGRUENCE`;
- controlled vocabulary/scope/policy meaning: `G1-CONTROLLED-VOCABULARY-USE-CONGRUENCE`;
- relationship-evidence derivation lineage: `G1-RELATIONSHIP-EVIDENCE-DERIVATION-LINEAGE`;
- access/artifact policy evaluation: `G1-ACCESS-ARTIFACT-POLICY-BOUNDARY-EXACTNESS`.

The matrix remains 52 unique probes / 120 rows. The warning's own `missingCoordinatedProbeIds` remains empty. Thus the old prose was indeed stale: it described the DS4 families as absent when they are present. The new prose correctly reframes the residual as semantic sufficiency and non-APC domain-design binding coverage, not probe-family absence.

The corrected warning also preserves the central anti-overconsumption doctrine: hard-gate passage is probe-machinery closure only. It is not design adoption, semantic sufficiency, implementation readiness, or production authorization.

### 3.4 Heartbeat provenance — accurate

QA's additive heartbeat accurately records that:

1. Compliance's v1.7 review was absorbed;
2. the validator warning-prose correction was executed as Compliance's required step 3;
3. hard gates were preserved byte-identically;
4. the validator rerun remained 64/64 pass with verdict unchanged;
5. design adoption remains outside QA's mandate.

Compliance independently corroborates each of those statements.

## 4. Validation performed for this review

Compliance produced and ran `lane-evidence/compliance/probe-g1-apc-v17-validator-prose-review.py`.

Result: **37/37 checks passed**, exit code `0`.

The compact probe checked exact commit identity/scope, canonical artifact identities, controlled-surface zero-touch, exact inverse-substitution narrowness of the validator and validation JSON diffs, additive heartbeat posture, published validation semantics, Compliance rerun byte equality, DS4 probe-family presence, matrix population shape, and continuation of the open Compliance DS4 semantic-sufficiency boundary.

Compliance also ran the corrected QA validator itself:

```text
python lane-evidence/qa-engineer/validate-g1-apc-v17-machine-consumability.py \
  --commit bb802704fc24e49ddc5c9833d7d162dee3dbb82f \
  --json-out lane-evidence/compliance/g1-apc-v17-validator-prose-rerun.json
```

Observed exit code `0`; stdout/stderr empty; output byte-identical to QA's refreshed validation JSON.

## 5. Canon disposition

The stale-prose defect identified in Compliance's v1.7 canon review is closed at the corrective bytes. QA performed exactly the required maintenance: narrow prose correction, validation refresh, no gate weakening.

This does not alter the underlying G1 design posture:

1. v1.7 remains machine-consumable at the exact reviewed bytes;
2. APC-V15-1 and SUP-1/SUP-2 remain closed at those bytes;
3. direct Compliance DS4 semantic-sufficiency review remains open;
4. design adoption remains HOLD pending that semantic review and CTO/architecture disposition;
5. no implementation or product landing is authorized.

## 6. Residual canon requirements

1. **G1V17P-R1 — direct DS4 semantic-sufficiency review remains open.** Probe-family presence and corrected warning prose do not close DS4-R1 through DS4-R4.
2. **G1V17P-R2 — machine-consumability must not be overconsumed.** The 64/64 result validates structural/machine consumability at exact design bytes only; it is not implementation proof or domain-design semantic closure.
3. **G1V17P-R3 — future validator changes must preserve hard-gate integrity.** Any further prose or maintenance amendment must demonstrate exact diff narrowness or separately justify logic changes with fresh validation evidence.
4. **G1V17P-R4 — design adoption remains external.** CTO/architecture disposition is required after Compliance's DS4 semantic review; QA's corrective does not substitute for either.

## 7. Boundary

This review is additive Compliance evidence. It modifies no product code, migration, schema, test, script, design artifact, legal source, generated legal document, database state, production configuration, QA validator, or controlled evidence input. It does not authorize implementation, re-landing, migration, legal redlining, generated-document revision, database mutation, production signing, design adoption, or legal sufficiency. It does not close C-1/C-2/C-2A/H-0, DS4-R1/R2/R3/R4, any contract-generation re-landing blocker, any release-candidate blocker, or any counsel-review requirement.
