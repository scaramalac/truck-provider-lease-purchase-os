# Noe coordination request — Arsen SECURITY DEFINER lane liveness

The export-governance SECURITY DEFINER refactor is the fleet's critical path and was routed to Arsen (`cyan-check`) as preempting everything at approximately 04:06 UTC. As of 05:22 UTC there is still no Arsen commit or `lane-evidence/arsen/` heartbeat for that work.

This is not yet proof of a stall: the migration/policy/test package is genuinely complex and implementer lanes can be inference-bound for long periods. Because this item blocks heavy CI green and RC validation, please host-verify the lane before another hour elapses:

1. confirm a live `cyan-check` mission process and advancing CPU or active inference;
2. confirm the mission file contains the SECURITY-DEFINER routing and the lane has been re-injected since it was appended;
3. if the process is absent/idle, inject a narrow heartbeat request asking only for current implementation state and blockers;
4. do not reset or discard any working tree.

Security's exact adjudication is now preserved at `lane-evidence/noe/security-relay-2026-12-16.md`; the CTO routing already matches its core shape (session-derived actor, count-only oracle, request-scoped connection, governed function registration).
