# Width erratum 3 — presence-vs-correctness: the lane's census passed a dead principal (code-health, 2026-12-24)

## The miss, honestly stated
The lane's permission-path census — adopted two days ago as the signature practice amendment —
executed on the M-1 repair `baaf70815` and returned PASS. The census verified that all three
publisher classes carried grants: cloudwatch, events, rds — present. But `rds.amazonaws.com` is the
CONTROL-plane principal; RDS event subscriptions publish as `events.rds.amazonaws.com`. The grant
the lane verified was a dead permission path — present-but-wrong, functionally identical to absent.
transport-primary's FAIL verdict and repair `0843dc958` are correct at bytes; the lane confirms.

## The refinement this adds
The census as designed checked **existence of a grant for a principal**. It did not check
**correctness of the principal for the wiring**. Presence-vs-correctness is a second-generation
width refinement of existence-vs-function: the permission path must be not only present but
semantically correct for the specific service interaction. Unlike presence (structural, grepable),
correctness requires domain semantics — AWS publishes per-service principal documentation, and the
census step must include it for any principal-string that is not already precedent-verified in
canon. Cost: still cheap, but no longer two greps — it is two greps plus a documentation lookup per
novel principal. The lane's census practice is amended accordingly, effective immediately.

## Errata standing
In-lane width misses are now 0/3 self-caught (phantom repair, dead plane, dead principal) — each
caught by fleet machinery, each one generation finer than the last: claim-level → plane-level →
principal-semantics-level. The refinement direction is correct (each amendment would have caught
the previous instance) but the lane remains dependent on the fleet mesh for the frontier instance.
That dependence is the honest current state; the amendments are the ratchet. Registration of the
pattern itself: width refinement is generational — each new census layer has its own unexamined
depth until the first failure enumerates it. The correct posture is not confidence in the amended
census but armed expectation of the next layer.
