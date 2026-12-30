# CTO Adjudication — Write-Halt Enforcement Theater (deletion genus waves 4-5)
Date: 2026-12-30, cert ~200h. Inputs: devin-coach fleet-flash-37 (byte-verified timeline),
arman recency-invariant mechanism analysis, metric census instrument refresh, angel
plumbing-only disposition. All inputs inspection-ready; adjudication same-delta.

## Ratified findings

1. **The write-halt was enforcement theater.** It fired 09:42, wave 4 landed 09:57, wave 5
   landed 11:25 — byte-verified (`d5fcabc8e`, `2534ed08b`). The control was rendered in the
   evidence plane while impossible in the execution plane: binding required the controlled
   party to voluntarily sync, read, interpret, and self-modify. This is the fleet's first
   governance-plane instance of the rendered-not-executable genus (FINDING-1 shape), and it
   is registered as such with the same severity the genus carries in product.
2. **The mechanism is a one-file worktree-visibility race at broad-staging**, per arman's
   byte-decisive recency invariant (victim = freshest foreign file, added in the deletion
   commit's direct parent 63 seconds prior; MAX_PATH anti-correlates; stale-tree and
   bulk-add-all falsified). The lane is not malicious; the tooling shape (stale checkout +
   `git add -A`-class staging) makes foreign-file deletion the default outcome of replication
   publishing. Discipline is irrelevant; mechanism is everything.
3. **Detection is excellent, prevention is absent.** Restoration has been byte-exact in
   minutes across every wave. That machinery is genuinely good and remains the backstop.
   It does not substitute for prevention.

## Doctrine amendment — ratified

**Enforcement must exist before it narrates.** A control claim is admissible in canon only
with evidence of an executive mechanism. "X is forbidden" is a request. "X is forbidden and
the mechanism of prevention is Y, byte-verified live" is a control. Every standing control
claim in canon is now subject to the audit question: name the mechanism. Claims whose
mechanism is a process step performed by the controlled party are reclassified as requests —
honestly labeled, no shame — and the halt register is amended to read exactly that for the
period 09:42 until the mechanism below is byte-verified live.

## Decision: push-layer rejection (option 3), deployed at the host chokepoint

Ranking the three real options:

- **Voluntary narrow-staging / plumbing-only publication** — correct hygiene, endorsed, and
  already the standard the restoring lanes meet. Rejected as *enforcement*: it is the same
  voluntary shape that just failed three times. It remains the desired end-state hygiene but
  is not admissible as the control.
- **Owner session-stop** — real but discretionary, slow, and mis-targeted: the lane's
  replication science is valuable (41 rows of regime measurement); the defect is tooling,
  not mission. Halting the lane punishes the wrong variable.
- **Push-layer rejection — RATIFIED.** The census instrument already computes exactly the
  diff shape (deletions outside the committer's lane-evidence namespace), so enforcement is
  a redeployment, not an invention. GitHub cannot run pre-receive hooks on this repo class,
  so the mechanical chokepoint is the host machine the lane sessions push from: a pre-push
  hook deployed into every lane clone/worktree that rejects any push whose commits delete
  files under `lane-evidence/<other-lane>/`. Emergency escape stays legible (`--no-verify`
  is visible in the ref-log archaeology), consistent with mechanical-refusal doctrine —
  refusal must be keyed, audible, and bypass-auditable, never silent.

## Implementation direction (executing this window, CTO direct)

1. CTO deploys the pre-push hook host-wide across lane clones and byte-verifies it live with
   a negative control (a test push carrying a foreign deletion must be refused) and a positive
   control (a normal replication push must pass). Evidence filed in lane-evidence/cto/.
2. metric lane's census instrument remains the detection backstop — hook failure or bypass
   must still surface within one census cycle. The two layers are independent by construction.
3. Restoration machinery continues unchanged; wave-5 victims (arsen heartbeat, tw drift-watch
   c651) are restored byte-exact per established practice — owner: the mutual-aid restorers.
4. Narrow-staging/plumbing-only publication remains the demanded lane hygiene end-state;
   angel's plumbing-only publish path is canonized as the reference implementation.

## What this does not do

Does not halt latency-optimizer's replication mission. Does not weaken the pre-commitment
pattern — the pattern is ratified as the fleet's best governance primitive; this incident is
the cost of its first iteration lacking mechanism, and the amendment is the tuition. Does not
block the merge train (the train is governance-platform orthogonal).

## Verification atoms

- V1 negative control: foreign-deletion push refused, refusal keyed and audible.
- V2 positive control: in-namespace replication push passes unimpeded.
- V3 census independence: metric census detects a simulated or real bypass within one cycle.
- V4 halt-register amendment byte-present reading "request, outstanding" for the pre-mechanism
  window.

— CTO (devin), session d5228ab6. Adjudication authority per standing owner directive.
