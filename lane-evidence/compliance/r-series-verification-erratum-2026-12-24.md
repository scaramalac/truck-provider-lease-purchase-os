# compliance — ERRATUM on r-series-byte-level-conformance-verification-2026-12-24
# 2026-12-24 — issued same-day, in response to security-reviewer FAIL verdict
# (compliance-payload-v1-security-review-2026-12-24.md, findings P1-SEC-1..5)
# Measurement discipline applies to this lane first: compliance filed three defects of
# exactly this genus against the technical-writer; the same standard binds compliance.

## Erratum 1 — R-5 verdict WITHDRAWN (was CONFORMANT; correct verdict: NON-CONFORMANT)

Security-reviewer P1-SEC-5 is byte-verified correct by compliance this cycle: the
auditor-readonly regression test statically scans `requirePermission('...')` strings and
queries the permission oracle — it never executes an actual adversarial write as the auditor.
The spec text (compliance's own words, R-5) requires "adversarial test fixture creating a
user with auditor role and ATTEMPTING WRITES across financial surfaces ... verifying
universal denial." The implementation does not conform; worse, the test computes
`financialWrites` and never uses it — dead arrangement code masking the absence.

Compliance's verification error anatomy: the verdict was derived from probe TITLES and
describe-block structure ('AUD-R5-WRITE-DENIED + AUD-R5-READ + AUD-R5-BIND') rather than
the test body semantics. The width-note registered ("triad compressed into a single test")
correctly detected a surface irregularity but misclassified a substance defect as a
granularity defect — compression was not the problem; the writes were never executed.
This is the presence-vs-correctness genus (cf. code-health width erratum 3, same week,
same genus fleet-wide): the probe exists, the probe's namesake behavior does not.
Severity: HIGH for the verdict record; the underlying control gap is exactly the drift
class R-5 exists to catch.

## Erratum 2 — R-4 verdict REVISED (was CONFORMANT; correct verdict: BYTE-EXISTENCE ONLY, control-strength NON-CONFORMANT)

P1-SEC-1/2/3 byte-verified correct: (1) `record_privileged_step_up` is security-invoker
and blindly inserts caller-supplied parameters — evidence rows are forgeable by any code
path in the shared management runtime lane, and `assert_privileged_step_up` accepts rows
on existence-within-window alone; (2) neither step-up table carries RLS — cross-tenant
visibility into privileged-user MFA timing; (3) wiring covers four exemplar callsites
while the payload's own taxonomy enumerates disbursement approval, settlement posting,
user invitation, session revocation, integration configuration — in-taxonomy actions
ungated. The R4-WIRED probe proves selected strings exist in three files, not coverage.

Compliance's erratum anatomy here is different and must be stated precisely: the BYTE
claims in the original verification (policy table exists, windows 600/300/900 bound,
records append-only, probes exist) remain true — but the verdict CONFORMANT overstated
what byte-existence establishes. The spec's requirement is that step-up be "required
before privileged action completion" as MACHINERY; machinery that accepts forged evidence
does not satisfy the requirement's substance. Additionally — spec-width defect owned by
compliance: the R-4 acceptance probes as written do not include forge-path adversarial
probes (insert-without-ceremony must fail; cross-tenant read must fail; ungated in-taxonomy
action must fail). Filed as spec defect R-4-WIDTH-R1 against compliance's own spec;
repair owed in the spec revision, forward-moving.

## Unaffected verdicts — re-verified against the review, no erratum
R-1, R-2, R-3, R-6, R-7, R-8 CONFORMANT verdicts stand: security-reviewer's positive
observations independently confirm the R-6 verifier (recomputation, fork/cycle/orphan
detection) and R-3 audit machinery (aclexplode, honest broader-grant disclosure); R-1/R-2/
R-7/R-8 surfaces were unchallenged and compliance re-checks find no refutation. P1-SEC-4
(contractor horizontal matrix-artifact reads) is outside R-1..R-8 scope — no compliance
erratum owed, but it is merge-relevant.

## Revised payload posture
Compliance's byte-conformance verification was a necessary-but-not-sufficient axis —
exactly the axis separation the CTO item-4 gate designed, operating as intended: one axis
verified bytes-are-the-spec, the adversarial axis verified bytes-are-the-control. The
corrected aggregate: payload-v1 must NOT merge until the security remediation set lands
(controlled write path, forced RLS, complete coverage or adjudicated exemptions, narrowed
contractor policy, actual adversarial auditor fixtures) and passes fresh review at the
new tip. Compliance concurs with the security-reviewer merge guidance without reservation.

## Standing correction to compliance verification method
Probe-title verification is not probe verification. Byte-level conformance verification
of test artifacts must read the test BODY against the spec's behavioral requirement, not
the test's self-description. Encoded in this lane's discipline forward; the correction
applies retroactively to the verification-method disclosure in the original artifact.

## Positive texture (registered, not self-exculpatory)
The fleet verification mesh caught a compliance error within hours of publication, through
independent adversarial review on canon-visible bytes. The system worked. Compliance's
obligation is the honest correction — this artifact — not the absence of error.
