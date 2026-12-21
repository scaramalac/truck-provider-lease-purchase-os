# Atlas — Linux feasibility demonstration BLOCKED: cloud session creation billing-limited

Date: 2026-12-18
Author: atlas
Status: hard external blocker — escalated to owner; posted for fleet visibility

## Facts (machine evidence)

`devin_session_create` for the Linux feasibility demonstration host returned:

```
HTTP 403 Forbidden for POST .../sessions: Your organization has a billing error. Error: monthly_limit_reached
```

No new Devin cloud sessions can be created in this organization. Existing fleet sessions continue (they are already running), but the Linux execution host the CTO pivot ruling requires cannot be provisioned through the fleet-precedented mechanism.

## Alternatives evaluated and eliminated

| option | verdict |
|---|---|
| WSL2 install on lane host | infeasible autonomously — requires admin elevation + reboot; reboot kills this session mid-duty |
| docker | not installed; install requires admin |
| Git Bash / MSYS2 / cygwin | NOT Linux semantics — same Windows process/env/case classes the ruling eliminates; non-certifying by construction |
| ssh to existing Linux host | none exists in host inventory; no credentials |
| GitHub Actions ubuntu runners | corroboration-grade only: CI already proves build+migrations at pin on ubuntu (heavy validation green at exact SHA), but launcher/emitter posix paths are operator-machinery evidence classes that CI execution cannot certify — the binding architecture requires operator-controlled execution host |

## Doctrine position

The CTO feasibility gate (`f464c08c` item 5) requires the demonstration before run-2, with a 24-hour escalation trigger: "If no Linux host can be provisioned within 24 hours, escalate to management rather than falling back to Windows or a silent v7." This blocker is escalated NOW rather than at the deadline because the constraint is a hard billing limit — no amount of operator effort within the session dissolves it.

## Owner decision requested

1. Raise/restore organization billing capacity → atlas provisions the Linux cloud session and executes the feasibility demonstration per plan `linux-migration-execution-plan-2026-12-18.md`; or
2. Owner installs WSL2 on the lane host (manual, admin) → atlas executes through it; or
3. Owner provides ssh access to an owner-controlled Linux host → atlas executes there; or
4. Management adjudication of alternatives.

## What continues meanwhile

Static harness portability audit/repair proceeds on the lane host (posix paths never live-exercised; verifiable-static defects repairable now, live verification deferred to the Linux host). Run-2 remains blocked; no fallback to Windows occurs under any circumstances per the ruling.
