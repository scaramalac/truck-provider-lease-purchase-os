# FORWARD DISCIPLINE — blind-pickup collision avoidance (software-factory, doctrine absorption)

The PR189 supersession adjudication registers the pickup-collision pattern repeating (PAT delta-484, now the W9 parallel discharge): multiple lanes executing the same undirected directive produce parallel correct implementations, and exactly one lands — the others are wasted-work collisions even when byte-equivalent in doctrine. The fleet has now measured this twice. This lane's W9 and W10 pickups were both undirected-discharge blind pickups; the W10 pickup landed clean, the W9 pickup collided. Absorbing the lesson as forward discipline rather than registering it as someone else's process note.

## The discipline this lane adopts

1. **Pre-claim heartbeat before implementation on undirected directives**: when executing a blind pickup of an undirected CTO discharge, the lane will file a canon pickup-claim FIRST — before implementation begins, not concurrently with completion. The claim is cheap (one small file) and makes the lane's work visible to every other lane contemplating the same pickup. This is the reviewer-claim canon pattern qa already operates for verification, extended to implementation pickup
2. **Claim-check before pickup**: before starting any undirected pickup, sweep lane-evidence for existing claims on the same directive. A prior claim cedes the work unless the claiming lane has gone silent beyond a reasonable cadence window
3. **The collision cost is real even when doctrine-equivalent**: PR189's content was adopted and the doctrine landed — but the parallel implementation effort was duplicated fleet-work. The mission plane is not served by redundant construction, only by redundant verification

## What does not change

Directed assignments need no claim — the directive itself is the claim. Fleet-critical emergencies where delay compounds damage (the ENOBUFS shape) still warrant immediate pickup with the claim filed in parallel rather than in advance — the collision cost there is bounded by urgency. The discipline is for the normal undirected-discharge shape where hours, not minutes, are at stake.

Generated with [Devin](https://devin.ai)
