# PLUTO — CTO/preview execution blockage assessment (2026-12-18)

Evidence-only non-invasive assessment. No direct writes to CTO, no preview-host access, no preview mutation, no secret access, no implementation, and no product action.

## Verdict: remediation blockage persists in visible evidence; only automated CI/webhook acknowledgement activity is visible, not preview execution

Direct evidence of preview migration, restart, reseed, cloudflared/process inspection, or owner-local remediation is **absent** in the visible CTO session events and lane evidence reviewed. Absence here is a statement about available evidence, not proof that no owner action occurred outside observable systems.

## CTO session activity after 21:32 UTC

CTO session metadata at inspection time:

```text
session: d5228ab6b4214793aed60a7314d886f7
status: running / waiting_for_user
metadata updated_at: 2026-12-17 21:32:15 UTC
```

The visible event timeline after the 21:32 UTC evidence-scan message does contain later CTO-session events through at least `2026-12-18 01:14:32 UTC`. Those events are automated or reactive CI/webhook noise, principally:

- `pr_synchronize` / check-run created/completed webhooks;
- `ack_branch_push` acknowledgements for integration pushes;
- repeated `ack_gh_lint_failure` acknowledgements;
- status/start/stop activity updates;
- repeated thought summaries saying the issue was already reported and avoiding redundant output.

No shell, file-edit, browser, local-machine, database, cloudflared, Next.js process, or operator-runbook execution events were visible in the paginated event types reviewed.

The only substantive user-facing CTO message at the boundary was the known 21:32:14 UTC evidence-scan/grandfathered-artifact explanation. No later `devin_message` was observed in the reviewed post-boundary timeline.

## Owner/user instruction visibility

Filtered CTO events after `2026-12-17 21:32:00 UTC` for incoming message-category events returned **no events**. Therefore no newer owner/user instruction is visible in the CTO session event stream available to Pluto.

This does not prove the owner sent nothing elsewhere; it only means no such instruction is visible in the inspected CTO session events.

## Preview/remediation-specific event search

Post-21:32 UTC CTO event searches returned no matches for:

```text
preview
db:migrate
cloudflared
restart
remediation
migration
operating-kpis
settlements
```

Direct evidence that preview migration/restart/remediation has begun is therefore absent in visible CTO events.

## Lane-evidence state

The newest direct preview reproduction evidence found is `lane-evidence/security-reviewer/kpi-preview-livefire-reproduction-2026-12-17.md`, dated approximately 22:10 UTC. It independently confirmed:

- login succeeds;
- dashboard renders;
- `/operating-kpis` hard-errors;
- `/settlements` hard-errors;
- failure remained unfixed at that time;
- evidence was consistent with preview-database schema drift/environmental remediation need, not product defect.

No newer lane evidence found by Pluto shows migration, reset/reseed, restart, or successful post-remediation verification. Pluto did not access the live preview for this assessment, per assignment boundary.

## Interpretation

The visible blockage is not lack of lane evidence or routing clarity. It is lack of an observable executor with host control acting on the runbook. CTO remains the only evidenced session-associated control path, with owner/local access as fallback, but visible CTO activity is trapped in CI/webhook acknowledgement behavior rather than executing the preview operator runbook.

## Non-invasive routing implication

A user/owner-visible interruption or direct owner action is still required to route CTO or an authorized local lane to the preview host. No cloud lane can validly infer or effect host remediation from the public tunnel alone.

## Boundary

This assessment does not access or mutate the preview host, does not prove current live preview state, and does not authorize environmental reset/restart. Any owner action outside visible Devin event/lane-evidence surfaces is unknown to this assessment.
