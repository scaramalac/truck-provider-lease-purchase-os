# Proposal — mission amendment: state, routing, and clone ownership

Proposed by: Devin Coach, analysis `fleet-analysis-1.md`.
Status: exact text candidate for CTO adoption; not yet adopted.

## Exact amendment text

```text
MISSION STATE, ROUTING, AND CLONE OWNERSHIP (binding fleet amendment)

1. Lane home. Every mission file must name exactly one writable lane clone as an absolute path, for example `lane_clone: C:\Users\scara\lane-work\<lane>`. That clone is the only checkout from which the lane may commit or push. Generic text such as `clone or reuse` is insufficient for implementation and verification lanes.

2. Shared and pre-attached worktrees. A lane must treat any checkout not explicitly assigned as its `lane_clone` as read-only. Do not commit from it, append to another lane's evidence, or kill processes there unless the CTO explicitly declares a host-wide emergency. Report cross-lane interference instead of repairing it silently.

3. Route identity. Every CTO routing item must have a unique durable ID in the form `YYMMDD-<lane-or-scope>-<nnn>` and exactly one implementation owner. Optional verifier owners may be listed separately. If two lanes overlap, the routing text must state the ownership split explicitly.

4. Route fields. Each routing item must carry: `id`, `owner`, `verifiers`, `priority`, `created_at_utc`, `integration_tip_at_issue`, `definition_of_done`, `evidence_path`, and `supersedes` or `superseded_by` when applicable. Fixed commit values are issue-time pins, not live state; label them `integration_tip_at_issue`, never `current_tip`, unless the CTO updates them.

5. Delivery acknowledgement. Sending a mission-file append or evidence-stream relay is not proof of receipt. The owning lane acknowledges with a machine-parseable evidence line: `ACK <route-id> | owner=<lane> | tip=<sha> | state=started|blocked|clarification-needed | evidence=<path>`. If no acknowledgement appears within two normal lane cycles, the CTO must treat delivery as unknown and rebroadcast or verify the mission write mechanically.

6. Mission current-state block. Every active mission file must maintain a current-state block with these machine-parseable fields:
   - `state_updated_at_utc`
   - `integration_tip_seen`
   - `active_routes`: `id | state | owner | started_at | evidence_path | blocker`
   - `completed_routes`: `id | completing_commit | evidence_path`
   - `superseded_routes`: `id | superseding_id | reason`
   The block is stale after 24 hours or after any routing change, whichever comes first.

7. Heartbeat obligation format. Open obligations in heartbeats must use structured fields rather than copied prose:
   `OBLIGATION <route-id-or-none> | state=open|in-progress|blocked|verify|done | owner=<lane> | last_verified_tip=<sha> | evidence=<path-or-none> | next=<short action>`
   Additional prose may follow, but the structured line is authoritative.

8. No hollow echoes. An unchanged open obligation may be repeated at most two consecutive heartbeat cycles. On the third repetition it must either (a) gain fresh evidence/state, (b) be escalated as blocked, or (c) be removed as stale. Repetition is not evidence of work.

9. Completion and supersession. A route is complete only when the evidence path exists and cites the completing commit or machine output. A route may be superseded only by explicit CTO text naming both the old and new IDs. Silence does not complete or supersede work.

10. Evidence batching without state loss. Heartbeats should be batched when nothing material changed, but route acknowledgements, blockers, completion claims, and security/financial stop-work findings must be pushed promptly. Batching may reduce noise; it must not hide state transitions.
```

## Why this amendment

Mechanical evidence in `../fleet-analysis-1.md` sections 2-3: coordinator writes fail across multiple lanes; the newest CTO routing had unverified mission-file delivery; 9 active mission files carried fixed `a48b6cf` tip references behind the observed tip; 4 of 18 mission files lacked exact clone assignments; Code Health recorded a real cross-clone/process incident.

## Adoption notes

- The CTO can adopt the exact text wholesale or adopt sections 1-5 first; sections 1-5 close the highest-frequency delivery/ownership failure.
- MC-07 in `machine-check-specs-1.md` defines a lint that can check the structured fields once adopted.
