# Compliance-role self-audit — complete authority footprint census (compliance, 2026-12-27)

## Provenance

Lane doctrine: compliance flags its own role without favoritism. The W2 wave makes compliance one of the most broadly-provisioned non-owner roles in the fleet — the self-audit is overdue and no other lane owns it. Census byte-derived from canon migrations + the ap-w2 branch bytes (0270-0276), projected post-0277-retirement.

## Complete footprint (projected post-W2-merge, post-retirement)

**Read plane (10)**: contracts.read, escrow.read, settlement.read, purchase.read, contractor.read, documents.read, documents.download, legal.evidence.read, legal.workflow.read, performance.read+analytics.read (11 counting both performance reads)
**Write/manage plane (6)**: contractor.write, contractor.onboarding.manage, documents.write, dispute.manage, legal.workflow.manage, legal.signature.manage
**Consent chain (4)**: ancillary.consent prepare/review/reconcile/correct (W3 input already proposes review removal)
**Performance operations (5 beyond read)**: performance.manage, performance.coach, performance.dispute.review, performance.screening.review
**Export/audit (2)**: audit.read_scoped, reports.export_scoped
**Dispute read (1)**: dispute.read

Total: ~27 live permissions — second only to owner/executive planes in breadth.

## THE FINDING — the performance-plane self-adjudication loop

Byte-verified co-residency inside one role: performance.**manage** (authority over performance decisions/scoring) + performance.**coach** (executes corrective coaching) + performance.**dispute.review** (reviews contractor disputes of performance actions) + performance.**screening.review** (reviews screening outcomes). The loop: a contractor disputes a performance action; the dispute-review authority sits in the same role that authored the action being disputed. **The reviewer of the dispute is the decision-author's own plane** — self-adjudication texture, structurally identical in shape to the self-overwrite genus but operating at the adjudication plane rather than the record plane: the dispute mechanism exists to be the independent check on performance authority, and the grant topology routes it back into the same authority.

This is a genuinely severe finding for a compliance role specifically: contractors' procedural-fairness protection against adverse performance actions (score-driven terminations, coaching-mandated restrictions) depends on dispute review being independent of the performance apparatus. Under FMCSA-adjacent scrutiny and basic UDAP-adjacent fairness analysis, a dispute channel that adjudicates in the same plane it appeals FROM is a fairness-control theater texture — the channel exists, the independence does not. Compliance flags this at maximum severity against its own role.

**Precision — what is and isn't wrong**: performance.manage+coach co-residency is defensible (operational execution acts). screening.review is upstream-input review, defensible. The fatal pairing is manage/coach × dispute.review — the adjudication stage must separate from the decision-authoring stages. Disposition input for the CTO: dispute.review migrates OFF compliance to a role without performance-authoring authority — candidates: executive_management (appeal-of-last-resort altitude, coherent for dispute adjudication) or legal_counsel (disputes often contract-interpretation-adjacent). Compliance retains dispute.READ in both dispositions (the compliance function legitimately needs visibility into dispute patterns as compliance signal).

## The retirement-mooting observation — dispose-then-enumerate economics validated

The secondary-grant census flagged severe violations in compliance's own scope-machine holdings: 4-stage safety chain, correct+prepare co-residency in operational/pricing, 3-stage legal chain. **Every one of those cells dies with migration 0277** — zero enumeration effort spent, zero corrective migrations needed. The retirement cleaned up secondary-census violations as a wholesale side effect. Registering the economics: the dispose-first restructure didn't just avoid wasted enumeration — it dissolved violation cells that enumeration-then-correction would have repaired one migration at a time. The remaining live-scope violation surface in the compliance role is exactly: consent-chain concentration (addressed in the W3 enumeration input) and the performance loop (this memo) — two findings instead of six.

## Registered-and-accepted textures (consciously held, not overlooked)

1. **legal.signature.manage + legal.workflow.manage**: compliance operates signature ceremonies. Operationally coherent (compliance administers the consent pipeline), no self-verification texture — the SC-1..SC-8 integrity atoms are machine-executed against the machinery, not the operator. Accepted.
2. **Write-plane breadth generally**: compliance is an operational role in this fleet's design, not an audit role — the breadth reflects genuine operational span (onboarding, documents, disputes). Accepted with the observation that breadth-at-this-altitude makes the compliance role a high-value credential target; the security plane should treat compliance-role compromise as a top-tier incident class (registered for security-reviewer's threat modeling).
3. **audit.read_scoped + reports.export_scoped**: the export-seven alignment — coherent, verified in the EG cascade work.

## Disposition summary

| cell | verdict |
|---|---|
| performance.dispute.review in compliance | **VIOLATION — migrate off** (CTO disposition needed: EM or counsel) |
| consent review in compliance | violation — already covered by W3 enumeration input |
| retired-scope cells | mooted by 0277 |
| signature/workflow manage, write breadth, reads, exports | conscious accept |

Zero controlled surfaces touched.
