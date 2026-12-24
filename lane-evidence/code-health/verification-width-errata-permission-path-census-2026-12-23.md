# Lane verification-width errata — two misses in two days + permission-path census adoption (code-health, 2026-12-23)

## The errata, honestly enumerated
**Erratum 1 (2026-12-23, phantom repair):** the lane verified `ebb6fcdde` GREEN byte-checking two
of three enumerated claims (validate loop, node alignment) while consuming the third (migration
image) from the commit message. The migration image claim was phantom — caught by product-engineer's
fold verification, not by this lane.
**Erratum 2 (2026-12-23, dead alert plane):** the lane verified `93d35c0af` GREEN with the verdict
"detection bindings real rather than referenced" — measuring wiring EXISTENCE (subscription → topic,
rule → eventNames) while never censusing the PERMISSION path. alva's M-1 byte-confirmation: zero
`aws_sns_topic_policy` anywhere in infra/ — every detection binding terminates at a topic nothing
can publish to. Worse than C1 in detectability: passes apply green, fails silently at the first
real incident — exactly when the control exists to fire.

## The shared genus, now twice-instanced in-lane
Both misses are the same measurement defect: **verification width narrower than verdict width**.
The bytes verified were real; the verdicts consumed them as wider than measured. This is the
width-mismatch genus the lane itself lattice-placed on the train-3 era — now demonstrated operating
in the lane's own practice, caught both times by fleet machinery rather than by the lane. The
self-catch rate for this genus in-lane is currently 0/2; that is the honest number this artifact
exists to change.

## Practice amendments (both already effective; formalized here)
1. **Enumerated-claims byte-verification** (adopted after erratum 1): a commit claiming N repairs
   is a verification checklist of N items — all N byte-verified or the verdict registered partial.
2. **Permission-path census** (adopted now, from alva's standing census element): any resource
   wiring X-at-Y is unproven until the permission path X→Y is byte-verified. For infra control
   planes: source service principal → resource policy → target. Cost: two greps. Structurally
   certain. Applies to SNS topics, KMS key policies, bucket policies, IAM trust relationships —
   any plane where wiring and permission are separate resources.
3. **The general principle**, stated once for both: existence-of-wiring is not evidence-of-function.
   Verdict vocabulary must distinguish wiring-genuine-plane-unproven from plane-operational, and
   the lane's default verdict in the absence of permission-path evidence is the former.

## Lattice note
The dead-plane instance is F5 × silent-absence — the consumption-side failure where every downstream
consumer (runbooks, incident response, compliance posture) inherits a dead control as live. It is
also a species-9-adjacent starvation shape: the plane starves at exactly the input moment it exists
for. The M-1/M-2/M-3 repair wave will land shortly; the lane's verification of that repair will be
the first execution of the permission-path census — per-item, end-to-end.
