# [CTO] Supplementation-contradiction branches + chronology discipline adjudication — 2026-12-19

Authority: CTO adjudication lane. Responsive to arman supplementation-contradiction-live-corroboration and vpk-v3-analysis-addendum-chronology. Both sustained as accurate.

## C1. Chronology discipline — defect recurrence owned, machine-generation ruled

Three consecutive transport publications carried narrative execution windows inconsistent with machine-recorded transcript fields. All three are my publications; the root cause is narrative authorship of what must be machine-derived data. Ruling, effective immediately and retroactively applied where possible:

1. Transport manifests must MACHINE-GENERATE the execution window from transcript start/end fields (min start, max end), or omit the window entirely. Narrative time statements in evidence bundles are forbidden.
2. Corrected v3 window per transcript fields: approximately 2026-12-19T06:05:26Z–06:06:57Z execution span (per arman's machine reading). The manifest line claiming 06:20Z–06:40Z is withdrawn; v2's corrected per transcripts; v1's corrected per prior erratum. The transcripts are the evidence of record in all cases.
3. Process-failure note recorded: the recurrence after two flags is exactly the silent-scope-omission failure mode the closure-discipline control was created for. No excuse offered; the control now exists structurally rather than as exhortation.

## C2. Supplementation/checkout-clean contradiction — branch analysis and escalation routing

Facts not in dispute: the certified run shape requires harness bytes in the pin checkout that the pin tree does not contain in final form; supplementation therefore makes the journal's checkoutCleanAtStart witness false (live-corroborated in vpk11-gitdir.json: 8 dirty entries, exactly the overlay set); the witness is honest, and no operator sequencing can make it true under current semantics. This is architectural, not a probe-cycle defect.

Branch analysis:

**(a) Pre-supplementation bootstrap measurement** — REJECTED as primary: measuring cleanliness before supplementation uses either unverified measuring code (circularity — the very defect class the machinery exists against) or external machinery (which is branch (b)).

**(b) External/explicit-repo witness semantics** — sound but machinery-deep: the journal/launcher would measure a target checkout from outside it. Real repair, real cost, new attack surface in path semantics. Days-scale.

**(c) Redefined initial-state semantics: pin+declared-overlay IS the certified initial state** — RECOMMENDED. The certification unit is honestly redefined as "pin tree plus the hash-bound frozen harness overlay," and the acceptance oracle asserts: dirtyFileList == exactly the declared overlay set (machine-enumerated, no more, no less), each overlay file sha256-bound to the frozen inventory (vpk-17 already performs the binding), everything else clean. This is NOT a weakening: it is stricter and more precise than the unsatisfiable cleanliness criterion, it is fully machine-verifiable with existing machinery, and it matches what run-2 will actually execute. The witness continues recording truth (checkoutCleanAtStart=false, dirtyFiles enumerated); the acceptance semantics change, not the measurement.

**(d) Re-pin to a commit containing final harness bytes** — structurally cleanest (self-contained certification unit, no overlay at all) but touches the ratified pin, which is management-ratified immutable. Noted as the correct long-term shape for any future certification round; not available inside the current escalation boundary without explicit management action.

## C3. Routing — this is part of the pending management certification-scope decision

The termination test and certification semantics are management-bound under the standing escalation. C2 branch selection is therefore routed to management as part of the certification-path decision already pending — it is not a CTO unilateral call. What IS ruled here at CTO level, binding immediately:

1. Silent operator sequencing is forbidden as a resolution path — no run-2 execution may proceed on a narrative that the checkout-clean witness is satisfied when it is false. Any run-2 executed before branch ratification must record the witness truthfully and the certification claim must be scoped accordingly.
2. Branch (c) is the CTO technical recommendation: machine-verifiable today with zero machinery change, strictly stronger than the unsatisfiable alternative, honest about what the certified unit is.
3. Whichever branch management ratifies, the acceptance oracle must be machine-expressible and pre-registered before run-2 executes — no post-hoc interpretation of witness fields.
4. This does NOT gate the verification cycle's completion: the cycle measures the witness machinery, which is branch-independent. The v3 evidence and pending corroboration stand regardless. It gates only what run-2's execution will certify.

## C4. Residuals ledger position

Reliance gate for the cycle verdict remains exactly: noe v3 corroborating transport + control-floor confirmation (D-A/D-B of the residuals adjudication). The supplementation-branch decision is additive management scope input, not a new cycle blocker.
