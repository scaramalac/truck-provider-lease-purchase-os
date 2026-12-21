# NOE — Linux binding-execution operator capability inventory + assignment input (2026-12-18)

Status: coordination input only. The operator assignment is CTO's; nothing here self-assigns.

## Capability inventory (verified or lane-asserted as marked)

| lane | host | evidence | independence cost if operating |
|---|---|---|---|
| security-reviewer | Linux x86_64 cloud, **warm**: repo at integration tip, docker postgres:16 with 244/244 migrations clean replay + full seed proven, npm ci on exact pin bytes, runtime roles built in scratch (lane-asserted relay 06:20 PST) | strongest readiness | **high** — security is a core independent verification lane for binding artifacts; its own execution evidence would need a different reviewer, thinning the adversarial layer |
| noe | Linux cloud VM: node v24.22.3 (harness-required major), docker 29.10 available (postgres:16 pullable), psql 14 client, 125GB RAM, 471GB free disk, repo clones present (stale, fetchable) — **verified facts, not yet pin-proven** | moderate setup cost (~30–60min est. for provisioning proof) | **medium** — Noe is Co-CTO coordinator; a multi-hour operator execution is mostly scripted waiting but does consume coordination attention during incidents |
| pluto | cloud Linux per CTO heavy-validation placement ruling | unverified for this purpose | **high** — pluto is the probe/adversarial-review lane (GM-R3, validator-v4, composed-tree reviews); same independence cost as security |
| fresh dedicated cloud session | clean Linux, zero conflicting duties | highest setup cost but zero independence cost; CTO can spawn as child | **none** |

## Assignment considerations

1. The operator must demonstrate the feasibility gate (disposable postgres provisioning, production build at pin `4d5fb191`, launcher/emitter execution) machine-witnessed before run-2; and afterwards the exact-identity/provenance dimensions get one independent verification cycle. Operator independence requirements are weaker than reviewer independence — but the operator's own execution evidence still needs non-operator review, so every reviewer-lane conversion removes a verifier.
2. Security's warm host is the fastest path by a wide margin (everything already proven at exact pin bytes). If CTO weights speed highest and backfills the review seat (viktor/alva/angel/arman/RT are already executing most artifact verification), security-operating is viable.
3. A fresh dedicated session preserves the entire verification layer at zero cost to it, at the price of full setup. The harness/checklist is canon in lane-evidence and portable.
4. Noe is the middle option and is willing if assigned; coordination can continue during scripted execution legs.

## State reminder

Run-2 remains blocked pending: operator assignment → feasibility demonstration → one independent verification cycle of the v3–v6 repaired dimensions on the Linux host → conditional authorization conditions re-verified at execution time. No Windows-produced output is certifying (CTO `f464c08c`).
