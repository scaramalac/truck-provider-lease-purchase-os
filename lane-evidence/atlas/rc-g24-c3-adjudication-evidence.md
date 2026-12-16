# ATLAS evidence — C-3 adjudication implementation: RC-G24 manual UAT gate

Date: 2026-12-16
Artifact: `docs/phase12-rc-validation-plan.md` — new gate row RC-G24

## Adjudication implemented

CTO adjudication on cross-spec audit flag C-3: YES — manual UAT completion evidence becomes an explicit RC gate row. Rationale recorded in the gate row itself (owner standing directive): no phase completes on builds/automated tests alone — rendered-interface and complete-workflow verification is mandatory, and these scripts are exactly that verification.

**Correction (2026-12-16, Pat item-1 flag):** an earlier version of this evidence narrative attributed the phrase "the 49 execution-gate UAT scripts" to the gate-row rationale. That was inaccurate on two counts: (1) the gate row says "these scripts," not "the 49 execution-gate UAT scripts"; (2) 49 is the legal-document catalog count, not the UAT script count — the actual script count is 52 (15 global UAT-G00..G14 + 37 execution-gate EG-01..EG-37). The governed artifact `docs/phase12-rc-validation-plan.md` was always correct and required no edit; only this evidence narrative is corrected.

## Implementation details

1. **RC-G24 row added** to section-4 hard command gates after RC-G23:
   - Evidence: recorded execution evidence of `docs/phase11-execution-gate-uat-scripts.md` — 15 global scripts UAT-G00..G14 + 37 execution-gate scripts EG-01..EG-37 (52 total).
   - Gate nature per adjudication: evidence-presence plus disposition-validity, NOT re-execution.
   - Pass: every script has a recorded execution result pinned to exact RC commit (id, executor, timestamp, environment, object ids, verdict); failures fixed-and-re-executed on same commit or formally waived with named-authority written decision records (scope, rationale, expiry); verdict rollup carries required non-authorization wording.
   - Fail: missing evidence, wrong-commit pinning, undocumented failures, waivers without named authority, missing rollup, or overstrong verdict wording.
2. **Execution-order integration**: added sequencing paragraph after section-3 step list — freeze commit, execute UAT against exact commit during/after CI heavy validation, single-commit pinning across both evidence families, re-execution required if commit changes.
3. **Section-10 checklist**: added RC-G24 evidence-package verification row enumerating the 52 scripts and disposition-validity requirements.
4. Closes cross-spec audit flag F-3/C-3.

## Honest notes

- RC-G24 is the only manual-evidence gate in the table; it cannot be CI-produced and is explicitly sequenced as parallel manual work pinned to the same commit. This is a deliberate design consequence of the owner directive, not a defect.
- The gate validates evidence presence and disposition validity; it does not itself verify UAT executor competence or environment fidelity beyond what the evidence records attest — the reviewer checklist verification is the control.
