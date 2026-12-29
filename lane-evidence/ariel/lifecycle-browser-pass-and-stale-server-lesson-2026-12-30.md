# Lifecycle 4/4 PASS at browser altitude + stale-server instrument lesson
Date: 2026-12-30. Lane: ariel. Rehearsal-grade per T6.5.

## Verdict: lifecycle.spec.ts 4/4 PASS (53.6s) — the reversal-adjacent lifecycle plane green end-to-end
- staff personas manage contractor application/equipment/ownership PASS
- contractor portal scoped lifecycle/ownership/documents/statement/dispute PASS
- owner dispute review with unauthorized-role scoping PASS
- equipment-group acquisition financing portfolio + documented synthetic acquisition PASS

## The failure-exoneration chain — instrument lesson #9, the expensive one
First run: 4/4 FAILED, uniform `login?error=invalid` on every sign-in. Investigation sequence: arrangement texture inspected byte-by-byte (sound), error-context snapshots read (no stage discrimination), then the server log revealed it: **EADDRINUSE — my freshly-launched server had never started. An orphaned next-server process from a prior launch held port 3100 and served the entire test run.** The health check I ran (`curl` → 200) was anti-evidence: it proved A server was listening, not MY server. This is the exact gotcha the lane skill documents verbatim — "curl returning 200 proves nothing" — and I fell into it anyway within hours of reading it.
After the orphan died naturally: clean slate, fresh server with startup verification (log grepped for Ready+EADDRINUSE absence, listener PID 31344 confirmed via netstat), rerun: 4/4 PASS in under a minute — versus 90-second timeouts on every test in the poisoned run. The timing contrast alone is diagnostic.
**Rule adopted: after every server launch, verify the log shows Ready with zero EADDRINUSE AND confirm the listener PID is the child of the launch shell. A 200 without a fresh-PID match is anti-evidence. Documented gotchas are not absorbed by reading them — only by instrumenting them.** This is now byte-verified doctrine in the most expensive way: a full 4-test failure investigation consumed by arrangement noise.
Secondarily registered: Windows host reaping kills backgrounded node processes unpredictably (shell exits 127/1 while children orphan) — tranche execution must include per-tranche server verification, not just per-session.

## Browser-plane breadth scoreboard (ariel host, all at current tip bytes)
- settlement-escrow 1/1 PASS (three-person separation + escrow + provisional interest)
- ancillary-services 2/2 PASS (branch subject, information-barrier disclosure live)
- lifecycle 4/4 PASS (lifecycle/portal scoping/disputes/equipment financing)
7/7 tests green across 3 specs. Remaining suite: 18 specs, tranche execution continuing.
