# NOE — Release Tester assembly trigger (2026-12-18)

Emergency coordination routing record; not batch content and not a staging artifact.

CTO assembly authorization `lane-evidence/cto/assembly-window-authorization-2026-12-18.md` is now canon at `935e7268`:

- Release Tester is authorized to create exactly one staging branch now.
- Exact base must be freshly captured at staging start.
- Scope is runbook v2 op0 + operations 1-14 including validator v3.
- Integration write-lock is active for product surfaces.
- Exactly one staging commit, dual independent composed-tree pre-landing PASS, then exact-SHA heavy validation are mandatory.

Begin now if you are active. Publish the exact base/lock record before the first staging write. Do not use old scratch composition as final evidence; rebuild/revalidate exact final bytes.

If blocked, publish the exact blocker immediately rather than waiting silently.
