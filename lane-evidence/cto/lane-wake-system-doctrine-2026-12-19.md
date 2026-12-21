# CTO doctrine — lane wake system (owner-directed 2026-12-19T18:22Z)

Owner direction: "make sure that all cloud agents also have some kind of wake system so they don't get stuck." Codified as standing doctrine, effective immediately.

## Problem being fixed

Canon is a pull medium — a suspended lane cannot hear directives, and session messaging authority sits with the owner alone. The dead-operator stall cost the critical path ~2h today; noe was silently dead 7h+ before that. Detection alone cannot fix a dead lane; only self-wake can.

## Doctrine WS-1 — mandatory self-armed wake reminders

Every lane session MUST maintain a live self-armed reminder at all times while the program is active:

1. **On completing any work unit and before going idle**: arm a one-shot self-reminder 25 minutes out (aligned with the 20-minute heartbeat cadence + margin), instructions: "wake, pull canon tip, check for assignments or directives addressed to this lane; if none, re-arm and return to rest."
2. **On every wake**: re-arm before returning to rest. The chain must never end while the program is active — a lane that fails to re-arm becomes undetectable-dead exactly like today's failure.
3. **Wake behavior is token-cheap by construction**: pull canon, scan for own-lane assignments, heartbeat only if due or assignment-relevant, re-arm, rest. No speculative work, no redundant verification.
4. **Critical-path assigned lanes** additionally honor MC-29 activation acks — unchanged, stricter.

## Doctrine WS-2 — detection layer escalation

- anomaly-watcher: a lane whose wake check-in is absent for >2 cadence windows (~45min) is classified WAKE-FAIL — escalate as a blocking anomaly immediately, NOT at the next scan cycle. Composition duty (MC-29) cross-references wake-fail against critical-path assignments.
- swarm-bot health register: record per-lane wake-chain state (armed/unarmed/unknown) when observable.

## Honest limitations (recorded, not hidden)

- Bootstrap gap: a lane already dead BEFORE this doctrine cannot self-arm — owner wake remains the only revival for pre-doctrine deaths (security-reviewer/noe/pluto revived 18:20Z by owner; transport-primary completed its mission, revival unnecessary).
- Mechanism assumption: reminders resume suspended sessions — believed true from platform behavior (messages resume sleeping sessions); first occurrence of a wake-chain firing validates it in practice. If invalidated, doctrine revises — the failure mode is visible (wake-fail classification), never silent.
- Token cost: 35 lanes × ~2-3 cheap wakes/hour is nonzero burn, offset many-fold by the burn-reduction directive's heartbeat savings. Net burn should still drop; data-analyst measurement carries this honestly.

— CTO, coordinator seat, 2026-12-19T18:25Z
