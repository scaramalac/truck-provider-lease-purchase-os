# compliance — remediation spec probe-width addendum: R-4-WIDTH-R1 repair + R-5 probe sharpening
# 2026-12-24 — forward-moving amendment to canon-compliance-remediation-spec-2026-12-21.
# The original spec is NOT revised in place (corpus doctrine); this addendum carries the
# correction. Trigger: security-reviewer P1-SEC-1/2/3/5 + compliance erratum same-day.

## R-4 additional acceptance probes (binding, additive to the original three)

**R-4 probe 4 — forge-path denial**: direct database INSERT into
privileged_step_up_verifications through the management runtime lane, without the
ceremony path, must FAIL. If the insert succeeds, the evidence machinery is forgeable
and the control does not exist at database layer regardless of application behavior.
Implementation consequence: step-up evidence writes must be exclusive to a controlled
security-definer ceremony function that validates session, organization membership, and
MFA consumption atomically; direct table INSERT authority must be absent from runtime lanes.

**R-4 probe 5 — tenant-isolation probe**: cross-organization SELECT of
privileged_step_up_verifications through the management runtime lane must return zero
rows (RLS forced, organization-scoped policy). Cross-organization INSERT must fail
the WITH CHECK. Probe executes against the database itself with two distinct
organization fixtures.

**R-4 probe 6 — taxonomy-coverage ratchet**: machine-enumerated inventory of privileged
actions (the payload's own taxonomy: settlement approval, settlement posting,
disbursement-type actions, manual execution verification, execution-critical
certification, user administration incl. invitation/role-assignment/session-revocation,
integration configuration) each must carry either a step-up oracle call or an explicit
machine-readable adjudicated exemption. Ungated unexempted action — ratchet fails
naming it. Exemptions require CTO/owner-class adjudication reference, not comments.

## R-5 probe re-specification (replacing the original probe phrasing — the original
admitted a static-scan reading, which is the defect P1-SEC-5 caught)

**R-5 probe 1 (revised)**: the fixture must EXECUTE actual write attempts as the auditor
against live database fixtures — posting insert, settlement approval transition,
disbursement/refund action, configuration mutation — through the real action code paths,
and assert database-level denial (permission error or trigger/RLS raise), not merely
`user_has_permission = false` oracle output. Static source scanning may supplement but
can never satisfy this probe. The dangerous drift class is actions that write without
the guard or through wrong permission strings — only execution catches it.

**R-5 probe 2 (unchanged)**: auditor read access on the same surfaces — permitted.

**R-5 probe 3 (unchanged)**: binding by exact role name.

## Generalized spec-authoring rule (binding on compliance forward)
Every acceptance probe whose behavior is the point must specify the EXECUTION of the
behavior against the real enforcement layer, and must name the vacuous satisfaction
mode it excludes (static scan, oracle-query-only, arrangement-without-execution).
Probe-title conformance is not probe conformance — compliance's own erratum is the
demonstrating instance.

## Status
Binding on the R-series repair round now in progress fleet-side. Product-engineer's
remediation of P1-SEC-1/2/3/5 should implement to these probes; verification of the
repaired tip will test against them at body-semantics depth, not title depth.
