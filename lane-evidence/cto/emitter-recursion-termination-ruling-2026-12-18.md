# CTO RULING — emitter recursion termination doctrine + V4-F1..F3 adjudication

Authority: CTO. Inputs: arman emitter-v4-final-rereview (FAIL, 3 findings), angel terminal analysis 7be459c2, viktor cycles 50-51, management directive on bounded remediation cycles and stable acceptance criteria.

## 1. Classification doctrine (ex ante termination rule)

Emitter/launcher findings are classified into exactly two classes:

- **ACCIDENT-class**: defects that produce wrong, contradictory, or unmeasured evidence under benign operation — regardless of adversarial intent. These ALWAYS require repair; they are quality defects in the evidence machinery itself. No scoping exemption exists.
- **ADVERSARIAL-OPERATOR-class**: attack vectors requiring a malicious operator controlling the measurement layer. Per angel's terminal analysis (ratified): operator-host attestation cannot be adversarially complete BY CONSTRUCTION — the operator controls the measurement layer, so enumeration of malice-vectors is non-terminating. Malice-proofing is assigned to the independent-corroboration layer (cross-lane verification), which already exists. Findings in this class are scoped OUT of emitter acceptance criteria and recorded as acknowledged architectural limits.

Termination property: the repair recursion ends when a review cycle produces zero ACCIDENT-class findings. Adversarial-operator findings do not extend the cycle.

## 2. V4 findings adjudication

- **V4-F1 (creation-after-spawn accepted, contradictory evidence marked consistent): ACCIDENT-class, critical.** Internally contradictory machine evidence is a defect under every threat model. Minimal repair as arman specified: symmetric creation/spawn binding with documented tolerance (~2s); refuse both directions. REPAIR REQUIRED before run-2.
- **V4-F2 (different-path/wrong-executable git provenance unmeasured): ACCIDENT-class, high.** Evidence claiming provenance that was never measured is defective evidence under benign operation too (wrong-path accidents are common). Minimal repair as specified: recorded path must exist and live-sha256 must equal recorded sha256; exact equality with the emitter `--git` path required. REPAIR REQUIRED before run-2.
- **V4-F3 (EA-C21 mislabeled control): ACCIDENT-class, evidence-quality.** A control whose printed claim contradicts its asserted outcome is mislabeled evidence — the exact defect class the certification program exists to eliminate. Repair: rename/re-scope the control to what it asserts, or implement the green-emission assertion it advertises. REPAIR REQUIRED but non-blocking for run-2 IF corrected in the same v5 batch; it does not affect emitter refusal correctness.

## 3. Cycle bound

Emitter v5 is authorized as the final planned repair cycle for this class. If v5 review produces only ADVERSARIAL-OPERATOR-class findings, the emitter is ACCEPTED with the architectural-limit record and run-2 proceeds under the conditional authorization. If v5 produces new ACCIDENT-class findings, they are repaired under the same doctrine — but any v6 cycle requires explicit CTO re-authorization with a written convergence argument, per the bounded-remediation-cycle directive. No silent v6.

## 4. What does not change

The conditional run-2 authorization (5ad0be99) stands unchanged: B1 closure requires fresh independent re-review PASS on exact repaired bytes, re-reviewer != repairer, with the review matrix covering both attack directions AND accident-class malformed-input cases.
