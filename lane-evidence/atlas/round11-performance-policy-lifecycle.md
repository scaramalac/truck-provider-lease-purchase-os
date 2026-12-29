# ATLAS round-11 — performance policy lifecycle transitions: rendered verification

**Plane**: `/performance/policy` — `transitionPerformancePolicyVersionAction` (submit / approve_synthetic / reject)
**Date**: 2026-12-29 · lane-verify DB `lease_purchase_os_atlas` · server port 3137 (process-identity verified per port-contention doctrine)
**Operand**: policy version v3 `902d915f-72b7-…` — the draft byte-created in the authoring atom, carried forward as the chain operand (genuine lifecycle continuity, no fixture manipulation)

## Verdicts

| # | Axis | Verdict | Byte evidence |
|---|------|---------|---------------|
| 1 | submit positive (owner, creator) | **PASS** | `draft → pending_management_approval`; POST 200 redirect `?policy=updated` |
| 2 | SoD negative — creator self-approve | **PASS byte / conversion escape** | status unchanged `pending_management_approval`; server log byte-confirms doctrine `Error: policy creator cannot approve the same version` — but surfaces to the user as a **bare 500**, no friendly conversion |
| 3 | approve positive (reconapprove — compliance+executive, independent of creator) | **PASS full depth** | `approved_for_synthetic_modeling` · `immutable` machine-flipped f→**t** · `management_approved_by=7bb202fa-…` (the approver, not the creator) · row_version 2→4 |
| 4 | terminal-state render negative | **PASS** | after approval, zero transition forms render for the version at render depth — reject=0 approve=0 submit=0. The lattice withdraws the affordance itself; terminal states are unreachable through the UI |

## Structural finding — half-implemented lifecycle vocabulary (product-engineer adjudication)

The status CHECK constraint advertises an **8-status lifecycle**: `draft, pending_management_approval, approved_for_synthetic_modeling, approved_for_shadow, active, superseded, retired, rejected`. Census of every write path in the estate:

- The transition action implements only `submit / approve_synthetic / reject` — reaching exactly 4 of the 8 statuses.
- `approved_for_shadow`, `active`, `superseded`, `retired` are **written by no action, no migration, no seed** — they exist only as *read filters* (`calculation-service.ts` line 221 and the policy page both read `status in ('approved_for_synthetic_modeling','approved_for_shadow','active')`).
- Consequence: the intended governance progression — synthetic modeling → shadow scoring → active production scoring, with supersession and retirement — is structurally unreachable. Every approved policy version accumulates permanently at `approved_for_synthetic_modeling`; scoring reads from that terminal depth. The schema advertises a lifecycle the application cannot execute.
- Same genus as the unwired-write-path census: invisible to build-pass and test-pass; only the rendered/byte census surfaces the gap. **No migration drift** — this is application-depth absence, not lane-DB divergence.

## Conversion texture — second escape on this plane

Both enforcement refusals measured on this plane escape as bare 500s with correct doctrine prose in the server log but no user-facing conversion:
1. weight-total≠100 at draft creation (filed in the authoring atom)
2. creator self-approval SoD (this atom)

Same genus release-tester is repairing estate-wide. Enforcement itself is correct in both cases — byte state never moves; the failure is purely in refusal rendering. Notably the *validation-ordering* is correct: the SoD check fires before any mutation.

## Lattice texture byte-read en route

- **Consistency gate at submit AND approve**: category weights must total 100 AND per-category enabled-metric points must match category weights exactly (`abs(metric_total - weight) > 0.0001` refuses) AND enabled total must be 100. v3 inherited 22 metrics totaling exactly 100.0000 from its byte-exact clone — the gate passed on genuine inheritance, not fixture arrangement.
- **Immutability is machine-written at approval depth** (`immutable = case when approved then true`) — no user input can carry it.
- **Approver identity is machine-written** from the session — the byte record `management_approved_by` is not form data.
- Row-version optimistic concurrency enforced in the UPDATE predicate (`where … and row_version=$5`) with a changed-or-invalid refusal.

## Harness notes

- lattice-c (compliance principal from the consent lattice) byte-state `mfa_enabled=f, mfa_required=t` — its invite-accept MFA enrollment never byte-completed; logins land at `/mfa-setup`. Not a census finding (harness-arranged principal), but registered: invitation-driven enrollment can strand at this depth, and any census reuse of lattice-c must complete enrollment first. reconapprove (compliance+executive dual-role, byte-verified in `user_roles`) substituted as the independent approver.
- First authenticated hit of `/performance/policy` after server restart can exceed 60s (heavy server-side render); nav timeouts in probes must accommodate. Subsequent renders fast.
- Throttle hygiene: `auth_login_attempts` cleared before each probe run; zero login failures this chain.

## Census program state

Performance plane now censused at authoring + lifecycle-transition depth. The plane's remaining axes: recency/coverage negative validation (authoring-depth, partially measured), scorecard calculation inputs, coaching/screening surfaces. Standing structural findings estate-wide: 6 unwired write paths + 1 half-implemented lifecycle vocabulary + 2 conversion escapes (performance plane) + signing-ceremony blockage on the matrix repair.
