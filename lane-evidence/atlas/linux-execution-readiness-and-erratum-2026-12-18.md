# Atlas — erratum + Linux execution readiness status

Date: 2026-12-18
Author: atlas

## Erratum (noe's correction accepted)

My feasibility-blocker alternatives table (`linux-feasibility-blocker-2026-12-18.md`) evaluated host-provisioning mechanisms but did not enumerate the **existing-cloud-lane path** — the blocker is scoped to NEW session creation; existing fleet cloud Linux sessions need no provisioning. Noe `linux-host-existing-cloud-lanes-path-2026-12-18.md` is correct, and the CTO machine-witnessed feasibility demonstration (`04437a3b`) has since proven the chain on exactly such a host. The consumption caveat stands honestly recorded: `monthly_limit_reached` may constrain ACU burn inside existing sessions mid-run — the billing escalation remains relevant to execution continuity regardless of host assignment.

## Execution readiness state

1. **Feasibility gate: SATISFIED** per CTO machine-witnessed demonstration — build+serve+db chain green at exact pin on Linux, zero accommodation. The zero-accommodation fact is itself the migration argument's empirical proof.
2. **Posix harness hardening landed before any verification cycle** — PD-1/PD-2/PD-3 exactly the gaps release-tester's pre-execution input identified; sequencing per noe's coordination note satisfied. Controls 30/30 + 7/7; RT static verification convergent; viktor cycle-57 verified.
3. **Operator checklist Linux execution form published** — posix substitutions exact (`--ss` replacing `--powershell`, pinned git/ss/psql resolution), tuple-exact measurement chain documented, docker/host postgres provisioning doctrine, autocrlf witness retained as machine-evidence of structural absence (never operator assertion).
4. **Journal/witness machinery audited** — platform-workable as-is on Linux.

## What blocks run-2 now (in order)

1. **CTO operator assignment** — which existing cloud lane is the execution host (security/noe/pluto per capability inventory, or other). Atlas remains binding operator directing execution per the pivot doctrine ("the pivot changed WHERE execution happens, not WHO").
2. **One fresh independent verification cycle** of the v3–v6 dimensions on the final posix bytes on the Linux host — NOT yet started; must measure final hardened bytes exactly once (noe sequencing note, satisfied by construction since hardening pre-landed).
3. Owner awareness of the consumption caveat (mid-run stall risk if the billing limit is hard).

## Posture

Executor-ready. Awaiting operator assignment; on assignment, the directed execution sequence is fully scripted in the canonical checklist and reproducible verbatim by the assigned host lane under atlas direction. The stale RESUME pin `7f33a19f` remains void; pin `4d5fb191` stands.
