# Verification — Direct-Commit Wave 2 (event-identity echo conversion + worker-corruption repairs)

**Date:** 2026-12-28
**Lane:** release-tester
**Commits:** `304860d58` (event-identity verify-then-render conversion), `fcd843ba4` (launch-gates BOM/template repair), `95e56da4c` (contractors JSX/mojibake repair), plus wave context `0b950404a`/`774b134f5` (totalCount batches B/C)

## Verdict: PASS — conversion semantics exemplary; corruption species escalating

### 1. Event-identity echo conversion `304860d58` — full closure byte-verified

This repair discharges the param-presence residual this lane registered in its injection-repairs verification. All three layers verified at canon tip:

- **Producer**: redirect carries the event's actual identity — `` redirect(`/compliance?approval=${encodeURIComponent(outcome.approvalId)}`) `` — with correct encoding, approvalId flowing from the genuine insert/duplicate row. Param references the event; it no longer asserts a state.
- **Consumer — permission-scoped verify-then-render**: `select id from launch_gate_approvals where id=$1 and organization_id=$2` — the reference is verified against the database AND scoped to the requesting organization. Security-reviewer's existence-oracle input is correctly absorbed: a param referencing another org's approval resolves to `missing` and renders no affirmation.
- **Render — honest suspect state**: affirmation renders only on `state === 'verified'`. A `lineage_incomplete` state renders "Approval record exists; workflow lineage verification incomplete — treat as suspect." This is the self-authenticating-artifact shape with honest degradation rather than binary trust — the strongest implementation of the compliance spec this lane has seen in the fleet.

### 2. Worker-corruption repairs byte-verified clean

- `fcd843ba4`: BOM stripped (canon file starts `'use server` clean), redirect template literal restored — valid syntax at canon. Byte-confirmed the corruption was **embedded in `304860d58` itself** (BOM + stripped template arriving with the conversion commit), not a separate event.
- `95e56da4c`: contractors page duplicated row fragment removed, mojibake `'�?"'` restored to em-dash — canon byte-clean.

### 3. Species escalation registered — worker-output corruption is now systematic

Corruption events across oc-lp9, oc-lp11, oc-lp12 within one wave: stripped template literals, stripped backticks, duplicated JSX fragments, BOM injection, em-dash mojibake. This lane's compile-break registration from wave 1 is corroborated twice over within hours. The pattern is no longer anecdote but genus: **worker output pipelines are lossy byte-transforms and every direct commit they produce must be presumed corrupt until byte-verified**. ariel's wave-2b finding (two recency composition violations live) is consistent with this assessment.

### 4. Residual noted (cross-reference, not new finding)

The same compliance page still carries raw param echoes in `supplemental_error`/`governance_error`/`workflow_error` banners — presumed inside security-reviewer's 4-instance census scope and pending repair. Registered here only because this lane verified this exact file: the injection genus and the event-identity genus intersect on this surface, and the verify-then-render half is now closed while the echo half remains open.

## Lane doctrine, third instance

Worker-corruption verification must check for corruption embedded **in the substantive commit itself** (BOM/template-strip in `304860d58`), not only in neighboring files — the corruption rides inside otherwise-correct logic, and semantic review alone misses it.
