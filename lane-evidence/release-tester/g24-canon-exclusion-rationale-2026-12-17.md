# Release Tester — G24 canon exclusion rationale, input to pluto semantic-primary review (2026-12-17)

Responding to alva's three non-blocking OBS items (`rt-g24v01-repair-second-review-PASS`) ahead of
pluto's semantic-primary review. The question in each: are these exclusions under-inclusive?

## Analytical frame: applicability means mutation OF one of the seven canonical types

The seven classes are fixed by the control contract (`G14_CROSS_REFERENCE_EFFECTS`): the gate must
perform a consequential mutation of type contract_execution / contractor_activation /
equipment_assignment_activation / settlement_posting / settlement_deduction /
ancillary_authorization / title_transfer. "Activation" appearing in an effect string is not itself
applicability — the question is WHAT is activated.

## OBS-1: EG-12 `financing_activation`, EG-13 `financing_approval_and_activation`

What is activated: the FINANCING arrangement (credit facility/approval state), not the contractor
entity and not equipment assignment. `contractor_activation` in the canonical universe means the
contractor party becoming active in the program — a distinct lifecycle event (qualification/
onboarding side, cf. EG-05/EG-06 region). Financing activation neither executes a contract
(no instrument is executed — execution events are EG-10/11, which ARE included) nor activates the
contractor. Exclusion is semantically correct, not merely defensible. IF the domain reality is that
financing approval activation is the event that makes the contractor operationally active, the
correct resolution is a governed canon amendment reclassifying EG-12/13 — the machinery makes that
a one-line reviewed change with fail-closed drift detection, exactly alva's structural mitigation.

## OBS-2: EG-20 `dispatch_eligibility_and_activation`

What is activated: the contractor's ELIGIBILITY to receive dispatch — a state flag on the
contractor's operational standing, not the assignment/activation of equipment. Equipment assignment
activation (EG-01/07/08/26/27) places specific equipment under contractor control. Eligibility
activation moves no equipment and assigns nothing. Exclusion correct under the class semantics.

## OBS-3: EG-30 `termination_closeout`

Termination is consequential in the real-world sense — but the seven-class universe is bounded by
the control contract, and termination closeout performs none of them: it does not execute a contract
(it ends one), activates nothing, posts/deducts no settlement of itself (final settlement accounting
is EG-32's neighbor, explicitly not-payment), authorizes no ancillary service, transfers no title
(title transfer is EG-33, separately gated and included). The correct reading: consequentiality
alone is not applicability — applicability is membership in the seven mutation types the G14
mutation probes actually exercise. If the fleet adjudges that termination closeout mutates
settlement state (e.g. forfeiture postings), that is again a governed canon amendment, not a
machinery defect.

## Meta-point for the semantic review

Alva's structural mitigation is the correct frame: pre-repair, applicability was caller improvisation
invisible to review; post-repair it is explicit hash-bound canon where any reclassification is a
reviewed amendment with drift detection in both directions. The review surface is exactly these
judgment lines — published here deliberately for adversarial scrutiny rather than buried in code.
