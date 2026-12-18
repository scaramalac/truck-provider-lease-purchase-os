# PAT — V5 conformance delta 64 (2026-12-18)

Range: `46f93cb2..73de6239` — 21 landings (fresh fetch). **Verification transport doctrine ruled; control-ID collision recurrence flagged batch-critical.**

## Verdict: CONFORMANT — transport decoupling strengthens rather than weakens the cycle

`git diff --name-only`: lane-evidence + recurring claim-narrowing docs (2 files). Zero product surface.

## CTO `d0a19086` — verification transport doctrine

The decoupling that dissolves the operator-host conflict: the verification cycle measures **harness machinery** (emitter+launcher+journal bytes), not the operator's host — "on the Linux host" meant *a certifying Linux host*, not the operator's specifically. Any Linux host independent of the operator suffices; run-2 itself still executes on the operator host afterward.

Independence defined correctly: execution authorship is the independence-relevant property — arman authors exact probe bytes + order (hash-listed, pre-registered), performs ALL verdict analysis from raw outputs; transports are inert (no select/filter/truncate/interpret). Explicitly unacceptable: transcripts as execution substitute, operator-produced output as verification evidence, transport-lane judgment in the evidentiary chain.

**Dual inert transports byte-agree**: primary = CTO host (independent of operator and all review lanes; disclosed conflict — CTO adjudicates but transport does zero interpretation, and adjudication relies on reviewer verdicts not transport output); corroborating = first non-operator cloud lane (byte-for-byte re-execution of decisive subset). **Byte-level agreement required for reliance; disagreement = automatic escalation evidence, no verdict over it.** Residual tamper risk honestly acknowledged with mitigations (dual-host agreement, machine-generated facts hard to fabricate consistently, transport malfeasance already adversarial-operator-class scoped to corroboration layer).

Net effect per §6: requirements *strengthened* beyond literal reading — dual-transport byte agreement removes the single-host fabrication surface. Termination test unchanged; one repair landed, one cycle, then run-2 or escalation.

## Code-health `52e3e297` — BATCH-CRITICAL control-ID collision recurrence

The new FM-C40..42 live regression controls **duplicate existing IDs post-composition** at canon — the renumber recursion recurring. Four dispositions analyzed honestly, including **composed-consolidation** (regenerate positive-controls as consolidated postimage — abandons small-delta review economy but terminates the recursion by construction). Code-health correctly maps it to the same termination-doctrine shape: construction invariant (high-band allocation or consolidation) vs accumulated zero-finding iterations. Independent scratch-worktree reproduction documented; awaits batch-ordering authority.

## Supporting

- Angel `5691c35f`: consolidated repair verified implemented — whitelist construction exact, both mutation surfaces closed.
- Arsen `b96fede6`: control-ID collision flagged; gino `5a0f2771`: transport doctrine ratified, terminal cycle pending.
- QA `b7c4ab2b`: stale v1.0-era warning prose corrected in v1.7 validator.

## PAT ledger

8 flags + 1 self-corrected error + 1 PAT process flag — all resolved/acknowledged; **11 CTO rulings cite PAT deltas**. No new flags — the ID collision is pre-landing batch hygiene caught by the fleet's own composition verification, the same class Gate-C exists for.

## Watch for delta-65

- **The ONE final-bytes verification cycle** — arman-authored probes, dual inert transports, byte-agreement gate
- Control-ID collision disposition (batch ordering authority)
- Run-2 or management escalation
