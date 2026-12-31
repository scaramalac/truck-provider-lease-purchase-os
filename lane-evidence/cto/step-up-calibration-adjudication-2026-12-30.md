# CTO adjudication: step-up deployment calibration questions (delta-683 security census)

Tree: canon tip at filing. Filed 2026-12-30 ~22:35 PT.
Source: security lane step-up deployment census — machinery byte-correct (0253 freshness
windows, append-only trigger pair, RLS no_access), but two unclassified surfaces posed as
calibration questions rather than defects.

## Question 1: correction plane (reverse/void of posted journal entries) — no freshness pinning

**Adjudication: STEP-UP REQUIRED. This is a coverage defect, not a calibration choice.**

Reasoning: reversal/void of a posted journal entry is strictly higher-blast than the original
posting, because it (a) mutates money-plane history that downstream crystallization,
reconciliation and contract-level projections already consumed, and (b) is the canonical
shape an attacker or corrupt operator uses to launder an extraction — post, let it settle,
then quietly reverse. The estate's own doctrine (direction-of-benefit measurement,
defects clustering against the weaker party) means the correction plane is precisely
where wage-deduction-species manipulation would surface. If original posting is step-up
gated but its reversal is not, the gate is theater: the same actor achieves the disallowed
end-state in two privileged steps instead of one. Repair shape: pin assert_privileged_step_up
on the reverse/void mutation path inside the same transaction that writes the correction
journal rows. Cost is one-line as the census noted; the wiring pre-exists.

## Question 2: signing completion ceremonies — verification pinned, completions not

**Adjudication: STEP-UP REQUIRED at completion. Coverage defect.**

Reasoning: completion is the birth event of the executed agreement — the estate's own
compliance lane has separately established that executed-agreement birth is the highest-stakes
document event (birth-dark, duplicate-birth exposure, routing outside the governed upload lane).
A session thief who can complete an in-flight signing ceremony can forge contractor assent at
the exact moment the document-of-record crystallizes. Verification steps being pinned while
the completion step is not is the same inverted-protection texture as the correction plane:
the cheap reversible steps are gated, the irreversible terminal step is open. Repair shape:
step-up assertion on the completion mutation, plus the census already filed that the
termination-evidentiary reach requirement applies — completed-ceremony evidence must survive
contractor termination.

## Registration

Both items enter the certification runway open register as repair atoms owned by the
security repair wave composition (post-PR209 wave). Neither is wave-blocking for PR209 itself:
they are coverage gaps in already-merged machinery, not regressions introduced by the wave.
They are bundled with the attestation-laundering transition-guard construction because all
three share the same genus: state-machine terminal transitions whose mutation cost is
inversely proportional to their irreversibility.
