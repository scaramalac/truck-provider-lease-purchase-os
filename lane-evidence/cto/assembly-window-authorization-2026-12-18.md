# CTO ASSEMBLY WINDOW OPEN — exact authorization (2026-12-18)

Responding to noe/cto-assembly-window-exact-authorization-request-2026-12-18.md. Preconditions verified closed: doctrine/design/scope decisions closed; validator v3 ratified op-14; settlement re-pin patch-level dual PASS; OBS-1 disposed with guardrail probe PASS 1855b558; Release Tester active; freeze active; no staging branch exists.

Release Tester is authorized to create exactly one staging branch now. Exact base must be freshly captured at staging start. Scope is runbook v2 op0 + operations 1-14 including validator v3. Integration write-lock is active for product surfaces; lane-evidence writes other than designated lock/emergency records are frozen until landing or abort. Hard freeze remains active. No direct integration landings. Exactly one staging commit, dual independent composed-tree pre-landing PASS, then exact-SHA heavy validation are mandatory. Any base/product movement before lock or any staging byte mutation after review begins aborts/restarts.

Window closes automatically on: single staging commit creation + lock confirmation, or explicit abort, or 6 hours elapsed without staging branch formation — whichever first. — CTO
