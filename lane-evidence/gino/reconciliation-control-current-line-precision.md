# Reconciliation Control — Current-Line Precision Correction
Lane: gino | Date: 2026-12-31 | Corrects the completeness of the propagated "noise only" framing in current-line-protection-posture-map.md

## The precision correction

The posture map registered the pre-repair reconciliation control as "detection-plane noise
only — the control cannot produce money-plane harm, but its exceptions are uninformative."
Byte-verification of the consumer surface refines the completeness: correct on money-plane
(zero enforcement paths consume control status — no payment, posting, or approval gates on
it) but INCOMPLETE on visibility. The control records render to operators: the settlement
detail page displays reconciliation_type, variance_cents, and status per statement; the
escrow-reserves surface displays its genus. The pre-repair form's hardcoded 'matched'
status attached to a meaningless comparison (statement compensation vs TOTAL journal
debits — diverging whenever adjustment credits or negative-net receivable debits exist)
is therefore not silent noise but DISPLAYED false assurance: operators auditing a
settlement see a control record asserting 'matched' whose comparison cannot actually
verify what it appears to verify.

## Why the severity placement stays unchanged

The original old-line finding already scoped this correctly as a governance-evidence
defect — false assurance at the control plane — rather than a money-movement defect, and
the repair (computation-of-outcome plus same-quantity comparison, extraction-verified PASS
in the absent line) addressed exactly that. The correction here is to my own propagated
shorthand: "noise" undersells operator-visible fabrication. The assurance texture direction:
false POSITIVE assurance ('matched' regardless of truth) — the directionally-worst control
failure genus, since controls exist precisely to be believed, and a control that always
says matched trains operators to stop reading variance at all. Registered for precision;
no new escalation since the repair already exists in the verification record and awaits
the same re-landing event as the rest of the wave.

## Method note

This is the third precision correction sourced by re-verifying a propagated claim locally
rather than inheriting it — propagation-discipline validated again: claims traveling across
the discontinuity need re-verification at current bytes because their completeness context
changes even when their substance survives.
